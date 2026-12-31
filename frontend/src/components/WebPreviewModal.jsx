import React, { useState, useMemo } from 'react';
import { Globe, X, RotateCcw, Monitor, Smartphone, Copy } from 'lucide-react';
import toast from 'react-hot-toast';

const DEFAULT_HTML = `<div class="card">
  <span class="badge">Live Web Preview</span>
  <h1>Hello from SyncRound!</h1>
  <p>Edit HTML, CSS, or JavaScript on the left to see instant updates here.</p>
  <button id="counterBtn">Clicked 0 times</button>
</div>`;

const DEFAULT_CSS = `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  font-family: Inter, system-ui, sans-serif;
  background: linear-gradient(135deg, #f9ecee, #f2d5d9);
  color: #243b55;
}
.card {
  background: #ffffff;
  padding: 32px;
  border-radius: 18px;
  max-width: 380px;
  text-align: center;
  box-shadow: 0 20px 44px rgba(36, 59, 85, 0.14);
}
.badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(221, 140, 150, 0.25);
  color: #243b55;
  font-size: 12px;
  font-weight: 700;
}
h1 { margin: 14px 0 8px; font-size: 24px; }
p { color: #435a73; font-size: 14px; line-height: 1.5; }
button {
  margin-top: 14px;
  padding: 10px 20px;
  border: none;
  border-radius: 10px;
  background: #dd8c96;
  color: #243b55;
  font-weight: 700;
  cursor: pointer;
}
button:hover { background: #c46b78; color: #fff; }`;

const DEFAULT_JS = `let count = 0;
const btn = document.getElementById('counterBtn');
btn?.addEventListener('click', () => {
  count += 1;
  btn.textContent = \`Clicked \${count} time\${count === 1 ? '' : 's'}\`;
});`;

const WebPreviewModal = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState('html');
  const [html, setHtml] = useState(DEFAULT_HTML);
  const [css, setCss] = useState(DEFAULT_CSS);
  const [js, setJs] = useState(DEFAULT_JS);
  const [viewport, setViewport] = useState('desktop');

  const srcDoc = useMemo(
    () => `<!doctype html><html><head><meta charset="utf-8" /><style>${css}</style></head><body>${html}<script>${js}<\/script></body></html>`,
    [html, css, js]
  );

  const handleReset = () => {
    setHtml(DEFAULT_HTML);
    setCss(DEFAULT_CSS);
    setJs(DEFAULT_JS);
    toast.success('Reset Web Studio starter!');
  };

  const handleCopyBundle = () => {
    navigator.clipboard.writeText(srcDoc);
    toast.success('Copied complete HTML bundle!');
  };

  const currentValue = activeTab === 'html' ? html : activeTab === 'css' ? css : js;
  const handleChange = (val) => {
    if (activeTab === 'html') setHtml(val);
    else if (activeTab === 'css') setCss(val);
    else setJs(val);
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 145,
        background: 'rgba(15, 23, 42, 0.72)',
        backdropFilter: 'blur(8px)',
        display: 'grid',
        placeItems: 'center',
        padding: 18,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Live frontend browser preview"
        style={{
          width: '100%',
          maxWidth: 1120,
          height: '84vh',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 16,
          overflow: 'hidden',
          background: '#162436',
          border: '1px solid rgba(221, 140, 150, 0.42)',
          boxShadow: '0 28px 80px rgba(0,0,0,0.55)',
          color: '#fdf6f7',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 16px',
            background: '#1d2f46',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 14 }}>
            <Globe size={16} color="#dd8c96" /> Live Frontend Preview (HTML / CSS / JS)
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`btn btn-sm ${viewport === 'desktop' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '4px 9px' }}
              title="Desktop preview"
            >
              <Monitor size={13} />
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`btn btn-sm ${viewport === 'mobile' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '4px 9px' }}
              title="Mobile preview"
            >
              <Smartphone size={13} />
            </button>
            <button type="button" onClick={handleCopyBundle} className="btn btn-secondary btn-sm" style={{ padding: '4px 9px' }} title="Copy combined HTML">
              <Copy size={13} /> Copy
            </button>
            <button type="button" onClick={handleReset} className="btn btn-secondary btn-sm" style={{ padding: '4px 9px' }} title="Reset starter">
              <RotateCcw size={13} />
            </button>
            <button type="button" onClick={onClose} className="btn btn-ghost btn-icon btn-sm" aria-label="Close preview">
              <X size={16} />
            </button>
          </div>
        </div>

        <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
          {/* Code tabs */}
          <div style={{ display: 'flex', flexDirection: 'column', borderRight: '1px solid rgba(221,140,150,0.22)', minHeight: 0 }}>
            <div style={{ display: 'flex', gap: 4, padding: '8px 10px', background: '#1a2b3f', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              {[
                { key: 'html', label: 'index.html' },
                { key: 'css', label: 'styles.css' },
                { key: 'js', label: 'script.js' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`panel-tab ${activeTab === tab.key ? 'active' : ''}`}
                  style={{ fontSize: 12, padding: '5px 10px' }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <textarea
              value={currentValue}
              onChange={(e) => handleChange(e.target.value)}
              spellCheck={false}
              style={{
                flex: 1,
                width: '100%',
                border: 'none',
                outline: 'none',
                resize: 'none',
                padding: 14,
                background: '#0d1520',
                color: '#e2e8f0',
                fontFamily: 'var(--font-mono)',
                fontSize: 13,
                lineHeight: 1.55,
              }}
            />
          </div>

          {/* Live browser frame */}
          <div
            style={{
              background: '#e2e8f0',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'stretch',
              padding: viewport === 'mobile' ? 16 : 0,
              minHeight: 0,
            }}
          >
            <iframe
              title="Live HTML/CSS/JS Preview"
              sandbox="allow-scripts"
              srcDoc={srcDoc}
              style={{
                width: viewport === 'mobile' ? 375 : '100%',
                height: '100%',
                border: viewport === 'mobile' ? '8px solid #1e293b' : 'none',
                borderRadius: viewport === 'mobile' ? 22 : 0,
                background: '#ffffff',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default WebPreviewModal;
