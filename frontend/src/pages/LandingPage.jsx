import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Users,
  Timer,
  FileText,
  History,
  Link2,
  Terminal,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Mic,
  Command,
  ChevronDown,
  Code2,
  X,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const PREVIEW_SNIPPETS = [
  {
    key: 'python',
    label: 'Python',
    file: 'two_sum.py',
    color: '#38bdf8',
    runtime: '0.02s · 8.4 MB',
    output: '[0, 1]',
    render: () => (
      <>
        <span style={{ color: '#64748b', fontStyle: 'italic' }}># Live interview · Two Sum (O(n))</span>
        {'\n'}
        <span style={{ color: '#c084fc' }}>def</span>{' '}
        <span style={{ color: '#38bdf8' }}>two_sum</span>(nums, target):
        {'\n    '}seen = {'{}'}
        {'\n    '}
        <span style={{ color: '#c084fc' }}>for</span> i, num <span style={{ color: '#c084fc' }}>in</span>{' '}
        <span style={{ color: '#67e8f9' }}>enumerate</span>(nums):
        {'\n        '}need = target - num
        {'\n        '}
        <span style={{ color: '#c084fc' }}>if</span> need <span style={{ color: '#c084fc' }}>in</span> seen:
        <span className="cursor-caret" />
        <span className="remote-cursor-tag">Maya</span>
        {'\n            '}
        <span style={{ color: '#c084fc' }}>return</span> [seen[need], i]
        {'\n        '}seen[num] = i
        {'\n    '}
        <span style={{ color: '#c084fc' }}>return</span> []
        {'\n\n'}
        <span style={{ color: '#67e8f9' }}>print</span>(two_sum([
        <span style={{ color: '#fbbf24' }}>2</span>, <span style={{ color: '#fbbf24' }}>7</span>,{' '}
        <span style={{ color: '#fbbf24' }}>11</span>, <span style={{ color: '#fbbf24' }}>15</span>],{' '}
        <span style={{ color: '#fbbf24' }}>9</span>))
      </>
    ),
  },
  {
    key: 'javascript',
    label: 'JavaScript',
    file: 'twoSum.js',
    color: '#fbbf24',
    runtime: '0.04s · 14.1 MB',
    output: '[ 0, 1 ]',
    render: () => (
      <>
        <span style={{ color: '#64748b', fontStyle: 'italic' }}>// Live interview · Two Sum (O(n))</span>
        {'\n'}
        <span style={{ color: '#c084fc' }}>function</span>{' '}
        <span style={{ color: '#38bdf8' }}>twoSum</span>(nums, target) {'{'}
        {'\n  '}
        <span style={{ color: '#c084fc' }}>const</span> seen = <span style={{ color: '#c084fc' }}>new</span>{' '}
        <span style={{ color: '#38bdf8' }}>Map</span>();
        {'\n  '}
        <span style={{ color: '#c084fc' }}>for</span> (<span style={{ color: '#c084fc' }}>let</span> i ={' '}
        <span style={{ color: '#fbbf24' }}>0</span>; i {'<'} nums.length; i++) {'{'}
        {'\n    '}
        <span style={{ color: '#c084fc' }}>const</span> need = target - nums[i];
        {'\n    '}
        <span style={{ color: '#c084fc' }}>if</span> (seen.<span style={{ color: '#67e8f9' }}>has</span>(need))
        <span className="cursor-caret" />
        <span className="remote-cursor-tag">Alex</span>
        {'\n      '}
        <span style={{ color: '#c084fc' }}>return</span> [seen.<span style={{ color: '#67e8f9' }}>get</span>(need), i];
        {'\n    '}seen.<span style={{ color: '#67e8f9' }}>set</span>(nums[i], i);
        {'\n  }'}
        {'\n}'}
        {'\n'}console.<span style={{ color: '#67e8f9' }}>log</span>(twoSum([
        <span style={{ color: '#fbbf24' }}>2</span>, <span style={{ color: '#fbbf24' }}>7</span>,{' '}
        <span style={{ color: '#fbbf24' }}>11</span>, <span style={{ color: '#fbbf24' }}>15</span>],{' '}
        <span style={{ color: '#fbbf24' }}>9</span>));
      </>
    ),
  },
  {
    key: 'cpp',
    label: 'C++',
    file: 'main.cpp',
    color: '#818cf8',
    runtime: '0.01s · 3.2 MB',
    output: '[0, 1]',
    render: () => (
      <>
        <span style={{ color: '#c084fc' }}>#include</span>{' '}
        <span style={{ color: '#34d399' }}>&lt;unordered_map&gt;</span>
        {'\n'}
        <span style={{ color: '#c084fc' }}>vector</span>&lt;<span style={{ color: '#38bdf8' }}>int</span>&gt;{' '}
        <span style={{ color: '#67e8f9' }}>twoSum</span>(vector&lt;int&gt;&amp; nums, int t) {'{'}
        {'\n  '}unordered_map&lt;int, int&gt; seen;
        {'\n  '}
        <span style={{ color: '#c084fc' }}>for</span> (int i = <span style={{ color: '#fbbf24' }}>0</span>; i {'<'}{' '}
        nums.size(); i++) {'{'}
        {'\n    '}int need = t - nums[i];
        <span className="cursor-caret" />
        <span className="remote-cursor-tag">Riya</span>
        {'\n    '}
        <span style={{ color: '#c084fc' }}>if</span> (seen.count(need))
        {'\n      '}
        <span style={{ color: '#c084fc' }}>return</span> {'{'}seen[need], i{'}'};
        {'\n    '}seen[nums[i]] = i;
        {'\n  }'}
        {'\n  '}
        <span style={{ color: '#c084fc' }}>return</span> {'{}'};
        {'\n}'}
      </>
    ),
  },
  {
    key: 'java',
    label: 'Java',
    file: 'Main.java',
    color: '#fb923c',
    runtime: '0.08s · 29.4 MB',
    output: '[0, 1]',
    render: () => (
      <>
        <span style={{ color: '#c084fc' }}>class</span> <span style={{ color: '#38bdf8' }}>Main</span> {'{'}
        {'\n  '}
        <span style={{ color: '#c084fc' }}>int</span>[] <span style={{ color: '#67e8f9' }}>twoSum</span>(int[] nums, int t) {'{'}
        {'\n    '}Map&lt;Integer, Integer&gt; seen = <span style={{ color: '#c084fc' }}>new</span> HashMap&lt;&gt;();
        {'\n    '}
        <span style={{ color: '#c084fc' }}>for</span> (int i = <span style={{ color: '#fbbf24' }}>0</span>; i {'<'} nums.length; i++) {'{'}
        {'\n      '}int need = t - nums[i];
        <span className="cursor-caret" />
        <span className="remote-cursor-tag">Sam</span>
        {'\n      '}
        <span style={{ color: '#c084fc' }}>if</span> (seen.containsKey(need))
        {'\n        '}
        <span style={{ color: '#c084fc' }}>return new int</span>[]{'{'}seen.get(need), i{'}'};
        {'\n      '}seen.put(nums[i], i);
        {'\n    }'}
        {'\n    '}
        <span style={{ color: '#c084fc' }}>return new int</span>[]{'{}'};
        {'\n  }'}
        {'\n}'}
      </>
    ),
  },
];

