import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Play,
  RotateCcw,
  Copy,
  Download,
  Sun,
  Moon,
  Minus,
  Plus,
  CheckCircle2,
  XCircle,
  Clock,
  Pause,
  PlusCircle,
  Trash2,
  BookOpen,
  Sparkles,
  FileText,
  FlaskConical,
  Terminal,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import CodeEditor from '../components/CodeEditor';
import CodePulseBar from '../components/CodePulseBar';
import { LANGUAGES, LANGUAGE_LIST } from '../utils/languages';

const QUICK_PROBLEMS = [
  {
    id: 'two-sum',
    title: 'Two Sum',
    difficulty: 'Easy',
    notes:
      '## Two Sum\nGiven an array `nums` and integer `target`, return indices of the two numbers that add up to `target`.\n\n**Example:**\n- Input: `nums = [2, 7, 11, 15], target = 9`\n- Expected stdout: `[0,1]`',
    js: `function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}\n\nconsole.log(JSON.stringify(twoSum([2, 7, 11, 15], 9)));`,
    expected: '[0,1]',
  },
  {
    id: 'palindrome',
    title: 'Valid Palindrome',
    difficulty: 'Easy',
    notes:
      '## Valid Palindrome\nReturn `true` if a string reads the same forward and backward (ignoring case & non-alphanumerics).\n\n**Example:**\n- Input: `"A man, a plan, a canal: Panama"`\n- Expected stdout: `true`',
    js: `function isPalindrome(s) {\n  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, '');\n  return clean === clean.split('').reverse().join('');\n}\n\nconsole.log(isPalindrome('A man, a plan, a canal: Panama'));`,
    expected: 'true',
  },
  {
    id: 'parens',
    title: 'Valid Parentheses',
    difficulty: 'Medium',
    notes:
      '## Valid Parentheses\nCheck if `()`, `{}`, and `[]` brackets are closed in the right order using a stack.\n\n**Example:**\n- Input: `"{[()]}"`\n- Expected stdout: `true`',
    js: `function isValid(s) {\n  const stack = [];\n  const map = { ')': '(', '}': '{', ']': '[' };\n  for (const ch of s) {\n    if (ch in map) {\n      if (stack.pop() !== map[ch]) return false;\n    } else {\n      stack.push(ch);\n    }\n  }\n  return stack.length === 0;\n}\n\nconsole.log(isValid('{[()]}'));`,
    expected: 'true',
  },
  {
    id: 'fizzbuzz',
    title: 'FizzBuzz (1..15)',
    difficulty: 'Easy',
    notes:
      '## FizzBuzz\nPrint numbers 1 to 15 separated by commas; use `Fizz` for multiples of 3, `Buzz` for 5, and `FizzBuzz` for both.\n\n**Expected stdout:**\n`1,2,Fizz,4,Buzz,Fizz,7,8,Fizz,Buzz,11,Fizz,13,14,FizzBuzz`',
    js: `const out = [];\nfor (let i = 1; i <= 15; i++) {\n  if (i % 15 === 0) out.push('FizzBuzz');\n  else if (i % 3 === 0) out.push('Fizz');\n  else if (i % 5 === 0) out.push('Buzz');\n  else out.push(String(i));\n}\nconsole.log(out.join(','));`,
    expected: '1,2,Fizz,4,Buzz,Fizz,7,8,Fizz,Buzz,11,Fizz,13,14,FizzBuzz',
  },
];

// Sandboxed client-side JS execution via hidden iframe (no access to app storage or DOM)
const runJavaScriptInSandbox = (source) =>
  new Promise((resolve) => {
    const start = performance.now();
    const iframe = document.createElement('iframe');
    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.style.display = 'none';

    let settled = false;
    const finish = (payload) => {
      if (settled) return;
      settled = true;
      window.removeEventListener('message', onMsg);
      clearTimeout(timer);
      iframe.remove();
      resolve({
        ...payload,
        timeMs: Math.max(1, Math.round(performance.now() - start)),
      });
    };

    const onMsg = (e) => {
      if (e.source !== iframe.contentWindow) return;
      if (e.data && e.data.__syncround_sandbox) {
        finish(e.data);
      }
    };

    window.addEventListener('message', onMsg);
    const timer = setTimeout(() => {
      finish({ ok: false, logs: [], error: 'Execution timed out (3s limit). Check for infinite loops.' });
    }, 3000);

    const safeCode = JSON.stringify(source);
    iframe.srcdoc = `<!doctype html><html><body><script>
      const logs = [];
      const fmt = (a) => {
        if (typeof a === 'string') return a;
        try { return JSON.stringify(a); } catch { return String(a); }
      };
      console.log = (...args) => logs.push(args.map(fmt).join(' '));
      console.warn = (...args) => logs.push('[warn] ' + args.map(fmt).join(' '));
      console.error = (...args) => logs.push('[error] ' + args.map(fmt).join(' '));
      try {
        const fn = new Function(${safeCode});
        fn();
        parent.postMessage({ __syncround_sandbox: true, ok: true, logs, error: '' }, '*');
      } catch (err) {
        parent.postMessage({ __syncround_sandbox: true, ok: false, logs, error: String(err && err.stack ? err.message : err) }, '*');
      }
    <\/script></body></html>`;

    document.body.appendChild(iframe);
  });

