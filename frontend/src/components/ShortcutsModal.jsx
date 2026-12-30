import React, { useState, useEffect } from 'react';
import { Keyboard, X } from 'lucide-react';

const SHORTCUTS = [
  { keys: ['Ctrl', 'K'], desc: 'Open Quick Search & Command Palette' },
  { keys: ['Ctrl', 'Enter'], desc: 'Run code (Room or Playground)' },
  { keys: ['?'], desc: 'Open this Keyboard Shortcuts guide' },
  { keys: ['Esc'], desc: 'Close any open modal or palette' },
  { keys: ['↑', '↓'], desc: 'Navigate Command Palette results' },
];

const ShortcutsModal = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      const inEditable =
        tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable;
      if (e.key === '?' && !inEditable && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onOpen = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('syncround:open-shortcuts', onOpen);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('syncround:open-shortcuts', onOpen);
    };
  }, []);

  if (!open) return null;

  return (
    <div
      onClick={() => setOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 210,
        background: 'rgba(22, 36, 54, 0.58)',
        backdropFilter: 'blur(6px)',
        display: 'grid',
        placeItems: 'center',
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Keyboard shortcuts"
        style={{
          width: '100%',
          maxWidth: 440,
          background: '#ffffff',
          borderRadius: 16,
          border: '1px solid rgba(221, 140, 150, 0.5)',
          boxShadow: '0 26px 64px -14px rgba(36, 59, 85, 0.42)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 18px',
            borderBottom: '1px solid rgba(36, 59, 85, 0.1)',
            color: '#243b55',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 15 }}>
            <Keyboard size={17} color="#c46b78" /> Keyboard Shortcuts
          </span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#6e7f93', display: 'grid', placeItems: 'center' }}
          >
            <X size={17} />
          </button>
        </div>

        <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {SHORTCUTS.map((sc) => (
            <div
              key={sc.desc}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: '9px 12px',
                borderRadius: 10,
                background: '#f9ecee',
                color: '#243b55',
                fontSize: 13,
              }}
            >
              <span>{sc.desc}</span>
              <span style={{ display: 'inline-flex', gap: 4, flexShrink: 0 }}>
                {sc.keys.map((k) => (
                  <kbd
                    key={k}
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '2px 7px',
                      borderRadius: 6,
                      background: '#243b55',
                      color: '#fdf6f7',
                    }}
                  >
                    {k}
                  </kbd>
                ))}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ShortcutsModal;
