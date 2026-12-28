import React from 'react';
import { Settings, RotateCcw, Code2, Bell, Sparkles, Moon, Sun } from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../layouts/AppLayout';
import { useSettings } from '../hooks/useSettings';

const SettingsPage = () => {
  const { settings, updateSetting, resetSettings } = useSettings();

  return (
    <AppLayout>
      <main className="cm-page">
        <div className="cm-page-header animate-fade-up">
          <div>
            <span className="badge badge-success" style={{ marginBottom: 10 }}>
              <Settings size={12} /> Preferences
            </span>
            <h1 className="cm-page-title">Workspace Settings</h1>
            <p className="cm-page-subtitle">
              Customize your Monaco editor theme, font size, and interview preferences. Changes save automatically in your browser.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              resetSettings();
              toast.success('Settings reset to defaults.');
            }}
          >
            <RotateCcw size={14} /> Reset Defaults
          </button>
        </div>

        <div className="profile-forms-grid animate-fade-up animate-delay-1">
          <section className="card profile-form-card">
            <h2 style={{ fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Code2 size={17} color="#34d399" /> Editor Preferences
            </h2>

            <div className="input-group">
              <span className="input-label">Monaco Editor Theme</span>
              <div className="chip-row">
                <button
                  type="button"
                  className={`select-chip ${settings.editorTheme === 'codepad-dark' ? 'active' : ''}`}
                  onClick={() => {
                    updateSetting('editorTheme', 'codepad-dark');
                    toast.success('Dark editor theme selected');
                  }}
                >
                  <Moon size={13} /> Dark (SyncRound)
                </button>
                <button
                  type="button"
                  className={`select-chip ${settings.editorTheme === 'vs' ? 'active' : ''}`}
                  onClick={() => {
                    updateSetting('editorTheme', 'vs');
                    toast.success('Light editor theme selected');
                  }}
                >
                  <Sun size={13} /> Light
                </button>
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="font-range">
                Default Font Size: <strong>{settings.editorFontSize}px</strong>
              </label>
              <input
                id="font-range"
                type="range"
                min={11}
                max={22}
                value={settings.editorFontSize}
                onChange={(e) => updateSetting('editorFontSize', Number(e.target.value))}
                style={{ width: '100%', accentColor: '#10b981' }}
              />
            </div>
          </section>

          <section className="card profile-form-card">
            <h2 style={{ fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bell size={17} color="#22d3ee" /> Interview Experience
            </h2>

            <label className="cm-toggle-row">
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>Auto-Save Code &amp; Notes</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Persist room edits automatically while typing.
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.autoSave}
                onChange={(e) => updateSetting('autoSave', e.target.checked)}
              />
            </label>

            <label className="cm-toggle-row">
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>Timer Alert Notification</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Highlight the countdown when 5 minutes remain.
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.timerSound}
                onChange={(e) => updateSetting('timerSound', e.target.checked)}
              />
            </label>

            <label className="cm-toggle-row">
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Sparkles size={13} color="#34d399" /> AI Assistant Hints (Phase 9)
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Enable optional AI code feedback once backend AI keys are connected.
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.aiHintsEnabled}
                onChange={(e) => updateSetting('aiHintsEnabled', e.target.checked)}
              />
            </label>
          </section>
        </div>
      </main>
    </AppLayout>
  );
};

export default SettingsPage;