const FEATURES = [
  {
    icon: Users,
    title: 'Real-Time Collaboration',
    desc: 'Write, debug, and review code together with instant Socket.io sync, typing indicators, and live presence avatars.',
  },
  {
    icon: Terminal,
    title: 'Multi-Language Execution',
    desc: 'Run Python, Java, C++, and JavaScript right in the workspace via Judge0 API with custom stdin and runtime metrics.',
  },
  {
    icon: Link2,
    title: 'Unique Shareable Rooms',
    desc: 'Launch an interview room in one click and share a clean invite link or 8-character code with any candidate.',
  },
  {
    icon: Timer,
    title: 'Synchronized Timer',
    desc: 'Shared countdown timer keeps interviewer and candidate aligned with presets (15m–90m) and progress indicator.',
  },
  {
    icon: FileText,
    title: 'Shared Problem Notes',
    desc: 'Collaborate on problem statements, constraints, edge cases, and interview feedback in a live synced scratchpad.',
  },
  {
    icon: History,
    title: 'Session History & Snapshots',
    desc: 'Bookmark labeled code snapshots anytime and revisit complete past interview rooms straight from your dashboard.',
  },
  {
    icon: ShieldCheck,
    title: 'Focus-Integrity Guard',
    desc: 'Tracks browser tab switches and paste events with a live Focus % badge and timestamped integrity log.',
  },
  {
    icon: Mic,
    title: 'Voice-to-Notes Dictation',
    desc: 'Speak interview feedback straight into synced shared notes using built-in browser Speech Recognition.',
  },
  {
    icon: Command,
    title: '⌘K Command Palette & Playground',
    desc: 'Jump anywhere with Ctrl+K or practice JavaScript live in our sandboxed Instant Playground with zero login.',
  },
];

