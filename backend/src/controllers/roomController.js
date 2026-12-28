const { nanoid } = require('nanoid');
const { getModels } = require('../config/db');
const Session = require('../models/Session');
const Notification = require('../models/Notification');
const { LANGUAGES, VALID_LANGUAGES } = require('../utils/languages');

// Helper: compute live remainingSeconds + authoritative endsAt timestamp
const computeTimerState = (timer) => {
  if (!timer) {
    return {
      durationSeconds: 2700,
      remainingSeconds: 2700,
      isRunning: false,
      startedAt: null,
      endsAt: null,
    };
  }
  const plain = timer.toObject ? timer.toObject() : { ...timer };
  if (plain.isRunning && plain.endsAt) {
    const liveRemaining = Math.max(
      0,
      Math.ceil((new Date(plain.endsAt).getTime() - Date.now()) / 1000)
    );
    return {
      ...plain,
      remainingSeconds: liveRemaining,
      isRunning: liveRemaining > 0,
    };
  }
  if (plain.isRunning && plain.startedAt) {
    const elapsed = Math.floor((Date.now() - new Date(plain.startedAt).getTime()) / 1000);
    const liveRemaining = Math.max(0, plain.remainingSeconds - elapsed);
    const computedEndsAt = new Date(Date.now() + liveRemaining * 1000).toISOString();
    return {
      ...plain,
      remainingSeconds: liveRemaining,
      isRunning: liveRemaining > 0,
      endsAt: liveRemaining > 0 ? computedEndsAt : null,
    };
  }
  return plain;
};

// POST /api/rooms
const createRoom = async (req, res, next) => {
  try {
    const { Room } = getModels();
    const { title, language = 'javascript', durationMinutes = 45 } = req.body;
    const selectedLang = VALID_LANGUAGES.includes(language) ? language : 'javascript';
    const clampedMinutes = Math.min(180, Math.max(5, Number(durationMinutes) || 45));
    const durationSeconds = clampedMinutes * 60;

    // Generate clean unique 8-character room code (lowercase alphanumeric)
    let roomId;
    let attempts = 0;
    do {
      roomId = nanoid(8).toLowerCase().replace(/[^a-z0-9]/g, 'x');
      attempts += 1;
      const exists = await Room.findOne({ roomId });
      if (!exists) break;
    } while (attempts < 5);

    const room = await Room.create({
      roomId,
      title: (title || 'Technical Interview Session').trim().slice(0, 120),
      host: req.user._id,
      participants: [
        {
          user: req.user._id,
          name: req.user.name,
          role: req.user.role || 'interviewer',
          email: req.user.email,
          avatarColor: req.user.avatarColor,
          joinedAt: new Date(),
        },
      ],
      language: selectedLang,
      code: LANGUAGES[selectedLang].starterCode,
      timer: {
        durationSeconds,
        remainingSeconds: durationSeconds,
        isRunning: false,
        startedAt: null,
      },
      lastActivityAt: new Date(),
    });

    res.status(201).json({
      message: 'Interview room created.',
      room,
    });

    // Save non-blocking real notification
    Notification.create({
      userId: req.user._id,
      type: 'room_created',
      title: 'Interview Room Created',
      message: `"${room.title}" (#${room.roomId}) is ready to share.`,
      roomId: room.roomId,
    }).catch(() => {});
  } catch (error) {
    next(error);
  }
};

