import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Search, Clock, Sparkles, PlusCircle, ChevronDown, ChevronUp, Shuffle } from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../layouts/AppLayout';
import api from '../services/api';
import {
  QUESTION_BANK,
  QUESTION_CATEGORIES,
  QUESTION_DIFFICULTIES,
} from '../utils/questionBank';

const QuestionBankPage = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [expandedId, setExpandedId] = useState(null);
  const [launchingId, setLaunchingId] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return QUESTION_BANK.filter((item) => {
      const matchCat = category === 'All' || item.category === category;
      const matchDiff = difficulty === 'All' || item.difficulty === difficulty;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchCat && matchDiff && matchQuery;
    });
  }, [search, category, difficulty]);

  const handleLaunchWithQuestion = async (item) => {
    setLaunchingId(item.id);
    try {
      const lang = item.language || 'javascript';
      const { data } = await api.post('/rooms', {
        title: `${item.title} — Interview`,
        language: lang,
        durationMinutes: 45,
      });
      const roomId = data.room.roomId;
      const patch = { notes: item.notes };
      if (item.templates && item.templates[lang]) {
        patch.code = item.templates[lang];
      }
      await api.patch(`/rooms/${roomId}`, patch);
      toast.success(`Launched room with "${item.title}"!`);
      navigate(`/room/${roomId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not launch room.');
    } finally {
      setLaunchingId(null);
    }
  };

  return (
    <AppLayout>
      <main className="cm-page">
        <div className="cm-page-header animate-fade-up">
          <div>
            <span className="badge badge-success" style={{ marginBottom: 10 }}>
              <BookOpen size={12} /> {QUESTION_BANK.length} Curated Questions
            </span>
            <h1 className="cm-page-title">Interview Question Bank</h1>
            <p className="cm-page-subtitle">
              Browse coding and core CS questions across DSA, DBMS, OOPS, OS, CN, and languages.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                const pool = filtered.length ? filtered : QUESTION_BANK;
                const pick = pool[Math.floor(Math.random() * pool.length)];
                setExpandedId(pick.id);
                toast.success(`Picked: ${pick.title}`);
              }}
            >
              <Shuffle size={14} /> Random Question
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                toast('Connect GEMINI_API_KEY in backend/.env and open AI Assistant (/ai)!', {
                  icon: '🤖',
                })
              }
            >
              <Sparkles size={14} color="#22d3ee" /> AI Generate
            </button>
          </div>
        </div>

        <section className="card cm-filter-bar animate-fade-up animate-delay-1">
          <div className="input-wrap" style={{ flex: '1 1 260px' }}>
            <span className="input-icon">
              <Search size={15} />
            </span>
            <input
              type="text"
              className="input has-left-icon"
              placeholder="Search questions (e.g. LRU Cache, Deadlock, ACID)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="chip-row">
            {QUESTION_DIFFICULTIES.map((d) => (
              <button
                key={d}
                type="button"
                className={`select-chip ${difficulty === d ? 'active' : ''}`}
                onClick={() => setDifficulty(d)}
              >
                {d}
              </button>
            ))}
          </div>
        </section>

        <div className="chip-row" style={{ marginBottom: 20 }}>
          {QUESTION_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className={`select-chip ${category === c ? 'active' : ''}`}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="card empty-state">
            <BookOpen size={32} color="#64748b" style={{ margin: '0 auto' }} />
            <h3>No questions match your filters</h3>
            <p>Try selecting another category or clearing your search query.</p>
          </div>
        ) : (
          <div className="cm-question-grid">
            {filtered.map((item) => {
              const isOpen = expandedId === item.id;
              const diffClass =
                item.difficulty === 'Easy'
                  ? 'badge-success'
                  : item.difficulty === 'Medium'
                  ? 'badge-warning'
                  : 'badge-danger';
              return (
                <article key={item.id} className="card cm-question-card">
                  <div className="session-card-top">
                    <div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                        <span className={`badge ${diffClass}`}>{item.difficulty}</span>
                        <span className="badge badge-cyan">{item.category}</span>
                        <span className="badge badge-indigo">{item.type}</span>
                      </div>
                      <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 5 }}>
                        {item.title}
                      </h3>
                      <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                        {item.summary}
                      </p>
                    </div>
                  </div>

                  {isOpen && (
                    <pre className="cm-notes-preview">{item.notes}</pre>
                  )}

                  <div className="session-actions">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={12} /> {item.timeEstimate}
                      </span>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setExpandedId(isOpen ? null : item.id)}
                      >
                        {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        {isOpen ? 'Hide Prompt' : 'Preview'}
                      </button>
                    </div>

                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={launchingId === item.id}
                      onClick={() => handleLaunchWithQuestion(item)}
                    >
                      {launchingId === item.id ? (
                        <span className="spinner" />
                      ) : (
                        <PlusCircle size={13} />
                      )}
                      Use in Room
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </AppLayout>
  );
};

export default QuestionBankPage;
