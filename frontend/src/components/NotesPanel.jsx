import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  History,
  MessageSquare,
  Award,
  Star,
  BookmarkPlus,
  RotateCcw,
  Clock,
  Send,
  Mic,
  MicOff,
  ListChecks,
  Lock,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { LANGUAGES, formatRelativeTime } from '../utils/languages';

const RUBRIC = [
  { key: 'problemSolving', label: 'Problem Solving' },
  { key: 'codeQuality', label: 'Code Quality & Style' },
  { key: 'communication', label: 'Communication' },
  { key: 'complexity', label: 'Time & Space Complexity' },
];

const RECOMMENDATIONS = [
  { key: 'strong-hire', label: 'Strong Hire', color: '#34d399' },
  { key: 'hire', label: 'Hire', color: '#22d3ee' },
  { key: 'hold', label: 'Hold', color: '#fbbf24' },
  { key: 'no-hire', label: 'No Hire', color: '#f87171' },
];

const NotesPanel = ({
  notes,
  onNotesChange,
  snapshots,
  onSaveSnapshot,
  onRestoreSnapshot,
  savingSnapshot,
  messages = [],
  currentUserId,
  onSendMessage,
  scorecard = {},
  onScorecardChange,
  isInterviewer = false,
  roomId = '',
}) => {
  const [tab, setTab] = useState('notes');
  const [privateNotes, setPrivateNotes] = useState(() =>
    roomId ? localStorage.getItem(`sr_private_notes_${roomId}`) || '' : ''
  );

  useEffect(() => {
    if (roomId) {
      localStorage.setItem(`sr_private_notes_${roomId}`, privateNotes);
    }
  }, [roomId, privateNotes]);
  const [label, setLabel] = useState('');
  const [chatText, setChatText] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);
  const lastMsgCountRef = useRef(messages.length);
  const chatEndRef = useRef(null);
  const notesRef = useRef(notes);
  notesRef.current = notes;

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  const toggleVoiceDictation = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error('Voice dictation is supported in Chrome and Edge browsers.');
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    try {
      const rec = new SpeechRecognition();
      rec.lang = 'en-US';
      rec.continuous = true;
      rec.interimResults = false;

      rec.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        const cleaned = finalTranscript.trim();
        if (cleaned) {
          const current = notesRef.current || '';
          const sep = current && !current.endsWith('\n') && !current.endsWith(' ') ? ' ' : '';
          onNotesChange(`${current}${sep}${cleaned}`);
        }
      };

      rec.onerror = () => {
        setListening(false);
        toast.error('Microphone permission denied or voice input stopped.');
      };
      rec.onend = () => setListening(false);

      recognitionRef.current = rec;
      rec.start();
      setListening(true);
      toast.success('Listening — speak to add live notes!');
    } catch {
      setListening(false);
      toast.error('Could not start voice dictation.');
    }
  };

  const insertInterviewTemplate = () => {
    const template = `## Interview Notes\n\n### Problem Statement\n- \n\n### Approach & Complexity\n- Time: O()\n- Space: O()\n\n### Edge Cases Checked\n- Empty / single input\n- Duplicates / negative values\n\n### Strengths & Feedback\n- \n`;
    const next = notes.trim() ? `${notes.trim()}\n\n${template}` : template;
    onNotesChange(next);
    toast.success('Structured interview template inserted!');
  };

  useEffect(() => {
    if (messages.length > lastMsgCountRef.current) {
      if (tab !== 'chat') {
        setUnreadCount((c) => c + (messages.length - lastMsgCountRef.current));
      } else {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }
    }
    lastMsgCountRef.current = messages.length;
  }, [messages.length, tab]);

  useEffect(() => {
    if (tab === 'chat') {
      setUnreadCount(0);
      chatEndRef.current?.scrollIntoView({ behavior: 'auto' });
    }
  }, [tab]);

  const handleSave = (e) => {
    e.preventDefault();
    onSaveSnapshot(label.trim());
    setLabel('');
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    const trimmed = chatText.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setChatText('');
  };

  const wordCount = notes.trim() ? notes.trim().split(/\s+/).length : 0;

  const ratedValues = RUBRIC.map((r) => Number(scorecard[r.key] || 0)).filter((v) => v > 0);
  const avgScore = ratedValues.length
    ? (ratedValues.reduce((a, b) => a + b, 0) / ratedValues.length).toFixed(1)
    : '—';

  const updateScore = (patch) => {
    onScorecardChange({ ...scorecard, ...patch });
  };

  return (
    <aside className="side-pane">
      <div className="side-pane-header" style={{ padding: '0 8px' }}>
        <div className="tab-group" style={{ gap: 2 }}>
          <button
            className={`panel-tab ${tab === 'notes' ? 'active' : ''}`}
            style={{ padding: '5px 8px', fontSize: 11.5 }}
            onClick={() => setTab('notes')}
          >
            <FileText size={13} /> Notes
          </button>
          <button
            className={`panel-tab ${tab === 'chat' ? 'active' : ''}`}
            style={{ padding: '5px 8px', fontSize: 11.5 }}
            onClick={() => setTab('chat')}
          >
            <MessageSquare size={13} /> Chat
            {unreadCount > 0 && <span className="unread-dot">{unreadCount}</span>}
          </button>
          <button
            className={`panel-tab ${tab === 'history' ? 'active' : ''}`}
            style={{ padding: '5px 8px', fontSize: 11.5 }}
            onClick={() => setTab('history')}
          >
            <History size={13} /> History ({snapshots.length})
          </button>
          <button
            className={`panel-tab ${tab === 'score' ? 'active' : ''}`}
            style={{ padding: '5px 8px', fontSize: 11.5 }}
            onClick={() => setTab('score')}
          >
            <Award size={13} /> Score
          </button>
          {isInterviewer && (
            <button
              className={`panel-tab ${tab === 'private' ? 'active' : ''}`}
              style={{ padding: '5px 8px', fontSize: 11.5 }}
              onClick={() => setTab('private')}
              title="Private interviewer notes (hidden from candidate)"
            >
              <Lock size={12} /> Private
            </button>
          )}
        </div>
      </div>

      {tab === 'private' && isInterviewer ? (
        <div className="notes-body">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 11px',
              background: 'rgba(221, 140, 150, 0.14)',
              borderBottom: '1px solid rgba(221, 140, 150, 0.3)',
              fontSize: 11,
              fontWeight: 700,
              color: '#dd8c96',
            }}
          >
            <Lock size={12} /> Private to you · Hidden from candidate
          </div>
          <textarea
            className="notes-textarea"
            placeholder="Write private hiring notes, strengths, red flags, or follow-up questions here. Stored privately in your browser — never synced to the candidate..."
            value={privateNotes}
            onChange={(e) => setPrivateNotes(e.target.value)}
          />
          <div className="notes-hint">
            <span>Saved privately on this device</span>
            <span>{privateNotes.trim() ? privateNotes.trim().split(/\s+/).length : 0} words</span>
          </div>
        </div>
      ) : tab === 'notes' ? (
        <div className="notes-body">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 6,
              padding: '7px 10px',
              borderBottom: '1px solid rgba(255,255,255,0.08)',
              background: 'rgba(255,255,255,0.03)',
            }}
          >
            <button
              type="button"
              onClick={toggleVoiceDictation}
              className="btn btn-sm"
              style={{
                padding: '4px 9px',
                fontSize: 11,
                background: listening ? 'rgba(248, 113, 113, 0.2)' : 'rgba(221, 140, 150, 0.16)',
                borderColor: listening ? 'rgba(248, 113, 113, 0.45)' : 'rgba(221, 140, 150, 0.35)',
                color: listening ? '#fca5a5' : '#fdf6f7',
              }}
              title="Dictate notes using your microphone (Chrome/Edge)"
            >
              {listening ? <MicOff size={12} /> : <Mic size={12} />}
              {listening ? 'Stop Mic' : 'Voice Note'}
            </button>
            <button
              type="button"
              onClick={insertInterviewTemplate}
              className="btn btn-ghost btn-sm"
              style={{ padding: '4px 8px', fontSize: 11, color: '#e8cdd1' }}
              title="Insert structured interview notes template"
            >
              <ListChecks size={12} /> Template
            </button>
          </div>
          <textarea
            className="notes-textarea"
            placeholder="Write problem statement, constraints, examples, hints, or interviewer feedback here. Changes sync live with everyone in the room..."
            value={notes}
            onChange={(e) => onNotesChange(e.target.value)}
          />
          <div className="notes-hint">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span className="live-dot" style={{ width: 6, height: 6 }} />
              Synced &amp; auto-saved
            </span>
            <span>{wordCount} words</span>
          </div>
        </div>
      ) : tab === 'chat' ? (
        <div className="chat-body">
          <div className="chat-messages">
            {messages.length === 0 ? (
              <div className="empty-state" style={{ padding: '42px 16px' }}>
                <MessageSquare size={28} color="#64748b" style={{ margin: '0 auto' }} />
                <h3 style={{ fontSize: 14 }}>No messages yet</h3>
                <p style={{ fontSize: 12.5 }}>
                  Discuss edge cases, hints, or time complexity in real time.
                </p>
              </div>
            ) : (
              messages.map((msg, idx) => {
                const isOwn =
                  currentUserId && msg.senderId && String(msg.senderId) === String(currentUserId);
                return (
                  <div
                    key={msg._id || `${msg.sentAt}-${idx}`}
                    className={`chat-msg ${isOwn ? 'own' : ''}`}
                  >
                    <div className="chat-msg-meta">
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          backgroundColor: msg.senderColor || '#22d3ee',
                        }}
                      />
                      <span>{isOwn ? 'You' : msg.senderName || 'Guest'}</span>
                      <span>· {formatRelativeTime(msg.sentAt)}</span>
                    </div>
                    <div className="chat-bubble">{msg.text}</div>
                  </div>
                );
              })
            )}
            <div ref={chatEndRef} />
          </div>

          <form className="chat-form" onSubmit={handleChatSubmit}>
            <input
              type="text"
              className="input"
              style={{ padding: '8px 11px', fontSize: 12.5 }}
              placeholder="Message everyone in room..."
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              maxLength={1000}
            />
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={!chatText.trim()}
              title="Send message"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      ) : tab === 'score' ? (
        <div className="score-body">
          <div className="score-summary-card">
            <div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Average Score</div>
              <div className="score-avg">
                {avgScore}
                <span style={{ fontSize: 14, color: 'var(--text-muted)', fontWeight: 500 }}> / 5</span>
              </div>
            </div>
            <span className="badge badge-indigo">
              <Award size={12} /> Synced Rubric
            </span>
          </div>

          <div className="rubric-list">
            {RUBRIC.map(({ key, label: rubricLabel }) => {
              const current = Number(scorecard[key] || 0);
              return (
                <div key={key} className="rubric-row">
                  <span className="rubric-label">{rubricLabel}</span>
                  <div className="star-group">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        className={`star-btn ${current >= n ? 'filled' : ''}`}
                        onClick={() => updateScore({ [key]: current === n ? 0 : n })}
                        title={`Rate ${n}/5`}
                        aria-label={`Rate ${rubricLabel} ${n} out of 5`}
                      >
                        <Star size={15} fill={current >= n ? '#fbbf24' : 'none'} />
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="input-group">
            <span className="input-label">Hiring Recommendation</span>
            <div className="chip-row">
              {RECOMMENDATIONS.map((rec) => {
                const active = scorecard.recommendation === rec.key;
                return (
                  <button
                    key={rec.key}
                    type="button"
                    className={`select-chip ${active ? 'active' : ''}`}
                    style={
                      active
                        ? {
                            borderColor: `${rec.color}80`,
                            color: rec.color,
                            background: `${rec.color}18`,
                          }
                        : undefined
                    }
                    onClick={() =>
                      updateScore({ recommendation: active ? 'pending' : rec.key })
                    }
                  >
                    {rec.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="input-group" style={{ flex: 1, minHeight: 110 }}>
            <label className="input-label" htmlFor="score-summary">
              Feedback Summary
            </label>
            <textarea
              id="score-summary"
              className="notes-textarea"
              style={{ fontFamily: 'var(--font-sans)', fontSize: 12.5 }}
              placeholder="Strengths, areas to improve, and final interview verdict..."
              value={scorecard.summary || ''}
              onChange={(e) => updateScore({ summary: e.target.value })}
            />
          </div>

          {scorecard.updatedBy && (
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              Last updated by {scorecard.updatedBy}
            </div>
          )}
        </div>
      ) : (
        <div className="history-body">
          <form className="save-snapshot-box" onSubmit={handleSave}>
            <input
              type="text"
              className="input"
              style={{ padding: '7px 10px', fontSize: 12.5 }}
              placeholder="Snapshot label (optional)..."
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={savingSnapshot}>
              {savingSnapshot ? <span className="spinner" /> : <BookmarkPlus size={14} />}
              Save
            </button>
          </form>

          {snapshots.length === 0 ? (
            <div className="empty-state" style={{ padding: '36px 16px' }}>
              <History size={28} color="#64748b" style={{ margin: '0 auto' }} />
              <h3 style={{ fontSize: 14 }}>No snapshots yet</h3>
              <p style={{ fontSize: 12.5 }}>
                Click &quot;Save&quot; to bookmark the current code and notes in interview history.
              </p>
            </div>
          ) : (
            [...snapshots].reverse().map((snap) => {
              const langMeta = LANGUAGES[snap.language] || LANGUAGES.javascript;
              return (
                <div key={snap._id || snap.savedAt} className="snapshot-card">
                  <div className="snapshot-card-top">
                    <div>
                      <div className="snapshot-label">{snap.label}</div>
                      <div className="snapshot-meta">
                        by {snap.savedByName || 'User'} ·{' '}
                        <Clock size={10} style={{ display: 'inline', verticalAlign: '-1px' }} />{' '}
                        {formatRelativeTime(snap.savedAt)}
                      </div>
                    </div>
                    <span
                      className="badge"
                      style={{
                        background: `${langMeta.badgeColor}1a`,
                        borderColor: `${langMeta.badgeColor}45`,
                        color: langMeta.badgeColor,
                        fontSize: 10,
                      }}
                    >
                      {langMeta.short}
                    </span>
                  </div>

                  <div className="snapshot-preview">{snap.code}</div>

                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => onRestoreSnapshot(snap)}
                    style={{ alignSelf: 'flex-start' }}
                  >
                    <RotateCcw size={12} /> Load Snapshot
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}
    </aside>
  );
};

export default NotesPanel;
