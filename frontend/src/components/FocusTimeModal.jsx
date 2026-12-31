import React, { useState, useEffect } from 'react';
import { Sparkles, Pause, Play, Plus, X } from 'lucide-react';

const formatTime = (secs) => {
  const m = String(Math.floor(secs / 60)).padStart(2, '0');
  const s = String(secs % 60).padStart(2, '0');
  return `${m}:${s}`;
};

const FocusTimeModal = ({ onClose }) => {
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [paused]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 150,
        background:
          'radial-gradient(circle at 50% 35%, rgba(221, 140, 150, 0.22), rgba(22, 36, 54, 0.96) 62%)',
        backdropFilter: 'blur(12px)',
        display: 'grid',
        placeItems: 'center',
        padding: 24,
        color: '#fdf6f7',
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Focus time mode"
        style={{
          maxWidth: 460,
          width: '100%',
          textAlign: 'center',
          padding: '40px 32px',
          borderRadius: 24,
          background: 'rgba(29, 47, 70, 0.85)',
          border: '1px solid rgba(221, 140, 150, 0.42)',
          boxShadow: '0 28px 80px rgba(0, 0, 0, 0.5)',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            padding: '5px 14px',
            borderRadius: 999,
            background: 'rgba(221, 140, 150, 0.2)',
            color: '#dd8c96',
            fontSize: 12,
            fontWeight: 700,
            marginBottom: 16,
          }}
        >
          <Sparkles size={13} /> Focus Time Mode
        </div>

        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>
          Take a quiet moment to think
        </h2>
        <p style={{ fontSize: 13.5, color: '#e8cdd1', lineHeight: 1.55, marginBottom: 24 }}>
          Collect your thoughts, sketch your approach, or take a short breather. Your code and
          notes are safely preserved underneath.
        </p>

        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 64,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            color: secondsLeft === 0 ? '#34d399' : '#fdf6f7',
            marginBottom: 20,
          }}
        >
          {formatTime(secondsLeft)}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
          {[120, 300, 600].map((preset) => (
            <button
              key={preset}
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSecondsLeft(preset);
                setPaused(false);
              }}
            >
              {preset / 60} min
            </button>
          ))}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSecondsLeft((s) => s + 120)}
          >
            <Plus size={12} /> 2m
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
            {paused ? 'Resume Timer' : 'Pause'}
          </button>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            <X size={15} /> Return to Room
          </button>
        </div>
      </div>
    </div>
  );
};

export default FocusTimeModal;
