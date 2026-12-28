import React, { useState, useMemo } from 'react';
import { X, BookOpen, Search, Clock, ArrowUpRight } from 'lucide-react';
import { PROBLEMS } from '../utils/problems';
import { LANGUAGES } from '../utils/languages';

const ProblemLibraryModal = ({ currentLanguage, onClose, onSelectProblem }) => {
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PROBLEMS.filter((p) => {
      const matchDiff = difficulty === 'all' || p.difficulty.toLowerCase() === difficulty;
      const matchQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q);
      return matchDiff && matchQuery;
    });
  }, [search, difficulty]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="card problem-modal" onClick={(e) => e.stopPropagation()}>
        <div className="problem-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="feature-icon" style={{ width: 36, height: 36, margin: 0 }}>
              <BookOpen size={17} />
            </div>
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 700 }}>Interview Problem Library</h2>
              <p style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                Pick a question to load its notes &amp; {LANGUAGES[currentLanguage]?.name || 'starter'} template live for everyone.
              </p>
            </div>
          </div>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="problem-modal-filters">
          <div className="input-wrap" style={{ flex: 1 }}>
            <span className="input-icon">
              <Search size={14} />
            </span>
            <input
              type="text"
              className="input has-left-icon"
              style={{ padding: '8px 12px 8px 34px', fontSize: 13 }}
              placeholder="Search by title, topic (e.g. Stack, DP)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
          </div>

          <div className="chip-row">
            {['all', 'easy', 'medium'].map((level) => (
              <button
                key={level}
                type="button"
                className={`select-chip ${difficulty === level ? 'active' : ''}`}
                style={{ padding: '6px 12px', textTransform: 'capitalize' }}
                onClick={() => setDifficulty(level)}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <div className="problem-list">
          {filtered.length === 0 ? (
            <div className="empty-state" style={{ padding: 36 }}>
              <p>No matching problems found.</p>
            </div>
          ) : (
            filtered.map((problem) => (
              <div key={problem.id} className="problem-item">
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: 14.5, fontWeight: 600 }}>{problem.title}</h3>
                    <span
                      className={`badge ${
                        problem.difficulty === 'Easy' ? 'badge-success' : 'badge-warning'
                      }`}
                      style={{ fontSize: 10.5, padding: '2px 8px' }}
                    >
                      {problem.difficulty}
                    </span>
                    <span className="badge badge-indigo" style={{ fontSize: 10.5, padding: '2px 8px' }}>
                      {problem.category}
                    </span>
                  </div>
                  <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 6 }}>
                    {problem.summary}
                  </p>
                  <span style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={11} /> Suggested: {problem.timeEstimate}
                  </span>
                </div>

                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onSelectProblem(problem)}
                >
                  Load <ArrowUpRight size={13} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ProblemLibraryModal;
