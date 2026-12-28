import React, { useState, useEffect, useRef } from 'react';
import { Timer as TimerIcon, Play, Pause, RotateCcw, ChevronDown } from 'lucide-react';

const PRESETS = [15, 30, 45, 60, 90];

const formatSeconds = (total) => {
  const safe = Math.max(0, Math.floor(total || 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
};

const computeRemaining = (timerState) => {
  if (!timerState) return 2700;
  if (timerState.isRunning && timerState.endsAt) {
    return Math.max(0, Math.ceil((new Date(timerState.endsAt).getTime() - Date.now()) / 1000));
  }
  return timerState.remainingSeconds ?? 2700;
};

const Timer = ({ timerState, onControl }) => {
  const [displaySeconds, setDisplaySeconds] = useState(() => computeRemaining(timerState));
  const [showPresets, setShowPresets] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setDisplaySeconds(computeRemaining(timerState));
  }, [timerState?.remainingSeconds, timerState?.isRunning, timerState?.endsAt, timerState?.startedAt]);

  useEffect(() => {
    if (!timerState?.isRunning) return;
    const interval = setInterval(() => {
      if (timerState?.endsAt) {
        setDisplaySeconds(
          Math.max(0, Math.ceil((new Date(timerState.endsAt).getTime() - Date.now()) / 1000))
        );
      } else {
        setDisplaySeconds((prev) => (prev > 0 ? prev - 1 : 0));
      }
    }, 500);
    return () => clearInterval(interval);
  }, [timerState?.isRunning, timerState?.endsAt]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowPresets(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalDuration = Math.max(1, timerState?.durationSeconds || 2700);
  const progressPct = Math.min(100, Math.max(0, (displaySeconds / totalDuration) * 100));
  const isRunning = Boolean(timerState?.isRunning) && displaySeconds > 0;
  const isExpired = displaySeconds === 0;
  const isWarning = !isExpired && displaySeconds <= 300;

  return (
    <div
      ref={menuRef}
      className={`timer-pill ${isRunning ? 'running' : ''} ${isWarning ? 'warning' : ''} ${
        isExpired ? 'expired' : ''
      }`}
    >
      <TimerIcon size={14} color={isExpired ? '#f87171' : isWarning ? '#fbbf24' : '#34d399'} />
      <span className="timer-display" title="Server-synced countdown timer">
        {formatSeconds(displaySeconds)}
      </span>

      <button
        className="btn btn-ghost btn-icon"
        style={{ width: 24, height: 24, padding: 0 }}
        onClick={() => onControl(isRunning ? 'pause' : 'start')}
        title={isRunning ? 'Pause timer' : 'Start timer'}
      >
        {isRunning ? <Pause size={13} /> : <Play size={13} />}
      </button>

      <button
        className="btn btn-ghost btn-icon"
        style={{ width: 24, height: 24, padding: 0 }}
        onClick={() => onControl('reset')}
        title="Reset timer"
      >
        <RotateCcw size={12} />
      </button>

      <button
        className="btn btn-ghost btn-icon"
        style={{ width: 22, height: 24, padding: 0 }}
        onClick={() => setShowPresets((s) => !s)}
        title="Change timer duration"
      >
        <ChevronDown size={12} />
      </button>

      <div className="timer-progress-track">
        <div
          className="timer-progress-fill"
          style={{
            width: `${progressPct}%`,
            background: isExpired
              ? '#f87171'
              : isWarning
              ? '#fbbf24'
              : 'var(--accent-gradient)',
          }}
        />
      </div>

      {showPresets && (
        <div className="timer-presets-menu">
          {PRESETS.map((mins) => (
            <button
              key={mins}
              className="btn btn-ghost btn-sm"
              style={{ padding: '4px 9px', fontSize: 11.5 }}
              onClick={() => {
                onControl('set', mins * 60);
                setShowPresets(false);
              }}
            >
              {mins}m
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Timer;
