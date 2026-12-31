import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Play,
  Share2,
  BookmarkPlus,
  PanelRightClose,
  PanelRightOpen,
  ArrowLeft,
  Check,
  Code2,
  BookOpen,
  Download,
  Copy,
  FileDown,
  Minus,
  Plus,
  StopCircle,
  User,
  LogIn,
  Video,
  FileCode2,
  FileText,
  RotateCcw,
  Trash2,
  Sun,
  Moon,
  Pencil,
  History,
  Printer,
  SlidersHorizontal,
  Sparkles,
  Globe,
  FilePlus2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { getSocket } from '../services/socket';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../hooks/useSettings';
import { LANGUAGES, LANGUAGE_LIST } from '../utils/languages';
import { openPrintablePDFReport } from '../utils/pdfReport';
import CodeEditor from '../components/CodeEditor';
import OutputPanel from '../components/OutputPanel';
import NotesPanel from '../components/NotesPanel';
import Timer from '../components/Timer';
import ParticipantsBar from '../components/ParticipantsBar';
import ProblemLibraryModal from '../components/ProblemLibraryModal';
import VideoChatPanel from '../components/VideoChatPanel';
import WhiteboardModal from '../components/WhiteboardModal';
import CodeReplayModal from '../components/CodeReplayModal';
import CodePulseBar from '../components/CodePulseBar';
import PadSettingsModal from '../components/PadSettingsModal';
import FocusTimeModal from '../components/FocusTimeModal';
import WebPreviewModal from '../components/WebPreviewModal';
import SyncRoundLogo from '../components/SyncRoundLogo';

