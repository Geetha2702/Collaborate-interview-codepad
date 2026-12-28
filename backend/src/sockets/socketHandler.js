const { getModels } = require('../config/db');
const { VALID_LANGUAGES } = require('../utils/languages');
const { computeTimerState, archiveRoomSession } = require('../controllers/roomController');

// Track live connected users per room: roomId -> Map(socketId -> userInfo)
const roomUsers = new Map();

// Debounce timers for auto-saving code/notes/stdin to MongoDB
const saveTimers = new Map();
const pendingUpdates = new Map();

const GUEST_COLORS = ['#22d3ee', '#38bdf8', '#a78bfa', '#34d399', '#fbbf24', '#f472b6'];

const scheduleSave = (roomId, field, value) => {
  const key = `${roomId}:${field}`;
  pendingUpdates.set(key, { roomId, field, value });

  if (saveTimers.has(key)) {
    clearTimeout(saveTimers.get(key));
  }

  const timer = setTimeout(async () => {
    const update = pendingUpdates.get(key);
    pendingUpdates.delete(key);
    saveTimers.delete(key);
    if (!update) return;

    try {
      const { Room } = getModels();
      await Room.findOneAndUpdate(
        { roomId: update.roomId },
        { [update.field]: update.value, lastActivityAt: new Date() }
      );
    } catch (err) {
      console.error(`Auto-save failed for ${update.roomId} (${update.field}):`, err.message);
    }
  }, 1200);

  saveTimers.set(key, timer);
};

const getActiveUsers = (roomId) => {
  const usersMap = roomUsers.get(roomId);
  if (!usersMap) return [];
  const seen = new Map();
  for (const user of usersMap.values()) {
    seen.set(user.id || user.socketId, user);
  }
  return Array.from(seen.values());
};