const COMPARISON = [
  { feature: 'Real-time collaborative Monaco Editor', syncround: true, plain: false },
  { feature: 'Instant Playground with test checker', syncround: true, plain: false },
  { feature: '9 languages via Judge0 CE', syncround: true, plain: false },
  { feature: 'Built-in WebRTC video & whiteboard', syncround: true, plain: false },
  { feature: 'Live Big-O pulse & Focus-Integrity log', syncround: true, plain: false },
  { feature: 'Voice-to-notes dictation & PDF reports', syncround: true, plain: false },
];

const FAQS = [
  {
    q: 'Can candidates join without creating an account?',
    a: 'Yes! Share any /room/:roomId link and candidates can join instantly using just their name — no signup required.',
  },
  {
    q: 'Can I test coding right now without logging in?',
    a: 'Yes! Open the Instant Playground (/playground) to run JavaScript in a sandboxed iframe, use the timer, and check expected output test cases.',
  },
  {
    q: 'Which programming languages are supported?',
    a: 'Live rooms execute 9 languages through Judge0 CE: JavaScript, Python, Java, C++, C, Rust, C#, PHP, and Ruby.',
  },
  {
    q: 'How does the Focus-Integrity Guard work?',
    a: 'It listens for tab switches and paste events inside the active browser tab to show an advisory Focus % score and timestamped log.',
  },
  {
    q: 'Do you store API keys safely?',
    a: 'Yes. Judge0, MongoDB, JWT, and optional AI keys stay strictly in backend environment variables and are never exposed in frontend code.',
  },
];

const WORKFLOW = [
  { num: '01', title: 'Create a Room', desc: 'Pick a title, language, and timer duration to launch a dedicated workspace.' },
  { num: '02', title: 'Share One Link', desc: 'Copy your unique invite link and send it to your candidate or teammate.' },
  { num: '03', title: 'Code & Run Live', desc: 'Edit together in Monaco Editor, take synced notes, and execute code instantly.' },
  { num: '04', title: 'Save & Review', desc: 'Snapshot key moments and review full session history anytime after the call.' },
];