const InterviewRoom = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { settings, updateSetting } = useSettings();

  // Guest candidate state (when visiting a shareable link without logging in)
  const [guestNameInput, setGuestNameInput] = useState(
    () => sessionStorage.getItem('codemate_guest_name') || ''
  );
  const [guestJoined, setGuestJoined] = useState(false);
  const [guestUser, setGuestUser] = useState(null);

  const activeParticipant = user || guestUser;
  const isGuest = !user && !!guestUser;

  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState('');
  const [connected, setConnected] = useState(false);

  // Room state
  const [title, setTitle] = useState('Technical Interview Session');
  const [hostId, setHostId] = useState(null);
  const [roomStatus, setRoomStatus] = useState('active');
  const [endedBy, setEndedBy] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState(LANGUAGES.javascript.starterCode);
  const [stdin, setStdin] = useState('');
  const [notes, setNotes] = useState('');
  const [timerState, setTimerState] = useState({
    durationSeconds: 2700,
    remainingSeconds: 2700,
    isRunning: false,
    startedAt: null,
    endsAt: null,
  });
  const [output, setOutput] = useState(null);
  const [snapshots, setSnapshots] = useState([]);
  const [messages, setMessages] = useState([]);
  const [scorecard, setScorecard] = useState({
    problemSolving: 0,
    codeQuality: 0,
    communication: 0,
    complexity: 0,
    recommendation: 'pending',
    summary: '',
    updatedBy: '',
    updatedAt: null,
  });
  const [participants, setParticipants] = useState([]);
  const [remoteCursors, setRemoteCursors] = useState({});

  // UI state
  const [outputTab, setOutputTab] = useState('output');
  const [showSidePane, setShowSidePane] = useState(true);
  const [showVideo, setShowVideo] = useState(false);
  const [showWhiteboard, setShowWhiteboard] = useState(false);
  const [showReplay, setShowReplay] = useState(false);
  const [showProblems, setShowProblems] = useState(false);
  const [showPadSettings, setShowPadSettings] = useState(false);
  const [showFocusTime, setShowFocusTime] = useState(false);
  const [showWebPreview, setShowWebPreview] = useState(false);
  const [extraFiles, setExtraFiles] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(`sr_extra_files_${roomId}`) || '[]');
    } catch {
      return [];
    }
  });
  const [activeFileId, setActiveFileId] = useState('main');

  useEffect(() => {
    localStorage.setItem(`sr_extra_files_${roomId}`, JSON.stringify(extraFiles));
  }, [roomId, extraFiles]);

  const activeExtraFile = activeFileId !== 'main' ? extraFiles.find((f) => f.id === activeFileId) : null;

  const handleAddFile = () => {
    const name = window.prompt('New file name (e.g. helper.js, utils.py, notes.txt):');
    if (!name || !name.trim()) return;
    const cleaned = name.trim().replace(/[^a-zA-Z0-9._-]/g, '_');
    const file = { id: `f-${Date.now()}`, name: cleaned, content: `// ${cleaned}\n` };
    setExtraFiles((prev) => [...prev, file]);
    setActiveFileId(file.id);
    toast.success(`Created ${cleaned}`);
  };

  const handleDeleteFile = (id) => {
    setExtraFiles((prev) => prev.filter((f) => f.id !== id));
    if (activeFileId === id) setActiveFileId('main');
  };
  const [padSettings, setPadSettings] = useState({
    codeExecutionEnabled: true,
    wordWrap: 'on',
    tabSize: 2,
    minimap: false,
  });
  const [testCases, setTestCases] = useState([
    {
      id: 'default-1',
      label: 'Two Sum Sample',
      stdin: '',
      expected: '[0, 1]',
      status: null,
      actual: '',
      time: '',
    },
  ]);
  const [runningTests, setRunningTests] = useState(false);
  const [fontSize, setFontSize] = useState(() => settings.editorFontSize || 14);
  const [editorTheme, setEditorTheme] = useState(() => settings.editorTheme || 'codepad-dark');
  const [running, setRunning] = useState(false);
  const [savingSnapshot, setSavingSnapshot] = useState(false);
  const [endingSession, setEndingSession] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [typingUser, setTypingUser] = useState('');

  const socketRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const codeDebounceRef = useRef(null);
  const codeRef = useRef(code);
  const languageRef = useRef(language);
  const stdinRef = useRef(stdin);
  const notesRef = useRef(notes);
  codeRef.current = code;
  languageRef.current = language;
  stdinRef.current = stdin;
  notesRef.current = notes;

  const isInterviewer =
    Boolean(user) &&
    (user.role === 'interviewer' ||
      (hostId && String(hostId) === String(user.id)));

  // 1. Load room data (authenticated uses full endpoint; guests use public endpoint)
  useEffect(() => {
    if (authLoading) return;
    let active = true;

    const loadRoom = async () => {
      try {
        setLoading(true);
        setNotFoundError('');
        const endpoint = user ? `/rooms/${roomId}` : `/rooms/${roomId}/public`;
        const { data } = await api.get(endpoint);
        if (!active) return;

        const r = data.room;
        setTitle(r.title || 'Technical Interview Session');
        setHostId(r.host?._id || r.host || null);
        setRoomStatus(r.status || 'active');
        setLanguage(r.language || 'javascript');
        setCode(r.code ?? LANGUAGES[r.language || 'javascript'].starterCode);
        setStdin(r.stdin || '');
        setNotes(r.notes || '');
        setTimerState(
          r.timer || {
            durationSeconds: 2700,
            remainingSeconds: 2700,
            isRunning: false,
            startedAt: null,
            endsAt: null,
          }
        );
        setSnapshots(r.snapshots || []);
        setMessages(r.messages || []);
        if (r.scorecard) setScorecard(r.scorecard);
        if (r.lastOutput && (r.lastOutput.status || r.lastOutput.stdout || r.lastOutput.stderr)) {
          setOutput(r.lastOutput);
        }
      } catch (err) {
        if (!active) return;
        setNotFoundError(err.response?.data?.message || 'Could not load interview room.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadRoom();
    return () => {
      active = false;
    };
  }, [roomId, user, authLoading]);

  // 2. Connect Socket.io once user is logged in OR guest entered their name
  useEffect(() => {
    if (loading || notFoundError || !activeParticipant) return;

    const socket = getSocket();
    socketRef.current = socket;

    const handleConnect = () => {
      setConnected(true);
      socket.emit('join-room', {
        roomId,
        user: activeParticipant,
        name: activeParticipant.name,
        role: activeParticipant.role || 'candidate',
      });
    };

    const handleDisconnect = () => setConnected(false);

    const handleRoomState = (state) => {
      if (typeof state.code === 'string') setCode(state.code);
      if (state.language) setLanguage(state.language);
      if (typeof state.stdin === 'string') setStdin(state.stdin);
      if (typeof state.notes === 'string') setNotes(state.notes);
      if (state.title) setTitle(state.title);
      if (state.status) setRoomStatus(state.status);
      if (state.timer) setTimerState(state.timer);
      if (Array.isArray(state.messages)) setMessages(state.messages);
      if (Array.isArray(state.participants)) setParticipants(state.participants);
      if (state.scorecard) setScorecard(state.scorecard);
      if (state.lastOutput && (state.lastOutput.status || state.lastOutput.stdout)) {
        setOutput(state.lastOutput);
      }
    };

    // Echo guard: ignore updates originating from our own socket.id
    const handleCodeUpdate = ({ code: incoming, senderSocketId }) => {
      if (senderSocketId && senderSocketId === socket.id) return;
      if (incoming !== codeRef.current) {
        setCode(incoming);
      }
    };

    const handleLanguageUpdate = ({ language: nextLang, code: nextCode, updatedBy }) => {
      setLanguage(nextLang);
      if (typeof nextCode === 'string') setCode(nextCode);
      toast(`${updatedBy} switched language to ${LANGUAGES[nextLang]?.name || nextLang}`, {
        icon: '💻',
      });
    };

    const handleStdinUpdate = ({ stdin: incoming }) => setStdin(incoming);
    const handleNotesUpdate = ({ notes: incoming, senderSocketId }) => {
      if (senderSocketId && senderSocketId === socket.id) return;
      setNotes(incoming);
    };
    const handleTitleUpdate = ({ title: incoming }) => setTitle(incoming);
    const handleTimerUpdate = (nextTimer) => setTimerState(nextTimer);
    const handleParticipantsUpdate = (list) => setParticipants(list);

    const handleUserJoined = ({ name, role }) => {
      toast(`${name} (${role === 'interviewer' ? 'Interviewer' : 'Candidate'}) joined`, {
        icon: '👋',
      });
    };
    const handleUserLeft = ({ name }) => {
      toast(`${name} left the room`, { icon: '🚪' });
    };

    const handleTyping = ({ userName }) => {
      setTypingUser(`${userName} is typing...`);
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => setTypingUser(''), 1400);
    };

    const handleExecutionResult = ({ result }) => {
      setOutput(result);
      setOutputTab('output');
    };

    const handleSnapshotSaved = ({ snapshot }) => {
      setSnapshots((prev) => {
        if (prev.some((s) => s._id && s._id === snapshot._id)) return prev;
        return [...prev, snapshot];
      });
      toast(`${snapshot.savedByName} saved a snapshot`, { icon: '📌' });
    };

    const handleChatMessage = (msg) => {
      setMessages((prev) => {
        if (msg._id && prev.some((m) => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
    };

    const handleScorecardUpdate = ({ scorecard: next }) => {
      if (next) setScorecard(next);
    };

    const handleSessionEnded = ({ endedBy: by }) => {
      setRoomStatus('ended');
      setEndedBy(by || 'Interviewer');
      setTimerState((prev) => ({ ...prev, isRunning: false, endsAt: null }));
      toast('Interview session has ended and been saved.', { icon: '🏁' });
    };

    const handleCursorUpdate = (cursor) => {
      if (!cursor?.socketId || cursor.socketId === socket.id) return;
      setRemoteCursors((prev) => ({ ...prev, [cursor.socketId]: cursor }));
    };

    const handleCursorRemove = ({ socketId }) => {
      setRemoteCursors((prev) => {
        const next = { ...prev };
        delete next[socketId];
        return next;
      });
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('room-state', handleRoomState);
    socket.on('code-update', handleCodeUpdate);
    socket.on('language-update', handleLanguageUpdate);
    socket.on('stdin-update', handleStdinUpdate);
    socket.on('notes-update', handleNotesUpdate);
    socket.on('title-update', handleTitleUpdate);
    socket.on('timer-update', handleTimerUpdate);
    socket.on('participants-update', handleParticipantsUpdate);
    socket.on('user-joined', handleUserJoined);
    socket.on('user-left', handleUserLeft);
    socket.on('user-typing', handleTyping);
    socket.on('execution-result', handleExecutionResult);
    socket.on('code-output', handleExecutionResult);
    socket.on('snapshot-saved', handleSnapshotSaved);
    socket.on('chat-message', handleChatMessage);
    socket.on('scorecard-update', handleScorecardUpdate);
    socket.on('session-ended', handleSessionEnded);
    socket.on('cursor-update', handleCursorUpdate);
    socket.on('cursor-remove', handleCursorRemove);

    if (socket.connected) {
      handleConnect();
    } else {
      socket.connect();
    }

    return () => {
      clearTimeout(typingTimeoutRef.current);
      clearTimeout(codeDebounceRef.current);
      socket.emit('leave-room');
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('room-state', handleRoomState);
      socket.off('code-update', handleCodeUpdate);
      socket.off('language-update', handleLanguageUpdate);
      socket.off('stdin-update', handleStdinUpdate);
      socket.off('notes-update', handleNotesUpdate);
      socket.off('title-update', handleTitleUpdate);
      socket.off('timer-update', handleTimerUpdate);
      socket.off('participants-update', handleParticipantsUpdate);
      socket.off('user-joined', handleUserJoined);
      socket.off('user-left', handleUserLeft);
      socket.off('user-typing', handleTyping);
      socket.off('execution-result', handleExecutionResult);
      socket.off('code-output', handleExecutionResult);
      socket.off('snapshot-saved', handleSnapshotSaved);
      socket.off('chat-message', handleChatMessage);
      socket.off('scorecard-update', handleScorecardUpdate);
      socket.off('session-ended', handleSessionEnded);
      socket.off('cursor-update', handleCursorUpdate);
      socket.off('cursor-remove', handleCursorRemove);
    };
  }, [roomId, activeParticipant, loading, notFoundError]);

  // Handlers
  const handleGuestJoinSubmit = (e) => {
    e.preventDefault();
    const trimmed = guestNameInput.trim();
    if (trimmed.length < 2) {
      toast.error('Please enter your name (at least 2 characters).');
      return;
    }
    sessionStorage.setItem('codemate_guest_name', trimmed);
    setGuestUser({
      name: trimmed,
      role: 'candidate',
      avatarColor: '#22d3ee',
    });
    setGuestJoined(true);
  };

  const handleCursorMove = useCallback(
    (position) => {
      socketRef.current?.emit('cursor-move', { roomId, position });
    },
    [roomId]
  );

  // Debounced code change (200ms) for smooth real-time sync with zero cursor jump
  const handleCodeChange = (nextCode) => {
    setCode(nextCode);
    clearTimeout(codeDebounceRef.current);
    codeDebounceRef.current = setTimeout(() => {
      socketRef.current?.emit('code-change', { roomId, code: nextCode });
    }, 200);
    socketRef.current?.emit('typing', { roomId, area: 'code' });
  };

  const handleLanguageChange = (nextLang) => {
    if (nextLang === language) return;
    const starter = LANGUAGES[nextLang].starterCode;
    const shouldLoadStarter =
      code.trim() === '' ||
      code.trim() === LANGUAGES[language].starterCode.trim() ||
      window.confirm(
        `Switch to ${LANGUAGES[nextLang].name} and load its starter template?\n(Click Cancel to keep your current code.)`
      );

    const nextCode = shouldLoadStarter ? starter : code;
    setLanguage(nextLang);
    setCode(nextCode);
    socketRef.current?.emit('language-change', { roomId, language: nextLang, code: nextCode });
  };

  const handleStdinChange = (nextStdin) => {
    setStdin(nextStdin);
    socketRef.current?.emit('stdin-change', { roomId, stdin: nextStdin });
  };

  const handleNotesChange = (nextNotes) => {
    setNotes(nextNotes);
    socketRef.current?.emit('notes-change', { roomId, notes: nextNotes });
  };

  const handleTitleChange = (nextTitle) => {
    setTitle(nextTitle);
    socketRef.current?.emit('title-change', { roomId, title: nextTitle });
  };

  const handleTimerControl = (action, durationSeconds) => {
    socketRef.current?.emit('timer-control', { roomId, action, durationSeconds });
  };

  const handleSendMessage = (text) => {
    socketRef.current?.emit('chat-message', { roomId, text });
  };

  const handleScorecardChange = (nextCard) => {
    setScorecard(nextCard);
    socketRef.current?.emit('scorecard-change', { roomId, scorecard: nextCard });
  };

  const handleRunAllTests = async () => {
    if (!padSettings.codeExecutionEnabled) {
      toast.error('Code execution is turned off in Pad Settings.');
      return;
    }
    if (!testCases.length) return;
    setRunningTests(true);
    const updated = [];
    let passed = 0;

    for (const tc of testCases) {
      try {
        const { data } = await api.post('/code/run', {
          language: languageRef.current,
          code: codeRef.current,
          stdin: tc.stdin || '',
          roomId,
          guestName: activeParticipant?.name,
        });
        const res = data.result || {};
        const actual = (res.stdout || '').trim();
        const normalize = (s) => s.replace(/\s+/g, '');
        const isPass =
          !res.stderr &&
          !res.compileOutput &&
          (actual === tc.expected.trim() || normalize(actual) === normalize(tc.expected));
        if (isPass) passed += 1;
        updated.push({
          ...tc,
          actual: actual || res.stderr || res.compileOutput || '',
          status: isPass ? 'pass' : 'fail',
          time: res.time || '',
        });
      } catch (err) {
        updated.push({
          ...tc,
          actual: err.response?.data?.message || 'Execution error',
          status: 'fail',
          time: '',
        });
      }
    }

    setTestCases(updated);
    setRunningTests(false);
    toast.success(`Test run complete: ${passed}/${updated.length} passed`);
  };

  const handleSelectProblem = (problem) => {
    const template = problem.templates?.[language] || problem.templates?.javascript || '';
    setNotes(problem.notes);
    setCode(template);
    setTitle(`${problem.title} — Interview`);
    socketRef.current?.emit('notes-change', { roomId, notes: problem.notes });
    socketRef.current?.emit('code-change', { roomId, code: template });
    socketRef.current?.emit('title-change', { roomId, title: `${problem.title} — Interview` });
    setShowProblems(false);
    toast.success(`Loaded "${problem.title}" for everyone!`);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(codeRef.current);
    toast.success('Code copied to clipboard!');
  };

  const handleResetCode = () => {
    const langName = LANGUAGES[language]?.name || language;
    if (!window.confirm(`Reset code to the ${langName} starter template for everyone?`)) return;
    const starter = LANGUAGES[language]?.starterCode || '';
    setCode(starter);
    socketRef.current?.emit('code-change', { roomId, code: starter });
    toast.success(`Reset to ${langName} starter template`);
  };

  const handleClearCode = () => {
    if (!codeRef.current.trim()) return;
    if (!window.confirm('Clear all code in the editor for everyone?')) return;
    setCode('');
    socketRef.current?.emit('code-change', { roomId, code: '' });
    toast('Editor cleared', { icon: '🧹' });
  };

  const handleToggleEditorTheme = () => {
    const next = editorTheme === 'codepad-dark' ? 'vs' : 'codepad-dark';
    setEditorTheme(next);
    updateSetting('editorTheme', next);
    toast.success(next === 'vs' ? 'Switched to Light editor theme' : 'Switched to Dark editor theme');
  };

  const handleDownloadCode = () => {
    const ext = LANGUAGES[language]?.extension || 'txt';
    const blob = new Blob([codeRef.current], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `solution_${roomId}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded solution_${roomId}.${ext}`);
  };

  const handleExportReport = () => {
    const langName = LANGUAGES[language]?.name || language;
    const chatSection = messages.length
      ? messages.map((m) => `- **${m.senderName}:** ${m.text}`).join('\n')
      : '_No chat messages recorded._';
    const snapSection = snapshots.length
      ? snapshots
          .map(
            (s, i) =>
              `### ${i + 1}. ${s.label} (${LANGUAGES[s.language]?.name || s.language})\nSaved by ${s.savedByName}\n\n\`\`\`${s.language}\n${s.code}\n\`\`\``
          )
          .join('\n\n')
      : '_No snapshots saved._';

    const report = `# ${title}
- **Room ID:** #${roomId}
- **Language:** ${langName}
- **Status:** ${roomStatus}
- **Exported:** ${new Date().toLocaleString()}

## Shared Problem Notes
${notes || '_No notes recorded._'}

## Final Code (${langName})
\`\`\`${language}
${code}
\`\`\`

## Interviewer Scorecard
- **Problem Solving:** ${scorecard.problemSolving || 0}/5
- **Code Quality:** ${scorecard.codeQuality || 0}/5
- **Communication:** ${scorecard.communication || 0}/5
- **Time & Space Complexity:** ${scorecard.complexity || 0}/5
- **Recommendation:** ${scorecard.recommendation || 'pending'}
- **Summary:** ${scorecard.summary || '_No summary yet._'}

## Discussion Chat
${chatSection}

## Saved Snapshots (${snapshots.length})
${snapSection}
`;

    const blob = new Blob([report], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interview-report-${roomId}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Interview report exported (.md)!');
  };

  // Run code via /api/run (works for both authenticated users AND guest candidates!)
  const handleRunCode = useCallback(async () => {
    if (running) return;
    setRunning(true);
    setOutputTab('output');

    try {
      const { data } = await api.post('/run', {
        language: languageRef.current,
        code: codeRef.current,
        stdin: stdinRef.current,
        roomId,
        guestName: activeParticipant?.name,
      });
      setOutput(data.result);
      socketRef.current?.emit('code-output', { roomId, result: data.result });
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to execute code.';
      const errResult = {
        status: err.response?.status === 503 ? 'Setup Required' : 'Error',
        statusId: null,
        errorMessage: msg,
        runBy: activeParticipant?.name || 'You',
      };
      setOutput(errResult);
      toast.error(err.response?.status === 503 ? 'Judge0 not configured in backend/.env' : msg);
    } finally {
      setRunning(false);
    }
  }, [roomId, running, activeParticipant]);

  const handleSaveSnapshot = async (customLabel = '') => {
    if (isGuest) {
      toast('Only signed-in interviewers can save history snapshots.', { icon: 'ℹ️' });
      return;
    }
    setSavingSnapshot(true);
    try {
      const { data } = await api.post(`/rooms/${roomId}/snapshots`, {
        label: customLabel || undefined,
        code: codeRef.current,
        language: languageRef.current,
        notes: notesRef.current,
      });
      setSnapshots(data.snapshots || []);
      socketRef.current?.emit('snapshot-saved', { roomId, snapshot: data.snapshot });
      toast.success('Snapshot saved to session history!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save snapshot.');
    } finally {
      setSavingSnapshot(false);
    }
  };

  const handleEndSession = () => {
    if (!isInterviewer) return;
    if (
      !window.confirm(
        'End this interview session now?\nFinal code, notes, execution logs, and scorecard will be saved to session history.'
      )
    ) {
      return;
    }
    setEndingSession(true);
    socketRef.current?.emit('end-session', { roomId, feedback: scorecard });
    setTimeout(() => setEndingSession(false), 1200);
  };

  const handleRestoreSnapshot = (snap) => {
    if (!window.confirm(`Load "${snap.label}" into the live editor for everyone?`)) return;
    setLanguage(snap.language);
    setCode(snap.code);
    setNotes(snap.notes || '');
    socketRef.current?.emit('language-change', {
      roomId,
      language: snap.language,
      code: snap.code,
    });
    socketRef.current?.emit('notes-change', { roomId, notes: snap.notes || '' });
    toast.success(`Loaded "${snap.label}"`);
  };

  const handleCopyShareLink = () => {
    const shareUrl = `${window.location.origin}/room/${roomId}`;
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    toast.success('Shareable room link copied!');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  if (authLoading || loading) {
    return (
      <div className="page-loader">
        <div className="spinner" style={{ width: 28, height: 28 }} />
        <span>Loading interview room...</span>
      </div>
    );
  }

  if (notFoundError) {
    return (
      <div className="page-loader bg-grid">
        <div className="card" style={{ padding: 32, maxWidth: 420, textAlign: 'center' }}>
          <Code2 size={32} color="#f87171" style={{ margin: '0 auto 12px' }} />
          <h2 style={{ marginBottom: 8 }}>Room Not Found</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 20 }}>
            {notFoundError}
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/')}>
            <ArrowLeft size={15} /> Back Home
          </button>
        </div>
      </div>
    );
  }

  // Guest Candidate Join Gate (no mandatory signup!)
  if (!user && !guestJoined) {
    return (
      <div className="page-loader bg-grid">
        <div className="card" style={{ width: '100%', maxWidth: 440, padding: 32 }}>
          <div style={{ marginBottom: 18 }}>
            <SyncRoundLogo iconSize={40} fontSize={22} showTagline />
          </div>

          <span className="badge badge-cyan" style={{ marginBottom: 10 }}>
            Room #{roomId}
          </span>
          <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>{title}</h1>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginBottom: 22 }}>
            Enter your name to join as a <strong>Candidate</strong> — no account required.
          </p>

          <form onSubmit={handleGuestJoinSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="input-group">
              <label className="input-label" htmlFor="guest-name">
                Your Full Name
              </label>
              <div className="input-wrap">
                <span className="input-icon">
                  <User size={16} />
                </span>
                <input
                  id="guest-name"
                  type="text"
                  className="input has-left-icon"
                  placeholder="e.g. Priya Sharma"
                  value={guestNameInput}
                  onChange={(e) => setGuestNameInput(e.target.value)}
                  required
                  minLength={2}
                  autoFocus
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg">
              <LogIn size={16} /> Join Interview Room
            </button>
          </form>

          <p style={{ marginTop: 18, textAlign: 'center', fontSize: 12.5, color: 'var(--text-muted)' }}>
            Are you the interviewer?{' '}
            <Link to="/login" style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="room-shell">
      {/* Ended Session Banner */}
      {roomStatus === 'ended' && (
        <div
          style={{
            padding: '8px 16px',
            background: 'rgba(248, 113, 113, 0.14)',
            borderBottom: '1px solid rgba(248, 113, 113, 0.35)',
            color: '#fecaca',
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <span>
            🏁 This interview session was ended{endedBy ? ` by ${endedBy}` : ''} and saved to session history.
          </span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportReport}>
            <FileDown size={13} /> Download Report
          </button>
        </div>
      )}

      {/* Top Room Header */}
      <header className="room-header">
        <div className="room-header-left">
          <Link to={user ? '/dashboard' : '/'} className="btn btn-ghost btn-icon btn-sm" title="Back">
            <ArrowLeft size={16} />
          </Link>
          <SyncRoundLogo compact iconSize={30} />
          <input
            className="room-title-input"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            aria-label="Interview session title"
            title="Click to rename session"
          />
          <button
            type="button"
            className="room-id-pill"
            onClick={() => {
              navigator.clipboard.writeText(roomId);
              toast.success('Room code copied!');
            }}
            title="Click to copy room code"
          >
            #{roomId}
          </button>
        </div>

        <div className="room-header-center">
          <Timer timerState={timerState} onControl={handleTimerControl} />
        </div>

        <div className="room-header-right">
          <ParticipantsBar participants={participants} connected={connected} />

          <button
            className={`btn btn-sm ${showVideo ? 'btn-success' : 'btn-secondary'}`}
            onClick={() => setShowVideo((v) => !v)}
            title="Toggle live WebRTC video chat"
          >
            <Video size={14} /> Video
          </button>

          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setShowProblems(true)}
            title="Open interview problem library"
          >
            <BookOpen size={14} /> Problems
          </button>

          <button
            className="btn btn-ghost btn-icon btn-sm"
            onClick={() => setShowWhiteboard(true)}
            title="Open collaborative whiteboard"
          >
            <Pencil size={15} />
          </button>

          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setShowWebPreview(true)}
            title="Open Live HTML/CSS/JS Browser Preview"
          >
            <Globe size={14} /> Web Preview
          </button>

          <button
            className="btn btn-ghost btn-icon btn-sm"
            onClick={() => setShowFocusTime(true)}
            title="Start Focus Time mode (calm countdown)"
          >
            <Sparkles size={15} />
          </button>

          <button
            className="btn btn-ghost btn-icon btn-sm"
            onClick={() => setShowPadSettings(true)}
            title="Open Pad Settings"
          >
            <SlidersHorizontal size={15} />
          </button>

          <button
            className="btn btn-ghost btn-icon btn-sm"
            onClick={() => setShowReplay(true)}
            title="Open code replay timeline"
          >
            <History size={15} />
          </button>

          <button
            className="btn btn-ghost btn-icon btn-sm"
            onClick={() => {
              const ok = openPrintablePDFReport({
                title,
                roomId,
                languageName: LANGUAGES[language]?.name || language,
                status: roomStatus,
                participants,
                notes,
                code,
                scorecard,
                messages,
                snapshots,
              });
              if (!ok) toast.error('Allow pop-ups to export PDF report.');
            }}
            title="Print / Save PDF report"
          >
            <Printer size={15} />
          </button>

          <button
            className="btn btn-ghost btn-icon btn-sm"
            onClick={handleExportReport}
            title="Export interview report (.md)"
          >
            <FileDown size={15} />
          </button>

          {!isGuest && (
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => handleSaveSnapshot('')}
              disabled={savingSnapshot}
              title="Save snapshot to history"
            >
              <BookmarkPlus size={14} /> Save
            </button>
          )}

          <button
            className={`btn btn-sm ${copiedLink ? 'btn-success' : 'btn-primary'}`}
            onClick={handleCopyShareLink}
          >
            {copiedLink ? <Check size={14} /> : <Share2 size={14} />}
            {copiedLink ? 'Copied!' : 'Share'}
          </button>

          {isInterviewer && roomStatus !== 'ended' && (
            <button
              className="btn btn-danger btn-sm"
              onClick={handleEndSession}
              disabled={endingSession}
              title="End interview and save session report"
            >
              <StopCircle size={14} /> End
            </button>
          )}

          <button
            className="btn btn-ghost btn-icon btn-sm"
            onClick={() => setShowSidePane((s) => !s)}
            title={showSidePane ? 'Hide notes panel' : 'Show notes panel'}
          >
            {showSidePane ? <PanelRightClose size={16} /> : <PanelRightOpen size={16} />}
          </button>
        </div>
      </header>

      {/* Main Split Workspace with Left Files + Active Users Rail */}
      <div className={`room-body with-left-rail ${showSidePane ? '' : 'notes-collapsed'}`}>
        <aside className="room-left-rail" aria-label="Session files and active users">
          <div>
            <div
              className="rail-section-title"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
            >
              <span>Session Files</span>
              <button
                type="button"
                onClick={handleAddFile}
                title="Create new scratch file"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#dd8c96',
                  cursor: 'pointer',
                  padding: 0,
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <FilePlus2 size={13} />
              </button>
            </div>
            <div className="file-tree-list">
              <button
                type="button"
                className={`file-tree-item ${activeFileId === 'main' ? 'active' : ''}`}
                onClick={() => setActiveFileId('main')}
              >
                <FileCode2 size={14} color={LANGUAGES[language]?.badgeColor || '#22d3ee'} />
                <span>solution.{LANGUAGES[language]?.extension || 'js'}</span>
              </button>
              {extraFiles.map((f) => (
                <div
                  key={f.id}
                  className={`file-tree-item ${activeFileId === f.id ? 'active' : ''}`}
                  style={{ justifyContent: 'space-between', paddingRight: 6 }}
                >
                  <button
                    type="button"
                    onClick={() => setActiveFileId(f.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 7,
                      background: 'transparent',
                      border: 'none',
                      color: 'inherit',
                      font: 'inherit',
                      cursor: 'pointer',
                      minWidth: 0,
                      flex: 1,
                      textAlign: 'left',
                    }}
                  >
                    <FileCode2 size={13} color="#dd8c96" />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {f.name}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteFile(f.id)}
                    title={`Delete ${f.name}`}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#fca5a5',
                      cursor: 'pointer',
                      padding: 2,
                    }}
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="file-tree-item"
                onClick={() => setShowSidePane(true)}
              >
                <FileText size={14} color="#94a3b8" />
                <span>problem_notes.md</span>
              </button>
              <button
                type="button"
                className="file-tree-item"
                onClick={() => setShowWebPreview(true)}
              >
                <Globe size={14} color="#dd8c96" />
                <span>web_preview.html</span>
              </button>
            </div>
          </div>

          <div className="active-users-section">
            <div className="rail-section-title">
              Active Users ({participants.length || 1})
            </div>
            {(participants.length ? participants : [activeParticipant]).map((p, idx) => {
              const role = p?.role === 'interviewer' ? 'interviewer' : 'candidate';
              const color = p?.avatarColor || (role === 'interviewer' ? '#10b981' : '#a78bfa');
              const initials = (p?.name || 'U')
                .split(' ')
                .map((w) => w[0])
                .join('')
                .toUpperCase()
                .slice(0, 2);
              return (
                <div key={p?.id || p?.socketId || idx} className="active-user-row">
                  <span className="active-user-avatar" style={{ backgroundColor: color }}>
                    {initials}
                    <span className="active-user-dot" />
                  </span>
                  <div className="active-user-info">
                    <div className="active-user-name">{p?.name || 'Guest'}</div>
                    <div className="active-user-role" style={{ color }}>
                      {role}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        <div className="editor-pane">
          <div className="editor-toolbar">
            <div className="lang-tabs" role="tablist" aria-label="Programming language">
              {LANGUAGE_LIST.slice(0, 4).map((lang) => (
                <button
                  key={lang.key}
                  role="tab"
                  aria-selected={language === lang.key}
                  className={`lang-tab ${language === lang.key ? 'active' : ''}`}
                  onClick={() => handleLanguageChange(lang.key)}
                >
                  <span className="lang-dot" style={{ backgroundColor: lang.badgeColor }} />
                  {lang.name}
                </button>
              ))}
              <select
                aria-label="More programming languages"
                value={LANGUAGE_LIST.slice(4).some((l) => l.key === language) ? language : ''}
                onChange={(e) => {
                  if (e.target.value) handleLanguageChange(e.target.value);
                }}
                className="lang-tab"
                style={{
                  background: LANGUAGE_LIST.slice(4).some((l) => l.key === language)
                    ? 'var(--bg-elevated-2)'
                    : 'transparent',
                  borderColor: LANGUAGE_LIST.slice(4).some((l) => l.key === language)
                    ? 'var(--border-default)'
                    : 'transparent',
                  color: LANGUAGE_LIST.slice(4).some((l) => l.key === language)
                    ? 'var(--text-primary)'
                    : 'var(--text-secondary)',
                  outline: 'none',
                  paddingRight: 6,
                }}
              >
                <option value="" style={{ background: '#0b0f18', color: '#94a3b8' }}>
                  + More ({LANGUAGE_LIST.length - 4})
                </option>
                {LANGUAGE_LIST.slice(4).map((lang) => (
                  <option
                    key={lang.key}
                    value={lang.key}
                    style={{ background: '#0b0f18', color: '#f1f5f9' }}
                  >
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="editor-toolbar-right">
              {typingUser && <span className="typing-badge">{typingUser}</span>}

              <div className="editor-mini-tools">
                <button
                  type="button"
                  className="btn btn-ghost btn-icon btn-sm"
                  style={{ width: 26, height: 26 }}
                  onClick={() => {
                    const next = Math.max(11, fontSize - 1);
                    setFontSize(next);
                    updateSetting('editorFontSize', next);
                  }}
                  title="Decrease font size"
                >
                  <Minus size={12} />
                </button>
                <span
                  style={{
                    fontSize: 11,
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--text-muted)',
                    minWidth: 20,
                    textAlign: 'center',
                  }}
                >
                  {fontSize}
                </span>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon btn-sm"
                  style={{ width: 26, height: 26 }}
                  onClick={() => {
                    const next = Math.min(22, fontSize + 1);
                    setFontSize(next);
                    updateSetting('editorFontSize', next);
                  }}
                  title="Increase font size"
                >
                  <Plus size={12} />
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon btn-sm"
                  style={{ width: 26, height: 26 }}
                  onClick={handleToggleEditorTheme}
                  title={editorTheme === 'codepad-dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                >
                  {editorTheme === 'codepad-dark' ? <Sun size={12} /> : <Moon size={12} />}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon btn-sm"
                  style={{ width: 26, height: 26 }}
                  onClick={handleResetCode}
                  title="Reset to starter template"
                >
                  <RotateCcw size={12} />
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon btn-sm"
                  style={{ width: 26, height: 26, color: '#fca5a5' }}
                  onClick={handleClearCode}
                  title="Clear editor code"
                >
                  <Trash2 size={12} />
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon btn-sm"
                  style={{ width: 26, height: 26 }}
                  onClick={handleCopyCode}
                  title="Copy code"
                >
                  <Copy size={12} />
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon btn-sm"
                  style={{ width: 26, height: 26 }}
                  onClick={handleDownloadCode}
                  title="Download code file"
                >
                  <Download size={12} />
                </button>
              </div>

              <button
                className="btn btn-success btn-sm"
                onClick={handleRunCode}
                disabled={running || !padSettings.codeExecutionEnabled}
                title={
                  padSettings.codeExecutionEnabled
                    ? 'Run code in sandbox (Ctrl + Enter)'
                    : 'Code execution disabled in Pad Settings'
                }
              >
                {running ? (
                  <>
                    <span className="spinner" style={{ width: 13, height: 13 }} /> Running...
                  </>
                ) : (
                  <>
                    <Play size={13} fill="currentColor" /> Run
                    <span className="kbd">Ctrl+↵</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <CodePulseBar code={code} />

          <CodeEditor
            language={activeExtraFile ? (activeExtraFile.name.endsWith('.py') ? 'python' : activeExtraFile.name.endsWith('.java') ? 'java' : activeExtraFile.name.endsWith('.cpp') ? 'cpp' : 'javascript') : language}
            code={activeExtraFile ? activeExtraFile.content : code}
            onChange={(val) => {
              if (activeExtraFile) {
                setExtraFiles((prev) =>
                  prev.map((f) => (f.id === activeExtraFile.id ? { ...f, content: val } : f))
                );
              } else {
                handleCodeChange(val);
              }
            }}
            onRunShortcut={() => padSettings.codeExecutionEnabled && handleRunCode()}
            fontSize={fontSize}
            theme={editorTheme}
            wordWrap={padSettings.wordWrap}
            tabSize={padSettings.tabSize}
            minimap={padSettings.minimap}
            remoteCursors={activeExtraFile ? {} : remoteCursors}
            onCursorMove={handleCursorMove}
          />

          <OutputPanel
            activeTab={outputTab}
            setActiveTab={setOutputTab}
            output={output}
            stdin={stdin}
            onStdinChange={handleStdinChange}
            running={running}
            onClearOutput={() => setOutput(null)}
            testCases={testCases}
            onAddTestCase={(tc) => setTestCases((prev) => [...prev, tc])}
            onRemoveTestCase={(id) => setTestCases((prev) => prev.filter((t) => t.id !== id))}
            onRunAllTests={handleRunAllTests}
            runningTests={runningTests}
            codeExecutionEnabled={padSettings.codeExecutionEnabled}
            shellContext={{
              roomId,
              ext: LANGUAGES[language]?.extension || 'js',
              languageName: LANGUAGES[language]?.name || language,
              userName: activeParticipant?.name,
              connected,
              files: [
                `solution.${LANGUAGES[language]?.extension || 'js'}`,
                ...extraFiles.map((f) => f.name),
                'problem_notes.md',
                'web_preview.html',
              ],
            }}
            onTriggerRun={handleRunCode}
          />
        </div>

        {showSidePane && (
          <NotesPanel
            notes={notes}
            onNotesChange={handleNotesChange}
            snapshots={snapshots}
            onSaveSnapshot={handleSaveSnapshot}
            onRestoreSnapshot={handleRestoreSnapshot}
            savingSnapshot={savingSnapshot}
            messages={messages}
            currentUserId={user?.id}
            onSendMessage={handleSendMessage}
            scorecard={scorecard}
            onScorecardChange={handleScorecardChange}
            isInterviewer={isInterviewer}
            roomId={roomId}
          />
        )}
      </div>

      {showPadSettings && (
        <PadSettingsModal
          padSettings={padSettings}
          onChange={setPadSettings}
          fontSize={fontSize}
          onFontSizeChange={(s) => {
            setFontSize(s);
            updateSetting('editorFontSize', s);
          }}
          editorTheme={editorTheme}
          onThemeChange={(t) => {
            setEditorTheme(t);
            updateSetting('editorTheme', t);
          }}
          onClose={() => setShowPadSettings(false)}
        />
      )}

      {showFocusTime && (
        <FocusTimeModal onClose={() => setShowFocusTime(false)} />
      )}

      {showWebPreview && (
        <WebPreviewModal onClose={() => setShowWebPreview(false)} />
      )}

      {showProblems && (
        <ProblemLibraryModal
          currentLanguage={language}
          onClose={() => setShowProblems(false)}
          onSelectProblem={handleSelectProblem}
        />
      )}

      {showVideo && (
        <VideoChatPanel
          socket={socketRef.current}
          roomId={roomId}
          currentUser={activeParticipant}
          participantCount={participants.length || 1}
          onClose={() => setShowVideo(false)}
          onOpenChat={() => setShowSidePane(true)}
        />
      )}

      {showWhiteboard && (
        <WhiteboardModal
          socket={socketRef.current}
          roomId={roomId}
          onClose={() => setShowWhiteboard(false)}
        />
      )}

      {showReplay && (
        <CodeReplayModal
          snapshots={snapshots}
          onClose={() => setShowReplay(false)}
          onRestore={handleRestoreSnapshot}
        />
      )}
    </div>
  );
};

export default InterviewRoom;
