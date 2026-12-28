import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  History,
  Search,
  RefreshCw,
  ExternalLink,
  Copy,
  Trash2,
  Users,
  Bookmark,
  Clock,
} from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../layouts/AppLayout';
import api from '../services/api';
import { LANGUAGES, LANGUAGE_LIST, formatRelativeTime } from '../utils/languages';

const HistoryPage = () => {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [langFilter, setLangFilter] = useState('all');

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/rooms');
      setRooms(data.rooms || []);
    } catch {
      toast.error('Could not load interview history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rooms.filter((r) => {
      const okLang = langFilter === 'all' || r.language === langFilter;
      const okQuery =
        !q ||
        (r.title || '').toLowerCase().includes(q) ||
        (r.roomId || '').toLowerCase().includes(q);
      return okLang && okQuery;
    });
  }, [rooms, search, langFilter]);

  const handleDelete = async (roomId, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await api.delete(`/rooms/${roomId}`);
      setRooms((prev) => prev.filter((r) => r.roomId !== roomId));
      toast.success('Session removed from history.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete session.');
    }
  };

  return (
    <AppLayout>
      <main className="cm-page">
        <div className="cm-page-header animate-fade-up">
          <div>
            <span className="badge badge-indigo" style={{ marginBottom: 10 }}>
              <History size={12} /> Archive
            </span>
            <h1 className="cm-page-title">Interview History</h1>
            <p className="cm-page-subtitle">
              Reopen past interview rooms, inspect snapshots, or copy invite links anytime.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={fetchHistory}
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? 'spinner' : ''} /> Refresh
          </button>
        </div>

        <section className="card cm-filter-bar animate-fade-up animate-delay-1">
          <div className="input-wrap" style={{ flex: '1 1 260px' }}>
            <span className="input-icon">
              <Search size={15} />
            </span>
            <input
              type="text"
              className="input has-left-icon"
              placeholder="Search by session title or room code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="input"
            style={{ width: 160 }}
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value)}
            aria-label="Filter by language"
          >
            <option value="all">All Languages</option>
            {LANGUAGE_LIST.map((l) => (
              <option key={l.key} value={l.key}>
                {l.name}
              </option>
            ))}
          </select>
        </section>

        {loading ? (
          <div className="card empty-state">
            <div className="spinner" style={{ width: 24, height: 24, margin: '0 auto 12px' }} />
            <p>Loading interview history...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="card empty-state">
            <History size={32} color="#64748b" style={{ margin: '0 auto' }} />
            <h3>No sessions found</h3>
            <p>Create a new room to start recording interview history.</p>
          </div>
        ) : (
          <div className="sessions-grid">
            {filtered.map((room) => {
              const langMeta = LANGUAGES[room.language] || LANGUAGES.javascript;
              return (
                <article key={room.roomId} className="card session-card">
                  <div
                    className="session-card-accent"
                    style={{
                      background: `linear-gradient(90deg, ${langMeta.badgeColor}, transparent)`,
                    }}
                  />
                  <div className="session-card-top">
                    <div>
                      <div className="session-title">{room.title}</div>
                      <div className="session-code">#{room.roomId}</div>
                    </div>
                    <span
                      className="badge"
                      style={{
                        background: `${langMeta.badgeColor}1a`,
                        borderColor: `${langMeta.badgeColor}45`,
                        color: langMeta.badgeColor,
                      }}
                    >
                      {langMeta.name}
                    </span>
                  </div>

                  <div className="session-meta">
                    <span>
                      <Users size={13} /> {room.participantCount} member{room.participantCount === 1 ? '' : 's'}
                    </span>
                    <span>
                      <Bookmark size={13} /> {room.snapshotCount} snapshot{room.snapshotCount === 1 ? '' : 's'}
                    </span>
                    <span>
                      <Clock size={13} /> {formatRelativeTime(room.lastActivityAt)}
                    </span>
                  </div>

                  <div className="session-actions">
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => navigate(`/room/${room.roomId}`)}
                      >
                        <ExternalLink size={13} /> Open
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          navigator.clipboard.writeText(`${window.location.origin}/room/${room.roomId}`);
                          toast.success('Invite link copied!');
                        }}
                      >
                        <Copy size={13} /> Link
                      </button>
                    </div>
                    {room.isHost && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon btn-sm"
                        style={{ color: '#f87171' }}
                        onClick={() => handleDelete(room.roomId, room.title)}
                        title="Delete session"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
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

export default HistoryPage;
