import React, { useState } from 'react';
import {
  Terminal,
  Keyboard,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Clock,
  FlaskConical,
  Play,
  PlusCircle,
  XCircle,
  ChevronRight,
} from 'lucide-react';

const OutputPanel = ({
  activeTab,
  setActiveTab,
  output,
  stdin,
  onStdinChange,
  running,
  onClearOutput,
  testCases = [],
  onAddTestCase,
  onRemoveTestCase,
  onRunAllTests,
  runningTests = false,
  codeExecutionEnabled = true,
  shellContext = {},
  onTriggerRun,
}) => {
  const [newLabel, setNewLabel] = useState('');
  const [newInput, setNewInput] = useState('');
  const [newExpected, setNewExpected] = useState('');
  const [shellInput, setShellInput] = useState('');
  const [shellCmdHistory, setShellCmdHistory] = useState([]);
  const [shellHistIdx, setShellHistIdx] = useState(-1);
  const [shellLines, setShellLines] = useState([
    'SyncRound Workspace Shell — type "help" for built-in commands (run, ls, lang, whoami, clear).',
  ]);

  const handleShellSubmit = (e) => {
    e.preventDefault();
    const raw = shellInput.trim();
    if (!raw) return;
    const [cmd, ...args] = raw.split(/\s+/);
    const argStr = args.join(' ');
    const promptLine = `syncround@room:~$ ${raw}`;
    let reply = '';

    switch (cmd.toLowerCase()) {
      case 'help':
        reply =
          'Commands: help | ls | lang | run | status | whoami | pwd | echo <text> | date | clear';
        break;
      case 'ls':
        reply = (shellContext.files || [`solution.${shellContext.ext || 'js'}`, 'problem_notes.md']).join('   ');
        break;
      case 'lang':
        reply = `Active language: ${shellContext.languageName || 'JavaScript'}`;
        break;
      case 'whoami':
        reply = `${shellContext.userName || 'Developer'} (${shellContext.roomId ? `room #${shellContext.roomId}` : 'workspace'})`;
        break;
      case 'pwd':
        reply = `/workspace/room-${shellContext.roomId || 'local'}`;
        break;
      case 'date':
        reply = new Date().toString();
        break;
      case 'echo':
        reply = argStr;
        break;
      case 'status':
        reply = `Connected: ${shellContext.connected ? 'yes (live)' : 'reconnecting'} | Runner: ${codeExecutionEnabled ? 'enabled' : 'disabled'}`;
        break;
      case 'run':
        if (onTriggerRun && codeExecutionEnabled) {
          onTriggerRun();
          reply = 'Executing current code in sandbox... (see Output tab)';
        } else {
          reply = 'Code execution is disabled in Pad Settings.';
        }
        break;
      case 'clear':
        setShellLines([]);
        setShellInput('');
        setShellCmdHistory((h) => [raw, ...h.slice(0, 19)]);
        setShellHistIdx(-1);
        return;
      default:
        reply = `Command not found: ${cmd}. Type "help" to see available workspace commands.`;
    }

    setShellLines((prev) => [...prev, promptLine, reply]);
    setShellCmdHistory((h) => [raw, ...h.slice(0, 19)]);
    setShellHistIdx(-1);
    setShellInput('');
  };
  const hasError = output?.stderr || output?.compileOutput || output?.errorMessage;
  const isAccepted = output?.statusId === 3 && !hasError;

  const passedCount = testCases.filter((tc) => tc.status === 'pass').length;
  const ranCount = testCases.filter((tc) => tc.status).length;
  const scorePct = ranCount ? Math.round((passedCount / testCases.length) * 100) : null;

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newExpected.trim() || !onAddTestCase) return;
    onAddTestCase({
      id: `tc-${Date.now()}`,
      label: newLabel.trim() || `Case ${testCases.length + 1}`,
      stdin: newInput,
      expected: newExpected.trim(),
      status: null,
      actual: '',
      time: '',
    });
    setNewLabel('');
    setNewInput('');
    setNewExpected('');
  };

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
          <button
            className={`panel-tab ${activeTab === 'tests' ? 'active' : ''}`}
            onClick={() => setActiveTab('tests')}
          >
            <FlaskConical size={13} /> Test Cases ({testCases.length})
          </button>
          <button
            className={`panel-tab ${activeTab === 'shell' ? 'active' : ''}`}
            onClick={() => setActiveTab('shell')}
          >
            <ChevronRight size={13} /> Shell
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {activeTab === 'tests' && onRunAllTests && (
            <>
              {scorePct !== null && (
                <span
                  className={`badge ${scorePct === 100 ? 'badge-success' : 'badge-warning'}`}
                  style={{ fontSize: 10.5 }}
                >
                  {passedCount}/{testCases.length} Passed ({scorePct}%)
                </span>
              )}
              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ padding: '4px 10px', fontSize: 11 }}
                disabled={runningTests || !codeExecutionEnabled || testCases.length === 0}
                onClick={onRunAllTests}
              >
                <Play size={11} fill="currentColor" />
                {runningTests ? 'Running...' : 'Run All Tests'}
              </button>
            </>
          )}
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
        {activeTab === 'shell' ? (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 6, fontFamily: 'var(--font-mono)', fontSize: 12 }}>
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
              {shellLines.map((line, i) => (
                <div
                  key={i}
                  style={{
                    color: line.startsWith('syncround@room') ? '#dd8c96' : '#e2e8f0',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {line}
                </div>
              ))}
            </div>
            <form onSubmit={handleShellSubmit} style={{ display: 'flex', alignItems: 'center', gap: 6, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 6 }}>
              <span style={{ color: '#34d399', whiteSpace: 'nowrap', fontSize: 11.5 }}>syncround@room:~$</span>
              <input
                type="text"
                value={shellInput}
                onChange={(e) => setShellInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowUp' && shellCmdHistory.length) {
                    const next = Math.min(shellHistIdx + 1, shellCmdHistory.length - 1);
                    setShellHistIdx(next);
                    setShellInput(shellCmdHistory[next]);
                  } else if (e.key === 'ArrowDown') {
                    const next = shellHistIdx - 1;
                    setShellHistIdx(next);
                    setShellInput(next >= 0 ? shellCmdHistory[next] : '');
                  }
                }}
                placeholder='type "help" or "run"...'
                style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: '#fdf6f7', fontFamily: 'var(--font-mono)', fontSize: 12 }}
              />
            </form>
          </div>
        ) : activeTab === 'tests' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {testCases.map((tc) => (
              <div
                key={tc.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  padding: '8px 11px',
                  borderRadius: 9,
                  background: 'rgba(255,255,255,0.04)',
                  border: `1px solid ${
                    tc.status === 'pass'
                      ? 'rgba(52,211,153,0.4)'
                      : tc.status === 'fail'
                      ? 'rgba(248,113,113,0.4)'
                      : 'rgba(255,255,255,0.09)'
                  }`,
                  fontSize: 11.5,
                  fontFamily: 'var(--font-mono)',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#fdf6f7', fontFamily: 'var(--font-sans)', fontWeight: 700 }}>
                    {tc.status === 'pass' && <CheckCircle2 size={13} color="#34d399" />}
                    {tc.status === 'fail' && <XCircle size={13} color="#f87171" />}
                    {tc.label}
                    {tc.time && <span style={{ fontWeight: 500, fontSize: 10.5, color: '#94a3b8' }}>{tc.time}s</span>}
                  </span>
                  <span style={{ color: '#cbd5e1', fontSize: 11 }}>
                    {tc.stdin ? `stdin: ${tc.stdin.replace(/\n/g, ' ')} · ` : ''}
                    expected: <span style={{ color: '#34d399' }}>{tc.expected}</span>
                    {tc.status && (
                      <>
                        {' · '}actual: <span style={{ color: tc.status === 'pass' ? '#34d399' : '#fca5a5' }}>{tc.actual || '(empty)'}</span>
                      </>
                    )}
                  </span>
                </div>
                {onRemoveTestCase && (
                  <button
                    type="button"
                    onClick={() => onRemoveTestCase(tc.id)}
                    style={{ background: 'transparent', border: 'none', color: '#e8cdd1', cursor: 'pointer', padding: 3 }}
                    title="Delete test case"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            ))}

            {onAddTestCase && (
              <form onSubmit={handleAdd} style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                <input
                  type="text"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="Name (optional)"
                  className="input"
                  style={{ width: 110, padding: '5px 8px', fontSize: 11.5 }}
                />
                <input
                  type="text"
                  value={newInput}
                  onChange={(e) => setNewInput(e.target.value)}
                  placeholder="stdin (optional)"
                  className="input"
                  style={{ flex: 1, minWidth: 110, padding: '5px 8px', fontSize: 11.5 }}
                />
                <input
                  type="text"
                  value={newExpected}
                  onChange={(e) => setNewExpected(e.target.value)}
                  placeholder="Expected stdout"
                  className="input"
                  style={{ flex: 1, minWidth: 120, padding: '5px 8px', fontSize: 11.5 }}
                />
                <button type="submit" className="btn btn-secondary btn-sm" style={{ padding: '5px 10px', fontSize: 11.5 }}>
                  <PlusCircle size={12} /> Add
                </button>
              </form>
            )}
          </div>
        ) : activeTab === 'stdin' ? (
          <textarea
            className="stdin-textarea"
            placeholder="Enter standard input (stdin) passed to your program when you click Run..."
            value={stdin}
            onChange={(e) => onStdinChange(e.target.value)}
          />
        ) : running ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#dd8c96' }}>
            <span className="spinner" /> Executing code in sandbox...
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
                {output.runner ? ` · via ${output.runner}` : ''}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default OutputPanel;