const formatMMSS = (secs) => {
  const m = String(Math.floor(secs / 60)).padStart(2, '0');
  const s = String(secs % 60).padStart(2, '0');
  return `${m}:${s}`;
};

const PlaygroundPage = () => {
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState(QUICK_PROBLEMS[0].js);
  const [notes, setNotes] = useState(() => localStorage.getItem('sr_pg_notes') || QUICK_PROBLEMS[0].notes);
  const [fontSize, setFontSize] = useState(14);
  const [editorTheme, setEditorTheme] = useState('codepad-dark');
  const [rightTab, setRightTab] = useState('tests');
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState(null);

  // Local test cases
  const [tests, setTests] = useState([
    { id: 't1', label: 'Sample Case 1', expected: QUICK_PROBLEMS[0].expected, status: null, actual: '' },
  ]);
  const [newExpected, setNewExpected] = useState('');

  // Standalone practice timer
  const [timerSec, setTimerSec] = useState(1800);
  const [timerOn, setTimerOn] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('sr_pg_notes', notes);
  }, [notes]);

  useEffect(() => {
    if (!timerOn) return;
    timerRef.current = setInterval(() => {
      setTimerSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [timerOn]);

  const handleLoadProblem = (prob) => {
    setLanguage('javascript');
    setCode(prob.js);
    setNotes(prob.notes);
    setOutput(null);
    setTests([
      { id: `${prob.id}-1`, label: `${prob.title} Sample`, expected: prob.expected, status: null, actual: '' },
    ]);
    toast.success(`Loaded "${prob.title}"`);
  };

  const handleLanguageChange = (nextLang) => {
    setLanguage(nextLang);
    setCode(LANGUAGES[nextLang]?.starterCode || '');
    setOutput(null);
  };

  const handleRun = async () => {
    if (language !== 'javascript') {
      setOutput({
        ok: false,
        stdout: '',
        error: `In-browser playground executes JavaScript instantly. Open a live Interview Room (with backend Judge0) to run ${LANGUAGES[language]?.name || language}!`,
        timeMs: 0,
      });
      toast('Switch to JavaScript for instant in-browser runs!', { icon: 'ℹ️' });
      return;
    }

    setRunning(true);
    const res = await runJavaScriptInSandbox(code);
    const stdout = (res.logs || []).join('\n').trim();
    setOutput({ ok: res.ok, stdout, error: res.error, timeMs: res.timeMs });

    setTests((prev) =>
      prev.map((tc) => ({
        ...tc,
        actual: stdout,
        status: res.ok && stdout === tc.expected.trim() ? 'pass' : 'fail',
      }))
    );
    setRunning(false);
  };

  const addTest = (e) => {
    e.preventDefault();
    if (!newExpected.trim()) return;
    setTests((prev) => [
      ...prev,
      { id: `t-${Date.now()}`, label: `Case ${prev.length + 1}`, expected: newExpected.trim(), status: null, actual: '' },
    ]);
    setNewExpected('');
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    toast.success('Code copied!');
  };

  const handleDownload = () => {
    const ext = LANGUAGES[language]?.extension || 'js';
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `syncround-playground.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const passed = tests.filter((t) => t.status === 'pass').length;
  const scorePct = tests.length && tests.some((t) => t.status) ? Math.round((passed / tests.length) * 100) : null;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#162436' }}>
      <Navbar />

      {/* Top Practice Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
          padding: '10px 18px',
          background: '#1d2f46',
          borderBottom: '1px solid rgba(221, 140, 150, 0.25)',
          color: '#fdf6f7',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 10px',
              borderRadius: 999,
              background: 'rgba(221, 140, 150, 0.2)',
              color: '#dd8c96',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <Sparkles size={13} /> Instant Playground (No Login)
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
            {QUICK_PROBLEMS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleLoadProblem(p)}
                className="btn btn-sm"
                style={{
                  padding: '4px 10px',
                  fontSize: 11.5,
                  background: 'rgba(255,255,255,0.06)',
                  borderColor: 'rgba(255,255,255,0.14)',
                  color: '#fdf6f7',
                }}
              >
                <BookOpen size={12} color="#dd8c96" /> {p.title}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              padding: '4px 10px',
              borderRadius: 999,
              background: 'rgba(0,0,0,0.28)',
              border: '1px solid rgba(221,140,150,0.3)',
              fontFamily: 'var(--font-mono)',
              fontSize: 12.5,
            }}
          >
            <Clock size={13} color="#dd8c96" />
            <span>{formatMMSS(timerSec)}</span>
            <button
              type="button"
              onClick={() => setTimerOn((v) => !v)}
              style={{ background: 'transparent', border: 'none', color: '#fdf6f7', cursor: 'pointer', display: 'grid', placeItems: 'center' }}
              title={timerOn ? 'Pause timer' : 'Start timer'}
            >
              {timerOn ? <Pause size={13} /> : <Play size={13} />}
            </button>
            <button
              type="button"
              onClick={() => {
                setTimerOn(false);
                setTimerSec(1800);
              }}
              style={{ background: 'transparent', border: 'none', color: '#e8cdd1', cursor: 'pointer', display: 'grid', placeItems: 'center' }}
              title="Reset 30m timer"
            >
              <RotateCcw size={12} />
            </button>
          </div>

          <Link to="/register" className="btn btn-primary btn-sm">
            Go Collaborative →
          </Link>
        </div>
      </div>

      {/* Main Workspace */}
      <div
        className="room-body"
        style={{ flex: 1, minHeight: 560, display: 'grid', gridTemplateColumns: '1fr 370px' }}
      >
        <div className="editor-pane" style={{ minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <div className="editor-toolbar">
            <div className="lang-tabs">
              {LANGUAGE_LIST.slice(0, 4).map((l) => (
                <button
                  key={l.key}
                  type="button"
                  className={`lang-tab ${language === l.key ? 'active' : ''}`}
                  onClick={() => handleLanguageChange(l.key)}
                >
                  <span className="lang-dot" style={{ backgroundColor: l.badgeColor }} />
                  {l.name}
                </button>
              ))}
              <select
                value={LANGUAGE_LIST.slice(4).some((l) => l.key === language) ? language : ''}
                onChange={(e) => e.target.value && handleLanguageChange(e.target.value)}
                className="lang-tab"
                style={{ background: 'transparent', color: '#e8cdd1' }}
                aria-label="More languages"
              >
                <option value="">More +</option>
                {LANGUAGE_LIST.slice(4).map((l) => (
                  <option key={l.key} value={l.key} style={{ color: '#0f172a' }}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="editor-actions">
              <div className="font-controls">
                <button
                  type="button"
                  className="btn btn-ghost btn-icon btn-sm"
                  style={{ width: 26, height: 26 }}
                  onClick={() => setEditorTheme((t) => (t === 'codepad-dark' ? 'vs' : 'codepad-dark'))}
                  title="Toggle editor dark/light theme"
                >
                  {editorTheme === 'codepad-dark' ? <Sun size={12} /> : <Moon size={12} />}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon btn-sm"
                  style={{ width: 24, height: 24 }}
                  onClick={() => setFontSize((s) => Math.max(11, s - 1))}
                  title="Decrease font size"
                >
                  <Minus size={12} />
                </button>
                <span style={{ fontSize: 11, minWidth: 20, textAlign: 'center' }}>{fontSize}</span>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon btn-sm"
                  style={{ width: 24, height: 24 }}
                  onClick={() => setFontSize((s) => Math.min(24, s + 1))}
                  title="Increase font size"
                >
                  <Plus size={12} />
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon btn-sm"
                  style={{ width: 26, height: 26 }}
                  onClick={handleCopy}
                  title="Copy code"
                >
                  <Copy size={12} />
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon btn-sm"
                  style={{ width: 26, height: 26 }}
                  onClick={handleDownload}
                  title="Download code"
                >
                  <Download size={12} />
                </button>
              </div>

              <button type="button" className="btn btn-primary btn-sm" onClick={handleRun} disabled={running}>
                <Play size={13} fill="currentColor" />
                {running ? 'Running...' : 'Run Code'}
              </button>
            </div>
          </div>

          <CodePulseBar code={code} />

          <div style={{ flex: 1, minHeight: 360 }}>
            <CodeEditor
              language={language}
              code={code}
              onChange={(val) => setCode(val)}
              onRunShortcut={handleRun}
              fontSize={fontSize}
              theme={editorTheme}
              remoteCursors={{}}
            />
          </div>

          {/* Output Console */}
          <div
            style={{
              height: 155,
              borderTop: '1px solid rgba(221,140,150,0.28)',
              background: '#121f2e',
              padding: '10px 14px',
              overflowY: 'auto',
              fontFamily: 'var(--font-mono)',
              fontSize: 12.5,
              color: '#fdf6f7',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, fontSize: 11, color: '#dd8c96', fontWeight: 700 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Terminal size={13} /> Console Output
              </span>
              {output && (
                <span style={{ color: output.ok ? '#34d399' : '#fca5a5' }}>
                  {output.ok ? `Executed in ${output.timeMs} ms` : 'Notice / Error'}
                </span>
              )}
            </div>
            {!output ? (
              <span style={{ color: '#94a3b8' }}>
                Click &ldquo;Run Code&rdquo; (or press Ctrl+Enter) to execute JavaScript live in your browser sandbox.
              </span>
            ) : (
              <pre style={{ whiteSpace: 'pre-wrap', margin: 0, color: output.ok ? '#e2e8f0' : '#fca5a5' }}>
                {output.error || output.stdout || '(no output printed)'}
              </pre>
            )}
          </div>
        </div>

        {/* Right Side Panel: Test Cases + Local Scratchpad Notes */}
        <aside className="side-pane" style={{ background: '#1a2b3f', borderLeft: '1px solid rgba(221,140,150,0.22)', display: 'flex', flexDirection: 'column' }}>
          <div className="side-pane-header" style={{ padding: '0 10px' }}>
            <div className="tab-group">
              <button
                type="button"
                className={`panel-tab ${rightTab === 'tests' ? 'active' : ''}`}
                onClick={() => setRightTab('tests')}
              >
                <FlaskConical size={13} /> Tests ({tests.length})
              </button>
              <button
                type="button"
                className={`panel-tab ${rightTab === 'notes' ? 'active' : ''}`}
                onClick={() => setRightTab('notes')}
              >
                <FileText size={13} /> Scratchpad
              </button>
            </div>
          </div>

          {rightTab === 'tests' ? (
            <div style={{ flex: 1, padding: 14, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {scorePct !== null && (
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: scorePct === 100 ? 'rgba(52,211,153,0.14)' : 'rgba(221,140,150,0.16)',
                    border: `1px solid ${scorePct === 100 ? 'rgba(52,211,153,0.4)' : 'rgba(221,140,150,0.4)'}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: '#fdf6f7',
                  }}
                >
                  <span>Test Score: {passed}/{tests.length} Passed</span>
                  <span>{scorePct}%</span>
                </div>
              )}

              {tests.map((tc) => (
                <div
                  key={tc.id}
                  style={{
                    padding: 11,
                    borderRadius: 10,
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    fontSize: 12,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <strong style={{ color: '#fdf6f7', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      {tc.status === 'pass' && <CheckCircle2 size={14} color="#34d399" />}
                      {tc.status === 'fail' && <XCircle size={14} color="#f87171" />}
                      {tc.label}
                    </strong>
                    <button
                      type="button"
                      onClick={() => setTests((prev) => prev.filter((x) => x.id !== tc.id))}
                      style={{ background: 'transparent', border: 'none', color: '#e8cdd1', cursor: 'pointer' }}
                      title="Remove test"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <div style={{ color: '#e8cdd1', fontFamily: 'var(--font-mono)', fontSize: 11 }}>
                    Expected: <span style={{ color: '#34d399' }}>{tc.expected}</span>
                  </div>
                  {tc.status && (
                    <div style={{ color: '#e8cdd1', fontFamily: 'var(--font-mono)', fontSize: 11, marginTop: 3 }}>
                      Actual: <span style={{ color: tc.status === 'pass' ? '#34d399' : '#fca5a5' }}>{tc.actual || '(empty)'}</span>
                    </div>
                  )}
                </div>
              ))}

              <form onSubmit={addTest} style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                <input
                  type="text"
                  value={newExpected}
                  onChange={(e) => setNewExpected(e.target.value)}
                  placeholder="Expected stdout..."
                  className="input"
                  style={{ flex: 1, padding: '7px 10px', fontSize: 12, background: '#142233', color: '#fdf6f7', borderColor: 'rgba(221,140,150,0.3)' }}
                />
                <button type="submit" className="btn btn-secondary btn-sm">
                  <PlusCircle size={13} /> Add
                </button>
              </form>
            </div>
          ) : (
            <div className="notes-body" style={{ flex: 1 }}>
              <textarea
                className="notes-textarea"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Write your approach, pseudocode, or notes here (auto-saved locally in your browser)..."
              />
              <div className="notes-hint">
                <span>Auto-saved in browser</span>
                <span>{notes.trim() ? notes.trim().split(/\s+/).length : 0} words</span>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default PlaygroundPage;
