import React from 'react';
import { SlidersHorizontal, X, Play, WrapText, Map, Sun, Moon } from 'lucide-react';

const PadSettingsModal = ({
  padSettings,
  onChange,
  fontSize,
  onFontSizeChange,
  editorTheme,
  onThemeChange,
  onClose,
}) => {
  const toggle = (key) => onChange({ ...padSettings, [key]: !padSettings[key] });

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 140,
        background: 'rgba(15, 23, 42, 0.65)',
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
        aria-label="Pad settings"
        style={{
          width: '100%',
          maxWidth: 460,
          background: '#1d2f46',
          border: '1px solid rgba(221, 140, 150, 0.4)',
          borderRadius: 16,
          boxShadow: '0 26px 64px rgba(0, 0, 0, 0.52)',
          color: '#fdf6f7',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '15px 18px',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 15 }}>
            <SlidersHorizontal size={16} color="#dd8c96" /> Pad Settings
          </span>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-icon btn-sm"
            aria-label="Close pad settings"
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Code Execution Toggle */}
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '11px 13px',
              borderRadius: 10,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              cursor: 'pointer',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 13 }}>
              <Play size={14} color="#dd8c96" />
              <span>
                <strong style={{ display: 'block' }}>Code Execution</strong>
                <span style={{ fontSize: 11, color: '#e8cdd1' }}>
                  Turn off for conceptual / system-design rounds
                </span>
              </span>
            </span>
            <input
              type="checkbox"
              checked={padSettings.codeExecutionEnabled}
              onChange={() => toggle('codeExecutionEnabled')}
              style={{ width: 17, height: 17, accentColor: '#dd8c96', cursor: 'pointer' }}
            />
          </label>

          {/* Word Wrap Toggle */}
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '11px 13px',
              borderRadius: 10,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              cursor: 'pointer',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 13 }}>
              <WrapText size={14} color="#dd8c96" />
              <span>Word Wrap</span>
            </span>
            <input
              type="checkbox"
              checked={padSettings.wordWrap === 'on'}
              onChange={() =>
                onChange({ ...padSettings, wordWrap: padSettings.wordWrap === 'on' ? 'off' : 'on' })
              }
              style={{ width: 17, height: 17, accentColor: '#dd8c96', cursor: 'pointer' }}
            />
          </label>

          {/* Minimap Toggle */}
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '11px 13px',
              borderRadius: 10,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              cursor: 'pointer',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 13 }}>
              <Map size={14} color="#dd8c96" />
              <span>Editor Minimap</span>
            </span>
            <input
              type="checkbox"
              checked={padSettings.minimap}
              onChange={() => toggle('minimap')}
              style={{ width: 17, height: 17, accentColor: '#dd8c96', cursor: 'pointer' }}
            />
          </label>

          {/* Tab Size */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '11px 13px',
              borderRadius: 10,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              fontSize: 13,
            }}
          >
            <span>Tab Size</span>
            <div style={{ display: 'flex', gap: 6 }}>
              {[2, 4].map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => onChange({ ...padSettings, tabSize: size })}
                  className={`btn btn-sm ${padSettings.tabSize === size ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ padding: '4px 12px', fontSize: 12 }}
                >
                  {size} spaces
                </button>
              ))}
            </div>
          </div>

          {/* Font Size */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '11px 13px',
              borderRadius: 10,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              fontSize: 13,
            }}
          >
            <span>Font Size ({fontSize}px)</span>
            <input
              type="range"
              min={11}
              max={24}
              value={fontSize}
              onChange={(e) => onFontSizeChange(Number(e.target.value))}
              style={{ width: 140, accentColor: '#dd8c96' }}
            />
          </div>

          {/* Editor Theme */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '11px 13px',
              borderRadius: 10,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              fontSize: 13,
            }}
          >
            <span>Editor Theme</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                onClick={() => onThemeChange('codepad-dark')}
                className={`btn btn-sm ${editorTheme === 'codepad-dark' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '4px 10px', fontSize: 12 }}
              >
                <Moon size={12} /> Dark
              </button>
              <button
                type="button"
                onClick={() => onThemeChange('vs')}
                className={`btn btn-sm ${editorTheme === 'vs' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '4px 10px', fontSize: 12 }}
              >
                <Sun size={12} /> Light
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PadSettingsModal;