const LandingPage = () => {
  const { isAuthenticated } = useAuth();
  const [activeLang, setActiveLang] = useState('python');
  const [openFaq, setOpenFaq] = useState(0);
  const currentSnippet =
    PREVIEW_SNIPPETS.find((s) => s.key === activeLang) || PREVIEW_SNIPPETS[0];

  return (
    <div className="landing-wrapper bg-grid">
      <Navbar />

      <main>
        <section className="hero">
          <div className="animate-fade-up">
            <div className="hero-eyebrow">
              <span className="live-dot" />
              SyncRound · Collaborative Coding &amp; Interviews
            </div>

            <h1 className="hero-title">
              Code together.
              <br />
              <span className="gradient-text">Interview smarter.</span>
            </h1>

            <p className="hero-subtitle">
              A sleek, dark-mode collaborative code pad crafted for technical interviews. Create a
              room, share one link, execute code in four languages, and save every session.
            </p>

            <div className="hero-ctas">
              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                className="btn btn-primary btn-lg"
              >
                {isAuthenticated ? 'Open Dashboard' : 'Start Free Interview'}
                <ArrowRight size={17} />
              </Link>
              <Link
                to={isAuthenticated ? '/dashboard' : '/login'}
                className="btn btn-secondary btn-lg"
              >
                {isAuthenticated ? 'Join a Room' : 'Sign In'}
              </Link>
            </div>

            <div className="hero-stats">
              <div>
                <div className="hero-stat-value">4 Languages</div>
                <div className="hero-stat-label">Python · Java · C++ · JS</div>
              </div>
              <div>
                <div className="hero-stat-value">Real-Time</div>
                <div className="hero-stat-label">Code, Notes &amp; Timer Sync</div>
              </div>
              <div>
                <div className="hero-stat-value">Saved History</div>
                <div className="hero-stat-label">Snapshots in MongoDB</div>
              </div>
            </div>
          </div>

          <div className="ide-preview-wrap animate-fade-up animate-delay-1">
            <div className="ide-preview-glow" />
            <div className="ide-preview" aria-label="Interactive CodePad workspace preview">
              <div className="ide-preview-bar">
                <div className="window-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <span
                  style={{
                    fontSize: 12,
                    color: '#94a3b8',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  {currentSnippet.file} · room/a9x2k4
                </span>
                <span className="badge badge-cyan" style={{ fontSize: 10.5 }}>
                  <span className="live-dot" /> 2 Live
                </span>
              </div>

              <div className="preview-lang-bar" role="tablist" aria-label="Preview language">
                {PREVIEW_SNIPPETS.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    role="tab"
                    aria-selected={s.key === activeLang}
                    className={`preview-lang-pill ${s.key === activeLang ? 'active' : ''}`}
                    onClick={() => setActiveLang(s.key)}
                  >
                    <span className="lang-dot" style={{ backgroundColor: s.color }} />
                    {s.label}
                  </button>
                ))}
              </div>

              <pre className="ide-preview-code">
                <code>{currentSnippet.render()}</code>
              </pre>

              <div className="ide-preview-footer">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle2 size={14} /> Output: {currentSnippet.output}
                </span>
                <span>Accepted · {currentSnippet.runtime}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="features-section">
          <div className="section-header">
            <h2>Everything you need in one modern workspace</h2>
            <p>No tab switching between editors, timers, docs, video calls, and test runners during live interviews.</p>
          </div>
          <div className="features-grid">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card feature-card">
                <div className="feature-icon">
                  <Icon size={20} />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="workflow-section" style={{ maxWidth: 920 }}>
          <div className="section-header">
            <h2>Why teams pick SyncRound</h2>
            <p>Compare our all-in-one workspace against juggling plain code editors and separate tools.</p>
          </div>
          <div className="card" style={{ overflow: 'hidden' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 120px 120px',
                padding: '14px 20px',
                background: '#243b55',
                color: '#fdf6f7',
                fontWeight: 700,
                fontSize: 13,
              }}
            >
              <span>Capability</span>
              <span style={{ textAlign: 'center', color: '#dd8c96' }}>SyncRound</span>
              <span style={{ textAlign: 'center', opacity: 0.7 }}>Plain Editor</span>
            </div>
            {COMPARISON.map((row, idx) => (
              <div
                key={row.feature}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 120px 120px',
                  alignItems: 'center',
                  padding: '13px 20px',
                  fontSize: 13.5,
                  borderTop: idx > 0 ? '1px solid rgba(36, 59, 85, 0.08)' : 'none',
                  color: '#243b55',
                }}
              >
                <span style={{ fontWeight: 500 }}>{row.feature}</span>
                <span style={{ display: 'grid', placeItems: 'center' }}>
                  <CheckCircle2 size={18} color="#1f7a62" />
                </span>
                <span style={{ display: 'grid', placeItems: 'center' }}>
                  <X size={17} color="#94a3b8" />
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="workflow-section" style={{ maxWidth: 820 }}>
          <div className="section-header">
            <h2>Frequently asked questions</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="card" style={{ overflow: 'hidden' }}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      padding: '16px 20px',
                      background: 'transparent',
                      border: 'none',
                      textAlign: 'left',
                      fontSize: 14.5,
                      fontWeight: 700,
                      color: '#243b55',
                      cursor: 'pointer',
                    }}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={17}
                      color="#c46b78"
                      style={{
                        flexShrink: 0,
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease',
                      }}
                    />
                  </button>
                  {isOpen && (
                    <div style={{ padding: '0 20px 16px', fontSize: 13.5, lineHeight: 1.6, color: 'var(--text-secondary)' }}>
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="workflow-section">
          <div className="section-header">
            <h2>From invite to feedback in four steps</h2>
          </div>
          <div className="workflow-grid">
            {WORKFLOW.map((step) => (
              <div key={step.num} className="workflow-step">
                <span className="workflow-num">{step.num}</span>
                <h4>{step.title}</h4>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="cta-banner-wrap">
          <div className="card cta-banner">
            <div>
              <h2>Ready to run your next coding interview?</h2>
              <p>Create your free account and launch a collaborative room in seconds.</p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/playground" className="btn btn-secondary btn-lg">
                <Code2 size={16} /> Try Playground
              </Link>
              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                className="btn btn-primary btn-lg"
              >
                <Sparkles size={16} />
                {isAuthenticated ? 'Go to Dashboard' : 'Create Free Account'}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <strong style={{ color: '#fdf6f7' }}>Sync</strong>
        <strong style={{ color: '#dd8c96' }}>Round</strong> · Collaborative Coding &amp; Interviews
      </footer>
    </div>
  );
};

export default LandingPage;
