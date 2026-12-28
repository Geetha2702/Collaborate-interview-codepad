import React from 'react';
import { Terminal, Keyboard, Trash2, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';

const OutputPanel = ({
  activeTab,
  setActiveTab,
  output,
  stdin,
  onStdinChange,
  running,
  onClearOutput,
}) => {
  const hasError = output?.stderr || output?.compileOutput || output?.errorMessage;
  const isAccepted = output?.statusId === 3 && !hasError;

  return (
    <section className="output-pane">
      <div className="output-tabs">
        <div className="tab-group">
          <button
            className={`panel-tab ${activeTab === 'output' ? 'active' : ''}`}
            onClick={() => setActiveTab('output')}
          >
            <Terminal size={13} /> Output
          </button>
          <button
            className={`panel-tab ${activeTab === 'stdin' ? 'active' : ''}`}
            onClick={() => setActiveTab('stdin')}
          >
            <Keyboard size={13} /> Custom Input (stdin)
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {activeTab === 'output' && output?.status && !running && (
            <>
              <span
                className={`badge ${
                  hasError ? 'badge-danger' : isAccepted ? 'badge-success' : 'badge-warning'
                }`}
                style={{ fontSize: 10.5 }}
              >
                {hasError ? <AlertTriangle size={11} /> : <CheckCircle2 size={11} />}
                {output.status}
              </span>

              {output.time && (
                <span
                  style={{
                    fontSize: 11.5,
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font-mono)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <Clock size={11} /> {output.time}s
                </span>
              )}

              {output.memory && (
                <span
                  style={{
                    fontSize: 11.5,
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  {(output.memory / 1024).toFixed(1)} MB
                </span>
              )}

              <button
                className="btn btn-ghost btn-icon btn-sm"
                onClick={onClearOutput}
                title="Clear output"
                style={{ width: 24, height: 24 }}
              >
                <Trash2 size={12} />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="output-body">
        {activeTab === 'stdin' ? (
          <textarea
            className="stdin-textarea"
            placeholder="Enter standard input (stdin) passed to your program when you click Run..."
            value={stdin}
            onChange={(e) => onStdinChange(e.target.value)}
          />
        ) : running ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#67e8f9' }}>
            <span className="spinner" /> Executing code on Judge0 sandbox...
          </div>
        ) : !output ? (
          <pre className="output-pre muted">
            Click &quot;Run&quot; (or press Ctrl + Enter) to execute your code and view output here.
          </pre>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {output.errorMessage && (
              <pre className="output-pre error">{output.errorMessage}</pre>
            )}
            {output.compileOutput && (
              <div>
                <div style={{ fontSize: 11, color: '#f87171', marginBottom: 4, fontWeight: 600 }}>
                  Compilation Output:
                </div>
                <pre className="output-pre error">{output.compileOutput}</pre>
              </div>
            )}
            {output.stderr && (
              <div>
                <div style={{ fontSize: 11, color: '#f87171', marginBottom: 4, fontWeight: 600 }}>
                  Standard Error:
                </div>
                <pre className="output-pre error">{output.stderr}</pre>
              </div>
            )}
            {output.stdout && (
              <pre className="output-pre stdout">{output.stdout}</pre>
            )}
            {!output.stdout && !output.stderr && !output.compileOutput && !output.errorMessage && (
              <pre className="output-pre muted">Program finished with no output.</pre>
            )}
            {output.runBy && (
              <div
                style={{
                  marginTop: 6,
                  fontSize: 11,
                  color: 'var(--text-muted)',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                Last run by {output.runBy}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default OutputPanel;
