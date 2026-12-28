import React, { useState, useEffect } from 'react';
import { X, Play, Pause, SkipBack, SkipForward, History, RotateCcw } from 'lucide-react';
import { LANGUAGES } from '../utils/languages';

const CodeReplayModal = ({ snapshots = [], onClose, onRestore }) => {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  const safeSnapshots = snapshots.length > 0 ? snapshots : [];
  const current = safeSnapshots[Math.min(index, Math.max(0, safeSnapshots.length - 1))];

  useEffect(() => {
    if (!playing || safeSnapshots.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => {
        if (prev + 1 >= safeSnapshots.length) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);
    return () => clearInterval(timer);
  }, [playing, safeSnapshots.length]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="card"
        style={{ width: 'min(820px, 94vw)', maxHeight: '85vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="problem-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <History size={18} color="#22d3ee" />
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 700 }}>Code Replay Timeline</h2>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Step through saved timestamped snapshots from this interview.
              </p>
            </div>
          </div>
          <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {safeSnapshots.length === 0 ? (
          <div className="empty-state" style={{ padding: 48 }}>
            <History size={32} color="#64748b" style={{ margin: '0 auto' }} />
            <h3>No snapshots to replay yet</h3>
            <p>Click <strong>Save</strong> in the interview room header to record code milestones.</p>
          </div>
        ) : (
          <>
            <div style={{ padding: '12px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-subtle)', background: 'rgba(0,0,0,0.2)' }}>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 700 }}>{current?.label}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  Snapshot {index + 1} of {safeSnapshots.length} · by {current?.savedByName || 'User'} ·{' '}
                  {current?.savedAt ? new Date(current.savedAt).toLocaleString() : ''}
                </div>
              </div>
              <span className="badge badge-cyan">{LANGUAGES[current?.language]?.name || current?.language}</span>
            </div>

            <div style={{ padding: 16, overflow: 'auto', flex: 1, background: '#070a12' }}>
              <pre
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12.5,
                  lineHeight: 1.65,
                  color: '#e2e8f0',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {current?.code || ''}
              </pre>
            </div>

            <div style={{ padding: '12px 18px', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-icon btn-sm"
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
                disabled={index === 0}
              >
                <SkipBack size={14} />
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  if (index + 1 >= safeSnapshots.length) setIndex(0);
                  setPlaying((p) => !p);
                }}
              >
                {playing ? <Pause size={14} /> : <Play size={14} />}
                {playing ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-icon btn-sm"
                onClick={() => setIndex((i) => Math.min(safeSnapshots.length - 1, i + 1))}
                disabled={index + 1 >= safeSnapshots.length}
              >
                <SkipForward size={14} />
              </button>

              <input
                type="range"
                min={0}
                max={Math.max(0, safeSnapshots.length - 1)}
                value={index}
                onChange={(e) => {
                  setPlaying(false);
                  setIndex(Number(e.target.value));
                }}
                style={{ flex: 1, minWidth: 120, accentColor: '#22d3ee' }}
              />

              {onRestore && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    onRestore(current);
                    onClose();
                  }}
                >
                  <RotateCcw size={13} /> Restore
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CodeReplayModal;
