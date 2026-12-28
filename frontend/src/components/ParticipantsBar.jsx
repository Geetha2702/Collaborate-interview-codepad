import React, { useState, useRef, useEffect } from 'react';

const ParticipantsBar = ({ participants = [], connected }) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const visible = participants.slice(0, 4);
  const overflow = participants.length - visible.length;

  return (
    <div ref={wrapRef} style={{ position: 'relative' }}>
      <button
        type="button"
        className="participants-stack"
        style={{ cursor: 'pointer', border: '1px solid var(--border-subtle)' }}
        onClick={() => setOpen((o) => !o)}
        title={connected ? 'Click to view participants & roles' : 'Reconnecting...'}
      >
        <div className="avatar-stack">
          {visible.map((p) => {
            const initials = (p.name || 'U')
              .split(' ')
              .map((w) => w[0])
              .join('')
              .toUpperCase()
              .slice(0, 2);
            return (
              <span
                key={p.id || p.socketId}
                className="avatar"
                style={{ backgroundColor: p.avatarColor || '#22d3ee' }}
                title={`${p.name} (${p.role === 'interviewer' ? 'Interviewer' : 'Candidate'})`}
              >
                {initials}
              </span>
            );
          })}
          {overflow > 0 && (
            <span className="avatar" style={{ backgroundColor: '#1e293b', color: '#e2e8f0' }}>
              +{overflow}
            </span>
          )}
        </div>

        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            fontSize: 11.5,
            color: connected ? '#6ee7b7' : '#fcd34d',
          }}
        >
          <span className={`live-dot ${connected ? '' : 'offline'}`} />
          {connected ? `${participants.length || 1} live` : 'Syncing'}
        </span>
      </button>

      {open && (
        <div
          className="card"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            width: 245,
            padding: 12,
            zIndex: 70,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
            Active Participants ({participants.length})
          </div>
          {participants.length === 0 ? (
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Only you right now.</div>
          ) : (
            participants.map((p) => {
              const isInterviewer = p.role === 'interviewer';
              return (
                <div
                  key={p.id || p.socketId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    <span
                      className="avatar"
                      style={{
                        backgroundColor: p.avatarColor || '#22d3ee',
                        width: 26,
                        height: 26,
                        fontSize: 10,
                        border: 'none',
                      }}
                    >
                      {(p.name || 'U').slice(0, 2).toUpperCase()}
                    </span>
                    <span style={{ fontSize: 12.5, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {p.name}
                    </span>
                  </div>
                  <span
                    className={`badge ${isInterviewer ? 'badge-success' : 'badge-cyan'}`}
                    style={{ fontSize: 10, padding: '2px 7px' }}
                  >
                    {isInterviewer ? 'Interviewer' : 'Candidate'}
                  </span>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default ParticipantsBar;
