import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Lightbulb,
  AlertTriangle,
  HelpCircle,
  Wand2,
  ShieldCheck,
  Gauge,
  Copy,
} from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../layouts/AppLayout';
import api from '../services/api';
import { LANGUAGE_LIST } from '../utils/languages';

const MODES = [
  { key: 'generate_question', label: 'Generate Question', icon: Wand2 },
  { key: 'hint', label: 'Coding Hint', icon: Lightbulb },
  { key: 'explain_error', label: 'Explain Error', icon: AlertTriangle },
  { key: 'follow_up', label: 'Follow-Up Questions', icon: HelpCircle },
  { key: 'ask', label: 'Ask Assistant', icon: Sparkles },
];

const AIAssistantPage = () => {
  const [status, setStatus] = useState({ configured: false, provider: null, model: null });
  const [mode, setMode] = useState('generate_question');
  const [language, setLanguage] = useState('python');
  const [prompt, setPrompt] = useState('Generate a medium sliding-window interview question with examples.');
  const [code, setCode] = useState('');
  const [errorOutput, setErrorOutput] = useState('');

  const [aiResult, setAiResult] = useState('');
  const [aiNotice, setAiNotice] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [similarity, setSimilarity] = useState(null);
  const [busy, setBusy] = useState('');

  useEffect(() => {
    api
      .get('/ai/status')
      .then(({ data }) => setStatus(data))
      .catch(() => {});
  }, []);

  const runAssist = async (e) => {
    e.preventDefault();
    setBusy('assist');
    setAiNotice('');
    setAiResult('');
    try {
      const { data } = await api.post('/ai/assist', { mode, prompt, code, language, errorOutput });
      setAiResult(data.text || '');
      toast.success(`Response from ${data.provider || 'AI'}`);
    } catch (err) {
      setAiNotice(err.response?.data?.message || 'AI request failed.');
    } finally {
      setBusy('');
    }
  };

  const runAnalyze = async () => {
    if (!code.trim()) {
      toast.error('Paste some code first to analyze quality & complexity.');
      return;
    }
    setBusy('analyze');
    try {
      const { data } = await api.post('/ai/analyze', { code, language, includeAI: status.configured });
      setAnalysis(data.staticReport);
      if (data.aiCritique) setAiResult(data.aiCritique);
      if (data.aiNotice) setAiNotice(data.aiNotice);
      toast.success('Code quality report generated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed.');
    } finally {
      setBusy('');
    }
  };

  const runSimilarity = async () => {
    if (!code.trim()) {
      toast.error('Paste some code first to compare similarity.');
      return;
    }
    setBusy('sim');
    try {
      const { data } = await api.post('/ai/similarity', { code });
      setSimilarity(data);
      toast.success(`Compared against ${data.comparedCount} room(s)`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Similarity check failed.');
    } finally {
      setBusy('');
    }
  };

  return (
    <AppLayout>
      <main className="cm-page">
        <div className="cm-page-header animate-fade-up">
          <div>
            <span className="badge badge-cyan" style={{ marginBottom: 10 }}>
              <Sparkles size={12} /> SyncRound AI &amp; Static Analysis
            </span>
            <h1 className="cm-page-title">AI Interview Assistant</h1>
            <p className="cm-page-subtitle">
              Modular AI helper (Gemini / OpenAI via backend env key) plus instant offline static code analysis &amp; similarity checking.
            </p>
          </div>
          <span className={`badge ${status.configured ? 'badge-success' : 'badge-warning'}`}>
            {status.configured
              ? `${status.provider?.toUpperCase()} Connected (${status.model})`
              : 'Static Analysis Ready · AI Key Optional'}
          </span>
        </div>

        <div className="cm-two-col animate-fade-up animate-delay-1">
          <form className="card cm-panel" onSubmit={runAssist}>
            <div className="chip-row">
              {MODES.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  className={`select-chip ${mode === key ? 'active' : ''}`}
                  onClick={() => setMode(key)}
                >
                  <Icon size={13} /> {label}
                </button>
              ))}
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="ai-prompt">
                Prompt / Question
              </label>
              <textarea
                id="ai-prompt"
                className="notes-textarea"
                style={{ minHeight: 82, fontFamily: 'var(--font-sans)' }}
                placeholder="Ask a technical question, topic, or hint request..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <div className="input-group" style={{ width: 170 }}>
                <label className="input-label" htmlFor="ai-lang">
                  Language
                </label>
                <select
                  id="ai-lang"
                  className="input"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                >
                  {LANGUAGE_LIST.map((l) => (
                    <option key={l.key} value={l.key}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="ai-code">
                Code Snippet (optional for AI, required for Analyzer &amp; Similarity)
              </label>
              <textarea
                id="ai-code"
                className="notes-textarea"
                style={{ minHeight: 150 }}
                placeholder="Paste candidate code here..."
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>

            {mode === 'explain_error' && (
              <div className="input-group">
                <label className="input-label" htmlFor="ai-err">
                  Compiler / Runtime Error Output
                </label>
                <textarea
                  id="ai-err"
                  className="notes-textarea"
                  style={{ minHeight: 72 }}
                  placeholder="Paste stderr or compilation error..."
                  value={errorOutput}
                  onChange={(e) => setErrorOutput(e.target.value)}
                />
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="submit" className="btn btn-primary" disabled={!!busy}>
                {busy === 'assist' ? <span className="spinner" /> : <Sparkles size={15} />}
                Ask AI Assistant
              </button>
              <button type="button" className="btn btn-secondary" onClick={runAnalyze} disabled={!!busy}>
                {busy === 'analyze' ? <span className="spinner" /> : <Gauge size={15} />}
                Analyze Quality
              </button>
              <button type="button" className="btn btn-secondary" onClick={runSimilarity} disabled={!!busy}>
                {busy === 'sim' ? <span className="spinner" /> : <ShieldCheck size={15} />}
                Check Similarity
              </button>
            </div>
          </form>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {aiNotice && (
              <div className="card cm-panel" style={{ borderColor: 'rgba(251, 191, 36, 0.35)' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#fcd34d' }}>AI Setup Notice</div>
                <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  {aiNotice}
                </p>
              </div>
            )}

            {aiResult && (
              <div className="card cm-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700 }}>AI Response</h3>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      navigator.clipboard.writeText(aiResult);
                      toast.success('Copied!');
                    }}
                  >
                    <Copy size={13} /> Copy
                  </button>
                </div>
                <pre className="cm-notes-preview" style={{ maxHeight: 300 }}>
                  {aiResult}
                </pre>
              </div>
            )}

            {analysis && (
              <div className="card cm-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700 }}>Static Code Quality Report</h3>
                  <span className="badge badge-success">{analysis.score}/100</span>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div><strong>Est. Time:</strong> {analysis.complexity.estimatedTime}</div>
                  <div><strong>Est. Space:</strong> {analysis.complexity.estimatedSpace}</div>
                  <div><strong>Lines:</strong> {analysis.metrics.nonEmptyLines} code · {analysis.metrics.commentLines} comments · {analysis.metrics.functions} fn(s)</div>
                </div>
                {analysis.strengths.length > 0 && (
                  <div style={{ fontSize: 12.5, color: '#6ee7b7' }}>
                    {analysis.strengths.map((s) => (
                      <div key={s}>✓ {s}</div>
                    ))}
                  </div>
                )}
                {analysis.suggestions.length > 0 && (
                  <div style={{ fontSize: 12.5, color: '#fcd34d' }}>
                    {analysis.suggestions.map((s) => (
                      <div key={s}>• {s}</div>
                    ))}
                  </div>
                )}
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{analysis.disclaimer}</div>
              </div>
            )}

            {similarity && (
              <div className="card cm-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700 }}>Code Similarity Check</h3>
                  <span
                    className={`badge ${
                      similarity.riskLevel === 'High'
                        ? 'badge-danger'
                        : similarity.riskLevel === 'Moderate'
                        ? 'badge-warning'
                        : 'badge-success'
                    }`}
                  >
                    {similarity.maxSimilarity}% · {similarity.riskLevel}
                  </span>
                </div>
                {similarity.matches.length === 0 ? (
                  <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>No other saved rooms to compare against.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {similarity.matches.map((m) => (
                      <div
                        key={m.roomId}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: 12.5,
                          padding: '7px 10px',
                          borderRadius: 8,
                          background: '#f4f4f5',
                        }}
                      >
                        <span>
                          {m.title} <span style={{ color: 'var(--text-muted)' }}>(#{m.roomId})</span>
                        </span>
                        <strong style={{ fontFamily: 'var(--font-mono)' }}>{m.similarity}%</strong>
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{similarity.disclaimer}</div>
              </div>
            )}

            {!aiResult && !analysis && !similarity && !aiNotice && (
              <div className="card empty-state">
                <Sparkles size={30} color="#22d3ee" style={{ margin: '0 auto' }} />
                <h3>Ready to analyze</h3>
                <p style={{ fontSize: 13 }}>
                  Paste code to run instant offline <strong>Quality &amp; Complexity</strong> analysis or <strong>Similarity Detection</strong>, or configure a Gemini/OpenAI key in <code>backend/.env</code> for full AI coaching.
                </p>
              </div>
            )}
          </aside>
        </div>
      </main>
    </AppLayout>
  );
};

export default AIAssistantPage;