// GET /api/rooms (user's interview session history)
const getMyRooms = async (req, res, next) => {
  try {
    const { Room } = getModels();
    const rooms = await Room.find({
      $or: [{ host: req.user._id }, { 'participants.user': req.user._id }],
    })
      .sort({ lastActivityAt: -1 })
      .populate('host', 'name email avatarColor')
      .select('roomId title host participants language snapshots lastActivityAt createdAt timer');

    const formatted = rooms.map((r) => ({
      _id: r._id,
      roomId: r.roomId,
      title: r.title,
      host: r.host,
      isHost: r.host && r.host._id.toString() === req.user._id.toString(),
      participantCount: r.participants.length,
      participants: r.participants,
      language: r.language,
      snapshotCount: r.snapshots.length,
      lastSnapshot: r.snapshots.length > 0 ? r.snapshots[r.snapshots.length - 1] : null,
      status: r.status || 'active',
      endedAt: r.endedAt || null,
      lastActivityAt: r.lastActivityAt,
      createdAt: r.createdAt,
    }));

    res.status(200).json({ rooms: formatted });
  } catch (error) {
    next(error);
  }
};

// GET /api/rooms/:roomId (join/load room)
const getRoomById = async (req, res, next) => {
  try {
    const { Room } = getModels();
    const roomId = req.params.roomId.trim().toLowerCase();
    const room = await Room.findOne({ roomId }).populate('host', 'name email avatarColor');

    if (!room) {
      return res.status(404).json({ message: 'Interview room not found. Check your link or room code.' });
    }

    // Add current user to participants history if not already recorded
    const alreadyJoined = room.participants.some(
      (p) => p.user && p.user.toString() === req.user._id.toString()
    );
    if (!alreadyJoined) {
      room.participants.push({
        user: req.user._id,
        name: req.user.name,
        role:
          room.host && room.host._id && room.host._id.toString() === req.user._id.toString()
            ? 'interviewer'
            : req.user.role || 'candidate',
        email: req.user.email,
        avatarColor: req.user.avatarColor,
        joinedAt: new Date(),
      });
    }
    room.lastActivityAt = new Date();
    await room.save();

    const roomObj = room.toObject();
    roomObj.timer = computeTimerState(room.timer);

    res.status(200).json({ room: roomObj });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/rooms/:roomId
const updateRoom = async (req, res, next) => {
  try {
    const { Room } = getModels();
    const roomId = req.params.roomId.trim().toLowerCase();
    const { title, code, language, stdin, notes } = req.body;

    const room = await Room.findOne({ roomId });
    if (!room) {
      return res.status(404).json({ message: 'Room not found.' });
    }

    if (typeof title === 'string') room.title = title.trim().slice(0, 120) || room.title;
    if (typeof code === 'string') room.code = code;
    if (typeof stdin === 'string') room.stdin = stdin;
    if (typeof notes === 'string') room.notes = notes;
    if (language && VALID_LANGUAGES.includes(language)) room.language = language;

    room.lastActivityAt = new Date();
    await room.save();

    res.status(200).json({ message: 'Room saved.', room });
  } catch (error) {
    next(error);
  }
};

// POST /api/rooms/:roomId/snapshots (save interview history snapshot)
const saveSnapshot = async (req, res, next) => {
  try {
    const { Room } = getModels();
    const roomId = req.params.roomId.trim().toLowerCase();
    const { label, code, language, notes } = req.body;

    const room = await Room.findOne({ roomId });
    if (!room) {
      return res.status(404).json({ message: 'Room not found.' });
    }

    const snapLang = VALID_LANGUAGES.includes(language) ? language : room.language;
    const snapCode = typeof code === 'string' ? code : room.code;
    const snapNotes = typeof notes === 'string' ? notes : room.notes;

    const snapshot = {
      label: (label || `Snapshot #${room.snapshots.length + 1}`).trim().slice(0, 100),
      language: snapLang,
      code: snapCode,
      notes: snapNotes,
      savedBy: req.user._id,
      savedByName: req.user.name,
      savedAt: new Date(),
    };

    room.snapshots.push(snapshot);
    room.code = snapCode;
    room.language = snapLang;
    room.notes = snapNotes;
    room.lastActivityAt = new Date();
    await room.save();

    const savedSnapshot = room.snapshots[room.snapshots.length - 1];

    res.status(201).json({
      message: 'Session snapshot saved to history.',
      snapshot: savedSnapshot,
      snapshots: room.snapshots,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/rooms/:roomId
const deleteRoom = async (req, res, next) => {
  try {
    const { Room } = getModels();
    const roomId = req.params.roomId.trim().toLowerCase();
    const room = await Room.findOne({ roomId });

    if (!room) {
      return res.status(404).json({ message: 'Room not found.' });
    }

    if (room.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the room host can delete this session.' });
    }

    await room.deleteOne();
    res.status(200).json({ message: 'Interview room deleted.' });
  } catch (error) {
    next(error);
  }
};

// GET /api/rooms/:roomId/public (allows guest candidates to load an interview room without login)
const getPublicRoomById = async (req, res, next) => {
  try {
    const { Room } = getModels();
    const roomId = req.params.roomId.trim().toLowerCase();
    const room = await Room.findOne({ roomId }).populate('host', 'name avatarColor');

    if (!room) {
      return res.status(404).json({ message: 'Interview room not found. Check your link or room code.' });
    }

    const roomObj = room.toObject();
    roomObj.timer = computeTimerState(room.timer);
    // Strip private emails for unauthenticated guest view
    if (Array.isArray(roomObj.participants)) {
      roomObj.participants = roomObj.participants.map(({ email: _e, ...rest }) => rest);
    }

    res.status(200).json({ room: roomObj });
  } catch (error) {
    next(error);
  }
};

// Helper shared by REST endpoint & Socket.io end-session handler
const archiveRoomSession = async (room, feedbackOverride) => {
  room.status = 'ended';
  room.endedAt = new Date();
  if (room.timer) {
    room.timer.isRunning = false;
    room.timer.endsAt = null;
  }
  if (feedbackOverride && typeof feedbackOverride === 'object') {
    room.scorecard = { ...(room.scorecard || {}), ...feedbackOverride };
  }
  room.lastActivityAt = new Date();
  await room.save();

  const sessionPayload = {
    roomId: room.roomId,
    title: room.title,
    hostId: room.host?._id || room.host,
    language: room.language,
    finalCode: room.code,
    notes: room.notes,
    participants: (room.participants || []).map((p) => ({
      name: p.name,
      role: p.role || 'candidate',
      joinedAt: p.joinedAt,
    })),
    executions: (room.executions || []).slice(-50),
    feedback: {
      problemSolving: room.scorecard?.problemSolving || 0,
      codeQuality: room.scorecard?.codeQuality || 0,
      communication: room.scorecard?.communication || 0,
      complexity: room.scorecard?.complexity || 0,
      recommendation: room.scorecard?.recommendation || 'pending',
      summary: room.scorecard?.summary || '',
    },
    endedAt: room.endedAt,
  };

  try {
    const saved = await Session.create(sessionPayload);
    const hostId = room.host?._id || room.host;
    if (hostId) {
      Notification.create({
        userId: hostId,
        type: 'session_ended',
        title: 'Interview Session Completed',
        message: `"${room.title}" (#${room.roomId}) has been archived to Session History.`,
        roomId: room.roomId,
      }).catch(() => {});
    }
    return saved;
  } catch {
    return sessionPayload;
  }
};

// POST /api/rooms/:roomId/end (Interviewer / Host ends session & archives to `sessions`)
const endSession = async (req, res, next) => {
  try {
    const { Room } = getModels();
    const roomId = req.params.roomId.trim().toLowerCase();
    const room = await Room.findOne({ roomId });
    if (!room) {
      return res.status(404).json({ message: 'Room not found.' });
    }

    const hostId = room.host?._id || room.host;
    if (String(hostId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Only the interviewer who created this room can end the session.' });
    }

    const session = await archiveRoomSession(room, req.body?.feedback);
    res.status(200).json({ message: 'Interview session ended and archived.', session, room });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRoom,
  getMyRooms,
  getRoomById,
  getPublicRoomById,
  updateRoom,
  saveSnapshot,
  deleteRoom,
  endSession,
  archiveRoomSession,
  computeTimerState,
};