const registerSocketHandlers = (io) => {
  io.on('connection', (socket) => {
    // Join an interview room (supports both authenticated users & guest candidates)
    socket.on('join-room', async ({ roomId, user, name, role }) => {
      try {
        if (!roomId) return;
        const normalizedId = roomId.trim().toLowerCase();
        const displayName = user?.name || name || 'Guest Candidate';
        const resolvedRole =
          user?.role === 'interviewer' || role === 'interviewer' ? 'interviewer' : 'candidate';
        const avatarColor =
          user?.avatarColor || GUEST_COLORS[Math.floor(Math.random() * GUEST_COLORS.length)];

        socket.join(normalizedId);
        socket.data.roomId = normalizedId;
        socket.data.user = {
          id: user?.id || socket.id,
          name: displayName,
          role: resolvedRole,
          avatarColor,
          socketId: socket.id,
          isGuest: !user?.id,
        };

        if (!roomUsers.has(normalizedId)) {
          roomUsers.set(normalizedId, new Map());
        }
        roomUsers.get(normalizedId).set(socket.id, socket.data.user);

        const { Room } = getModels();
        const room = await Room.findOne({ roomId: normalizedId }).lean();
        if (room) {
          socket.emit('room-state', {
            code: room.code,
            language: room.language,
            stdin: room.stdin,
            notes: room.notes,
            title: room.title,
            status: room.status || 'active',
            endedAt: room.endedAt || null,
            timer: computeTimerState(room.timer),
            endsAt: computeTimerState(room.timer).endsAt || null,
            lastOutput: room.lastOutput,
            messages: (room.messages || []).slice(-100),
            scorecard: room.scorecard || {
              problemSolving: 0,
              codeQuality: 0,
              communication: 0,
              complexity: 0,
              recommendation: 'pending',
              summary: '',
              updatedBy: '',
              updatedAt: null,
            },
            participants: getActiveUsers(normalizedId),
          });
        }

        io.to(normalizedId).emit('participants-update', getActiveUsers(normalizedId));
        socket.to(normalizedId).emit('user-joined', {
          name: displayName,
          role: resolvedRole,
        });
      } catch (err) {
        console.error('Socket join-room error:', err.message);
      }
    });

    // Live code synchronization with senderSocketId echo guard
    socket.on('code-change', ({ roomId, code }) => {
      if (!roomId || typeof code !== 'string') return;
      const normalizedId = roomId.trim().toLowerCase();
      socket.to(normalizedId).emit('code-update', {
        code,
        updatedBy: socket.data.user?.name || 'Someone',
        senderSocketId: socket.id,
      });
      scheduleSave(normalizedId, 'code', code);
    });

    // Lightweight typing indicator
    socket.on('typing', ({ roomId, area = 'code' }) => {
      if (!roomId) return;
      const normalizedId = roomId.trim().toLowerCase();
      socket.to(normalizedId).emit('user-typing', {
        userName: socket.data.user?.name || 'Someone',
        area,
      });
    });

    // Language switch (syncs code template too if provided)
    socket.on('language-change', async ({ roomId, language, code }) => {
      if (!roomId || !VALID_LANGUAGES.includes(language)) return;
      const normalizedId = roomId.trim().toLowerCase();

      const updateFields = { language, lastActivityAt: new Date() };
      if (typeof code === 'string') {
        updateFields.code = code;
      }

      socket.to(normalizedId).emit('language-update', {
        language,
        code,
        updatedBy: socket.data.user?.name || 'Someone',
      });

      try {
        const { Room } = getModels();
        await Room.findOneAndUpdate({ roomId: normalizedId }, updateFields);
      } catch (err) {
        console.error('Language save error:', err.message);
      }
    });

    // Shared custom input (stdin)
    socket.on('stdin-change', ({ roomId, stdin }) => {
      if (!roomId || typeof stdin !== 'string') return;
      const normalizedId = roomId.trim().toLowerCase();
      socket.to(normalizedId).emit('stdin-update', { stdin });
      scheduleSave(normalizedId, 'stdin', stdin);
    });

    // Shared interview problem notes
    socket.on('notes-change', ({ roomId, notes }) => {
      if (!roomId || typeof notes !== 'string') return;
      const normalizedId = roomId.trim().toLowerCase();
      socket.to(normalizedId).emit('notes-update', {
        notes,
        updatedBy: socket.data.user?.name || 'Someone',
        senderSocketId: socket.id,
      });
      scheduleSave(normalizedId, 'notes', notes);
    });

    // Room title change
    socket.on('title-change', ({ roomId, title }) => {
      if (!roomId || typeof title !== 'string') return;
      const normalizedId = roomId.trim().toLowerCase();
      const trimmed = title.trim().slice(0, 120);
      socket.to(normalizedId).emit('title-update', { title: trimmed });
      scheduleSave(normalizedId, 'title', trimmed);
    });

    // Broadcast code execution result (supports both `execution-result` & `code-output`)
    const handleOutputBroadcast = ({ roomId, result }) => {
      if (!roomId || !result) return;
      const normalizedId = roomId.trim().toLowerCase();
      socket.to(normalizedId).emit('execution-result', { result });
      socket.to(normalizedId).emit('code-output', { result });
    };
    socket.on('execution-result', handleOutputBroadcast);
    socket.on('code-output', handleOutputBroadcast);

    // Broadcast saved history snapshot notification
    socket.on('snapshot-saved', ({ roomId, snapshot }) => {
      if (!roomId || !snapshot) return;
      const normalizedId = roomId.trim().toLowerCase();
      socket.to(normalizedId).emit('snapshot-saved', { snapshot });
    });

    // Synchronized interview timer control with server-authoritative `endsAt`
    socket.on('timer-control', async ({ roomId, action, durationSeconds }) => {
      if (!roomId || !action) return;
      const normalizedId = roomId.trim().toLowerCase();

      try {
        const { Room } = getModels();
        const room = await Room.findOne({ roomId: normalizedId });
        if (!room) return;

        const currentTimer = computeTimerState(room.timer);
        let nextTimer = { ...currentTimer };

        if (action === 'start') {
          const secs =
            currentTimer.remainingSeconds > 0
              ? currentTimer.remainingSeconds
              : currentTimer.durationSeconds || 2700;
          nextTimer.remainingSeconds = secs;
          nextTimer.isRunning = true;
          nextTimer.startedAt = new Date();
          nextTimer.endsAt = new Date(Date.now() + secs * 1000);
        } else if (action === 'pause') {
          nextTimer.isRunning = false;
          nextTimer.startedAt = null;
          nextTimer.endsAt = null;
        } else if (action === 'reset') {
          nextTimer.remainingSeconds = currentTimer.durationSeconds || 2700;
          nextTimer.isRunning = false;
          nextTimer.startedAt = null;
          nextTimer.endsAt = null;
        } else if (action === 'set') {
          const clamped = Math.min(10800, Math.max(60, Number(durationSeconds) || 2700));
          nextTimer.durationSeconds = clamped;
          nextTimer.remainingSeconds = clamped;
          nextTimer.isRunning = false;
          nextTimer.startedAt = null;
          nextTimer.endsAt = null;
        }

        room.timer = nextTimer;
        room.lastActivityAt = new Date();
        await room.save();

        io.to(normalizedId).emit('timer-update', computeTimerState(room.timer));
      } catch (err) {
        console.error('Timer control error:', err.message);
      }
    });

    // Real-time interview discussion chat
    socket.on('chat-message', async ({ roomId, text }) => {
      if (!roomId || typeof text !== 'string') return;
      const trimmed = text.trim().slice(0, 1000);
      if (!trimmed) return;
      const normalizedId = roomId.trim().toLowerCase();

      const message = {
        senderId: socket.data.user?.id || socket.id,
        senderName: socket.data.user?.name || 'Guest',
        senderColor: socket.data.user?.avatarColor || '#22d3ee',
        text: trimmed,
        sentAt: new Date(),
      };

      try {
        const { Room } = getModels();
        const room = await Room.findOneAndUpdate(
          { roomId: normalizedId },
          {
            $push: { messages: { $each: [message], $slice: -200 } },
            $set: { lastActivityAt: new Date() },
          },
          { new: true }
        );
        const saved = room?.messages?.[room.messages.length - 1] || message;
        io.to(normalizedId).emit('chat-message', saved);
      } catch (err) {
        console.error('Chat save error:', err.message);
        io.to(normalizedId).emit('chat-message', message);
      }
    });

    // Interviewer evaluation scorecard sync
    socket.on('scorecard-change', async ({ roomId, scorecard }) => {
      if (!roomId || !scorecard || typeof scorecard !== 'object') return;
      const normalizedId = roomId.trim().toLowerCase();
      const clampRating = (n) => Math.min(5, Math.max(0, Math.round(Number(n) || 0)));
      const allowedRecs = ['pending', 'strong-hire', 'hire', 'hold', 'no-hire'];

      const safeCard = {
        problemSolving: clampRating(scorecard.problemSolving),
        codeQuality: clampRating(scorecard.codeQuality),
        communication: clampRating(scorecard.communication),
        complexity: clampRating(scorecard.complexity),
        recommendation: allowedRecs.includes(scorecard.recommendation)
          ? scorecard.recommendation
          : 'pending',
        summary: String(scorecard.summary || '').slice(0, 2000),
        updatedBy: socket.data.user?.name || 'Interviewer',
        updatedAt: new Date().toISOString(),
      };

      socket.to(normalizedId).emit('scorecard-update', { scorecard: safeCard });
      scheduleSave(normalizedId, 'scorecard', safeCard);
    });

    // End session (Interviewer only) -> saves snapshot into MongoDB `sessions` & notifies room
    socket.on('end-session', async ({ roomId, feedback }) => {
      if (!roomId) return;
      const normalizedId = roomId.trim().toLowerCase();

      try {
        const { Room } = getModels();
        const room = await Room.findOne({ roomId: normalizedId });
        if (!room) return;

        const session = await archiveRoomSession(room, feedback);
        io.to(normalizedId).emit('session-ended', {
          roomId: normalizedId,
          endedAt: room.endedAt,
          endedBy: socket.data.user?.name || 'Interviewer',
          sessionId: session?._id || null,
        });
      } catch (err) {
        console.error('End session error:', err.message);
      }
    });

    // Live remote cursor position tracking (shown as colored name tags in Monaco Editor)
    socket.on('cursor-move', ({ roomId, position }) => {
      if (!roomId || !position || typeof position.lineNumber !== 'number') return;
      const normalizedId = roomId.trim().toLowerCase();
      socket.to(normalizedId).emit('cursor-update', {
        socketId: socket.id,
        userId: socket.data.user?.id || socket.id,
        name: socket.data.user?.name || 'Guest',
        color: socket.data.user?.avatarColor || '#22d3ee',
        position: {
          lineNumber: position.lineNumber,
          column: position.column || 1,
        },
      });
    });

    // WebRTC peer-to-peer Video Chat signaling (no third-party API key needed)
    socket.on('video-join', ({ roomId }) => {
      if (!roomId) return;
      const normalizedId = roomId.trim().toLowerCase();
      socket.to(normalizedId).emit('video-peer-joined', {
        socketId: socket.id,
        name: socket.data.user?.name || 'Guest',
        color: socket.data.user?.avatarColor || '#22d3ee',
        role: socket.data.user?.role || 'candidate',
      });
    });

    socket.on('video-offer', ({ to, offer }) => {
      if (!to || !offer) return;
      io.to(to).emit('video-offer', {
        from: socket.id,
        offer,
        name: socket.data.user?.name || 'Guest',
        color: socket.data.user?.avatarColor || '#22d3ee',
      });
    });

    socket.on('video-answer', ({ to, answer }) => {
      if (!to || !answer) return;
      io.to(to).emit('video-answer', {
        from: socket.id,
        answer,
      });
    });

    socket.on('video-ice', ({ to, candidate }) => {
      if (!to || !candidate) return;
      io.to(to).emit('video-ice', {
        from: socket.id,
        candidate,
      });
    });

    socket.on('video-leave', ({ roomId }) => {
      if (!roomId) return;
      const normalizedId = roomId.trim().toLowerCase();
      socket.to(normalizedId).emit('video-peer-left', { socketId: socket.id });
    });

    // Collaborative Whiteboard real-time stroke sync
    socket.on('whiteboard-draw', ({ roomId, stroke }) => {
      if (!roomId || !stroke) return;
      const normalizedId = roomId.trim().toLowerCase();
      socket.to(normalizedId).emit('whiteboard-draw', { stroke });
    });

    socket.on('whiteboard-clear', ({ roomId }) => {
      if (!roomId) return;
      const normalizedId = roomId.trim().toLowerCase();
      socket.to(normalizedId).emit('whiteboard-clear');
    });

    // Clean up when user leaves or closes tab
    const handleLeave = () => {
      const normalizedId = socket.data.roomId;
      if (!normalizedId) return;

      // Clear remote cursor & video tile for everyone else
      socket.to(normalizedId).emit('cursor-remove', { socketId: socket.id });
      socket.to(normalizedId).emit('video-peer-left', { socketId: socket.id });

      const usersMap = roomUsers.get(normalizedId);
      if (usersMap) {
        usersMap.delete(socket.id);
        if (usersMap.size === 0) {
          roomUsers.delete(normalizedId);
        } else {
          io.to(normalizedId).emit('participants-update', getActiveUsers(normalizedId));
          socket.to(normalizedId).emit('user-left', {
            name: socket.data.user?.name || 'Someone',
          });
        }
      }
    };

    socket.on('leave-room', handleLeave);
    socket.on('disconnect', handleLeave);
  });
};

module.exports = registerSocketHandlers;
