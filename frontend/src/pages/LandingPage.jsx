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
            <h2>Everything you need in one dark workspace</h2>
            <p>No tab switching between editors, timers, docs, and terminals during live interviews.</p>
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
            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className="btn btn-primary btn-lg"
            >
              <Sparkles size={16} />
              {isAuthenticated ? 'Go to Dashboard' : 'Create Free Account'}
            </Link>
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
