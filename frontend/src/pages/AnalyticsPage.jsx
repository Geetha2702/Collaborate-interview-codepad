import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Layers,
  CheckCircle2,
  Activity,
  Star,
  Terminal,
  ExternalLink,
  Clock,
} from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../layouts/AppLayout';
import api from '../services/api';
import { LANGUAGES, formatRelativeTime } from '../utils/languages';

const AnalyticsPage = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/dashboard/summary')
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch(() => toast.error('Could not load analytics.'))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = data?.stats || {
    totalInterviews: 0,
    completedInterviews: 0,
    activeInterviews: 0,
    totalExecutions: 0,
    avgCodingScore: null,
  };
  const breakdown = data?.languageBreakdown || [];
  const maxCount = Math.max(1, ...breakdown.map((b) => b.count));
  const activities = data?.recentActivities || [];

  return (
    <AppLayout>
      <main className="cm-page">
        <div className="cm-page-header animate-fade-up">
          <div>
            <span className="badge badge-success" style={{ marginBottom: 10 }}>
              <BarChart3 size={12} /> Live MongoDB Metrics
            </span>
            <h1 className="cm-page-title">Analytics</h1>
            <p className="cm-page-subtitle">
              Real-time overview of your interviews, code executions, ratings, and language trends.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="card empty-state">
            <div className="spinner" style={{ width: 24, height: 24, margin: '0 auto 12px' }} />
            <p>Computing live analytics...</p>
          </div>
        ) : (
          <>
            <section
              className="animate-fade-up animate-delay-1"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))',
                gap: 14,
                marginBottom: 22,
              }}
            >
              <div className="card kpi-card">
                <div className="kpi-icon" style={{ background: 'rgba(16,185,129,0.14)', color: '#34d399' }}>
                  <Layers size={18} />
                </div>
                <div>
                  <div className="kpi-value">{stats.totalInterviews}</div>
                  <div className="kpi-label">Total Interviews</div>
                </div>
              </div>

              <div className="card kpi-card">
                <div className="kpi-icon" style={{ background: 'rgba(34,211,238,0.12)', color: '#22d3ee' }}>
                  <CheckCircle2 size={18} />
                </div>
                <div>
                  <div className="kpi-value">{stats.completedInterviews}</div>
                  <div className="kpi-label">Completed</div>
                </div>
              </div>

              <div className="card kpi-card">
                <div className="kpi-icon" style={{ background: 'rgba(56,189,248,0.12)', color: '#38bdf8' }}>
                  <Activity size={18} />
                </div>
                <div>
                  <div className="kpi-value">{stats.activeInterviews}</div>
                  <div className="kpi-label">Active Rooms</div>
                </div>
              </div>

              <div className="card kpi-card">
                <div className="kpi-icon" style={{ background: 'rgba(251,191,36,0.12)', color: '#fbbf24' }}>
                  <Star size={18} />
                </div>
                <div>
                  <div className="kpi-value">
                    {stats.avgCodingScore !== null ? `${stats.avgCodingScore}/5` : '—'}
                  </div>
                  <div className="kpi-label">Avg Coding Score</div>
                </div>
              </div>

              <div className="card kpi-card">
                <div className="kpi-icon" style={{ background: 'rgba(167,139,250,0.14)', color: '#a78bfa' }}>
                  <Terminal size={18} />
                </div>
                <div>
                  <div className="kpi-value">{stats.totalExecutions}</div>
                  <div className="kpi-label">Judge0 Runs</div>
                </div>
              </div>
            </section>

            <div className="cm-two-col animate-fade-up animate-delay-2">
              <section className="card cm-panel">
                <h2 style={{ fontSize: 16, fontWeight: 700 }}>Language Distribution</h2>
                {breakdown.length === 0 ? (
                  <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    No interviews yet. Create a room to see language statistics.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {breakdown.map((b) => {
                      const meta = LANGUAGES[b.language] || { name: b.language, badgeColor: '#22d3ee' };
                      const pct = Math.round((b.count / maxCount) * 100);
                      return (
                        <div key={b.language}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 5 }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: 600 }}>
                              <span className="lang-dot" style={{ backgroundColor: meta.badgeColor }} />
                              {meta.name}
                            </span>
                            <span style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: 12 }}>
                              {b.count} room{b.count === 1 ? '' : 's'}
                            </span>
                          </div>
                          <div style={{ height: 8, borderRadius: 999, background: '#e4e4e7', overflow: 'hidden' }}>
                            <div
                              style={{
                                height: '100%',
                                width: `${pct}%`,
                                borderRadius: 999,
                                background: meta.badgeColor,
                                transition: 'width 0.4s ease',
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="card cm-panel">
                <h2 style={{ fontSize: 16, fontWeight: 700 }}>Recent Activity</h2>
                {activities.length === 0 ? (
                  <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No recent activity yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {activities.map((act) => (
                      <div
                        key={act.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                          padding: '10px 12px',
                          borderRadius: 10,
                          background: '#f4f4f5',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {act.title}
                          </div>
                          <div style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'flex', gap: 8, marginTop: 2 }}>
                            <span>{act.status === 'ended' ? 'Completed' : 'Active'}</span>
                            <span>· {act.executionCount} run{act.executionCount === 1 ? '' : 's'}</span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                              · <Clock size={10} /> {formatRelativeTime(act.timestamp)}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon btn-sm"
                          onClick={() => navigate(`/room/${act.roomId}`)}
                          title="Open room"
                        >
                          <ExternalLink size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </main>
    </AppLayout>
  );
};

export default AnalyticsPage;
