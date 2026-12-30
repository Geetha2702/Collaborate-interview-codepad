import React, { useState, useEffect, useMemo } from 'react';
import { Activity, ShieldCheck, ShieldAlert, Cpu, X, Trash2 } from 'lucide-react';

// Lightweight real-time complexity & readability estimator (runs offline, zero API key)
const analyzeCodePulse = (code = '') => {
  const lines = code.split('\n');
  const nonEmptyLines = lines.filter((l) => l.trim().length > 0);
  const codeText = lines
    .map((l) => l.replace(/\/\/.*$|#.*$/gm, ''))
    .join('\n');

  const loopMatches = codeText.match(/\b(for|while|forEach|map|filter|reduce)\b/g) || [];
  const hasSort = /\.(sort|sorted)\s*\(|\bsort\s*\(/.test(codeText);
  const hasMapOrSet = /\b(Map|Set|HashMap|HashSet|unordered_map|unordered_set|dict|seen)\b|\{\}/.test(codeText);

  // Estimate nesting depth of loops
  let maxLoopDepth = 0;
  let currentDepth = 0;
  let inLoopAtDepth = [];
  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;
    const isLoop = /^(for|while)\b/.test(trimmed);
    if (trimmed.includes('{')) {
      currentDepth += (trimmed.match(/\{/g) || []).length;
    }
    if (isLoop) {
      inLoopAtDepth.push(currentDepth);
      if (inLoopAtDepth.length > maxLoopDepth) maxLoopDepth = inLoopAtDepth.length;
    }
    if (trimmed.includes('}')) {
      const closes = (trimmed.match(/\}/g) || []).length;
      currentDepth = Math.max(0, currentDepth - closes);
      inLoopAtDepth = inLoopAtDepth.filter((d) => d <= currentDepth);
    }
  }
  // Python indentation fallback
  if (maxLoopDepth < 2 && /^\s*(for|while)\b.*:\s*$/m.test(codeText)) {
    const pyLoops = lines
      .map((l) => {
        const m = l.match(/^(\s*)(for|while)\b.*:/);
        return m ? m[1].length : null;
      })
      .filter((v) => v !== null);
    if (pyLoops.length >= 2) {
      for (let i = 1; i < pyLoops.length; i += 1) {
        if (pyLoops[i] > pyLoops[i - 1]) maxLoopDepth = Math.max(maxLoopDepth, 2);
      }
    } else if (pyLoops.length === 1) {
      maxLoopDepth = 1;
    }
  }

  let time = 'O(1)';
  if (maxLoopDepth >= 3) time = 'O(n³)';
  else if (maxLoopDepth === 2) time = 'O(n²)';
  else if (hasSort) time = 'O(n log n)';
  else if (loopMatches.length >= 1) time = 'O(n)';

  let space = 'O(1)';
  if (hasMapOrSet) space = 'O(n)';

  const commentLines = lines.filter((l) => /^\s*(\/\/|#|\/\*|\*)/.test(l)).length;
  const longLines = nonEmptyLines.filter((l) => l.length > 100).length;
  let score = 96;
  if (maxLoopDepth >= 2) score -= 12;
  if (maxLoopDepth >= 3) score -= 15;
  if (longLines > 0) score -= Math.min(12, longLines * 3);
  if (commentLines > 0) score = Math.min(100, score + 4);
  if (nonEmptyLines.length === 0) score = 0;

  return {
    time,
    space,
    score: Math.max(40, score) * (nonEmptyLines.length ? 1 : 0),
    lines: nonEmptyLines.length,
  };
};

const CodePulseBar = ({ code }) => {
  const [events, setEvents] = useState([]);
  const [openLog, setOpenLog] = useState(false);

  useEffect(() => {
    const pushEvent = (type, detail) => {
      setEvents((prev) => [
        {
          id: `${Date.now()}-${Math.random()}`,
          type,
          detail,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        },
        ...prev.slice(0, 19),
      ]);
    };

    const onVisibility = () => {
      if (document.hidden) {
        pushEvent('tab-switch', 'Left interview tab');
      }
    };
    const onPaste = () => {
      pushEvent('paste', 'Pasted code/text into workspace');
    };

    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('paste', onPaste);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('paste', onPaste);
    };
  }, []);

  const pulse = useMemo(() => analyzeCodePulse(code), [code]);
  const tabSwitches = events.filter((e) => e.type === 'tab-switch').length;
  const pastes = events.filter((e) => e.type === 'paste').length;
  const focusScore = Math.max(0, 100 - tabSwitches * 15 - pastes * 5);
  const focusColor = focusScore >= 85 ? '#34d399' : focusScore >= 60 ? '#fbbf24' : '#f87171';

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        padding: '5px 12px',
        background: '#162436',
        borderBottom: '1px solid rgba(221, 140, 150, 0.22)',
        fontSize: 11,
        color: '#e8cdd1',
        flexShrink: 0,
        flexWrap: 'wrap',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }} title="Live estimated time complexity">
          <Cpu size={12} color="#dd8c96" />
          <span>Time:</span>
          <strong style={{ color: '#fdf6f7', fontFamily: 'var(--font-mono)' }}>{pulse.time}</strong>
        </span>
        <span style={{ opacity: 0.4 }}>·</span>
        <span title="Live estimated space complexity">
          Space: <strong style={{ color: '#fdf6f7', fontFamily: 'var(--font-mono)' }}>{pulse.space}</strong>
        </span>
        <span style={{ opacity: 0.4 }}>·</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }} title="Code readability pulse (heuristic)">
          <Activity size={12} color="#34d399" />
          <span>
            Quality: <strong style={{ color: '#fdf6f7' }}>{pulse.score}/100</strong>
          </span>
        </span>
        <span style={{ opacity: 0.4 }}>·</span>
        <span>{pulse.lines} lines</span>
      </div>

      <button
        type="button"
        onClick={() => setOpenLog((o) => !o)}
        title="View Focus-Integrity & Anti-Cheat Log"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          padding: '2px 8px',
          borderRadius: 999,
          background: 'rgba(255,255,255,0.06)',
          border: `1px solid ${focusColor}55`,
          color: focusColor,
          fontSize: 10.5,
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        {focusScore >= 85 ? <ShieldCheck size={12} /> : <ShieldAlert size={12} />}
        Focus {focusScore}%
        {tabSwitches > 0 && ` · ${tabSwitches} switch${tabSwitches === 1 ? '' : 'es'}`}
      </button>

      {openLog && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            right: 10,
            width: 280,
            zIndex: 75,
            background: '#1d2f46',
            border: '1px solid rgba(221, 140, 150, 0.4)',
            borderRadius: 12,
            boxShadow: '0 20px 48px rgba(0, 0, 0, 0.5)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 11px',
              borderBottom: '1px solid rgba(255,255,255,0.1)',
              fontSize: 11.5,
              fontWeight: 700,
              color: '#fdf6f7',
            }}
          >
            <span>Focus Integrity Log</span>
            <div style={{ display: 'flex', gap: 4 }}>
              {events.length > 0 && (
                <button
                  type="button"
                  onClick={() => setEvents([])}
                  title="Clear log"
                  style={{ background: 'transparent', border: 'none', color: '#e8cdd1', cursor: 'pointer', padding: 2 }}
                >
                  <Trash2 size={12} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpenLog(false)}
                style={{ background: 'transparent', border: 'none', color: '#e8cdd1', cursor: 'pointer', padding: 2 }}
              >
                <X size={13} />
              </button>
            </div>
          </div>

          <div style={{ maxHeight: 190, overflowY: 'auto', padding: 8 }}>
            {events.length === 0 ? (
              <div style={{ padding: '14px 8px', textAlign: 'center', color: '#e8cdd1', fontSize: 11 }}>
                No tab switches or pastes detected yet.
              </div>
            ) : (
              events.map((ev) => (
                <div
                  key={ev.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    padding: '6px 8px',
                    borderRadius: 7,
                    background: 'rgba(255,255,255,0.05)',
                    marginBottom: 4,
                    fontSize: 11,
                  }}
                >
                  <span style={{ color: ev.type === 'tab-switch' ? '#fca5a5' : '#fde68a' }}>
                    {ev.detail}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#e8cdd1' }}>
                    {ev.time}
                  </span>
                </div>
              ))
            )}
          </div>
          <div style={{ padding: '6px 10px', borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: 10, color: '#dd8c96' }}>
            Advisory heuristic only — tracks this browser tab locally.
          </div>
        </div>
      )}
    </div>
  );
};

export default CodePulseBar;
