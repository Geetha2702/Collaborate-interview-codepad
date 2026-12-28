import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Search, ExternalLink, Star, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../layouts/AppLayout';
import api from '../services/api';
import { formatRelativeTime } from '../utils/languages';

const REC_BADGE = {
  'strong-hire': { label: 'Strong Hire', cls: 'badge-success' },
  hire: { label: 'Hire', cls: 'badge-cyan' },
  hold: { label: 'Hold', cls: 'badge-warning' },
  'no-hire': { label: 'No Hire', cls: 'badge-danger' },
  pending: { label: 'Pending', cls: 'badge-indigo' },
};

const CandidatesPage = () => {
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/dashboard/summary')
      .then(({ data }) => {
        if (active) setCandidates(data.candidates || []);
      })
      .catch(() => toast.error('Could not load candidates.'))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return candidates.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.lastRoomTitle || '').toLowerCase().includes(q)
    );
  }, [candidates, search]);

  return (
    <AppLayout>
      <main className="cm-page">
        <div className="cm-page-header animate-fade-up">
          <div>
            <span className="badge badge-cyan" style={{ marginBottom: 10 }}>
              <Users size={12} /> {candidates.length} Tracked Participant{candidates.length === 1 ? '' : 's'}
            </span>
            <h1 className="cm-page-title">Candidates</h1>
            <p className="cm-page-subtitle">
              Real participant records aggregated from your MongoDB interview rooms and evaluations.
            </p>
          </div>
        </div>

        <section className="card cm-filter-bar animate-fade-up animate-delay-1">
          <div className="input-wrap" style={{ flex: 1 }}>
            <span className="input-icon">
              <Search size={15} />
            </span>
            <input
              type="text"
              className="input has-left-icon"
              placeholder="Search by candidate name, email, or interview title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </section>

        {loading ? (
          <div className="card empty-state">
            <div className="spinner" style={{ width: 24, height: 24, margin: '0 auto 12px' }} />
            <p>Loading candidates...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="card empty-state">
            <Users size={32} color="#64748b" style={{ margin: '0 auto' }} />
            <h3>No candidates found</h3>
            <p>Share an interview room link — participants will automatically appear here.</p>
          </div>
        ) : (
          <div className="sessions-grid">
            {filtered.map((c, idx) => {
              const rec = REC_BADGE[c.recommendation] || REC_BADGE.pending;
              const initials = c.name
                .split(' ')
                .map((w) => w[0])
                .join('')
                .toUpperCase()
                .slice(0, 2);
              return (
                <article key={`${c.email || c.name}-${idx}`} className="card session-card">
                  <div className="session-card-top">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span
                        className="avatar"
                        style={{
                          backgroundColor: c.avatarColor || '#22d3ee',
                          width: 40,
                          height: 40,
                          fontSize: 13,
                          border: 'none',
                        }}
                      >
                        {initials}
                      </span>
                      <div>
                        <div className="session-title" style={{ marginBottom: 2 }}>
                          {c.name}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {c.email || 'Guest Candidate'}
                        </div>
                      </div>
                    </div>
                    <span className={`badge ${rec.cls}`}>{rec.label}</span>
                  </div>

                  <div className="session-meta">
                    <span>
                      <Star size={13} color="#fbbf24" />{' '}
                      {c.avgScore !== null ? `${c.avgScore}/5` : 'Not rated'}
                    </span>
                    <span>{c.sessions} session{c.sessions === 1 ? '' : 's'}</span>
                    <span>
                      <Clock size={13} /> {formatRelativeTime(c.lastActive)}
                    </span>
                  </div>

                  <div className="session-actions">
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {c.lastRoomTitle}
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => navigate(`/room/${c.lastRoomId}`)}
                    >
                      <ExternalLink size={13} /> Room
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

export default CandidatesPage;
