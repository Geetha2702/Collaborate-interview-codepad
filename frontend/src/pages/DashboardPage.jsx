import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  PlusCircle,
  LogIn,
  History,
  Copy,
  Trash2,
  ExternalLink,
  Users,
  Bookmark,
  Clock,
  RefreshCw,
  Search,
  Layers,
  Code2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Sidebar from '../components/Sidebar';
import NotificationBell from '../components/NotificationBell';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LANGUAGES, LANGUAGE_LIST, formatRelativeTime } from '../utils/languages';

const TIMER_OPTIONS = [15, 30, 45, 60, 90];

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create room form
  const [title, setTitle] = useState('Technical Interview Session');
  const [language, setLanguage] = useState('javascript');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [creating, setCreating] = useState(false);

  // Join room form
  const [joinInput, setJoinInput] = useState('');

  // History filters
  const [searchQuery, setSearchQuery] = useState('');
  const [langFilter, setLangFilter] = useState('all');

  const fetchRooms = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/rooms');
      setRooms(data.rooms || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load interview history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  useEffect(() => {
    if (location.hash === '#history' || location.hash === '#create') {
      const target = document.getElementById(location.hash.slice(1));
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [location.hash]);

  const stats = useMemo(() => {
    const totalSnapshots = rooms.reduce((sum, r) => sum + (r.snapshotCount || 0), 0);
    const counts = {};
    rooms.forEach((r) => {
      counts[r.language] = (counts[r.language] || 0) + 1;
    });
    const topLangKey = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
    return {
      totalSessions: rooms.length,
      totalSnapshots,
      topLang: topLangKey ? LANGUAGES[topLangKey]?.name : '—',
    };
  }, [rooms]);

  const filteredRooms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rooms.filter((r) => {
      const matchesLang = langFilter === 'all' || r.language === langFilter;
      const matchesQuery =
        !q ||
        (r.title || '').toLowerCase().includes(q) ||
        (r.roomId || '').toLowerCase().includes(q);
      return matchesLang && matchesQuery;
    });
  }, [rooms, searchQuery, langFilter]);

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const { data } = await api.post('/rooms', {
        title: title.trim() || 'Technical Interview Session',
        language,
        durationMinutes: Number(durationMinutes),
      });
      toast.success('Interview room created!');
      navigate(`/room/${data.room.roomId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create room.');
    } finally {
      setCreating(false);
    }
  };

  const handleJoinRoom = (e) => {
    e.preventDefault();
    const raw = joinInput.trim();
    if (!raw) {
      toast.error('Please enter a room code or shareable link.');
      return;
    }
    const match = raw.match(/\/room\/([a-zA-Z0-9_-]+)/i);
    const roomId = (match ? match[1] : raw).toLowerCase();
    navigate(`/room/${roomId}`);
  };

  const handleCopyLink = (roomId) => {
    const shareUrl = `${window.location.origin}/room/${roomId}`;
    navigator.clipboard.writeText(shareUrl);
    toast.success('Shareable link copied!');
  };

  const handleDeleteRoom = async (roomId, roomTitle) => {
    if (!window.confirm(`Delete "${roomTitle}" and all its saved snapshots?`)) return;
    try {
      await api.delete(`/rooms/${roomId}`);
      setRooms((prev) => prev.filter((r) => r.roomId !== roomId));
      toast.success('Session deleted.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete session.');
    }
  };

  return (
    <Sidebar>
      <main className="dashboard-main">
        <div className="dashboard-hero animate-fade-up">
          <div>
            <h1>
              Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span>
            </h1>
            <p>Launch a new collaborative room, join by link, or revisit past interviews.</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <NotificationBell />
            <span className="badge badge-cyan">
              <span className="live-dot" /> Workspace Ready
            </span>
          </div>
        </div>

        {/* KPI Summary Strip */}
        <section className="kpi-strip animate-fade-up animate-delay-1">
          <div className="card kpi-card">
            <div
              className="kpi-icon"
              style={{
                background: 'rgba(221, 140, 150, 0.25)',
                color: '#243b55',
              }}
            >
              <Layers size={19} />
            </div>
            <div>
              <div className="kpi-value">{stats.totalSessions}</div>
              <div className="kpi-label">Saved Sessions</div>
            </div>
          </div>

          <div className="card kpi-card">
            <div
              className="kpi-icon"
              style={{
                background: 'rgba(36, 59, 85, 0.1)',
                color: '#243b55',
              }}
            >
              <Bookmark size={19} />
            </div>
            <div>
              <div className="kpi-value">{stats.totalSnapshots}</div>
              <div className="kpi-label">Code Snapshots</div>
            </div>
          </div>

          <div className="card kpi-card">
            <div
              className="kpi-icon"
              style={{
                background: 'rgba(196, 107, 120, 0.2)',
                color: '#9e4755',
              }}
            >
              <Code2 size={19} />
            </div>
            <div>
              <div className="kpi-value">{stats.topLang}</div>
              <div className="kpi-label">Top Language</div>
            </div>
          </div>
        </section>

        {/* Action Panels */}
        <section id="create" className="action-panels animate-fade-up animate-delay-2">
          <form className="card action-panel" onSubmit={handleCreateRoom}>
            <h2>
              <PlusCircle size={18} color="#c46b78" /> Create Interview Room
            </h2>
            <p>Configure your room and generate a unique shareable link in one click.</p>

            <div className="input-group" style={{ marginBottom: 14 }}>
              <label className="input-label" htmlFor="room-title">
                Session title
              </label>
              <input
                id="room-title"
                type="text"
                className="input"
                placeholder="e.g. Backend DSA Round"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="input-group" style={{ marginBottom: 14 }}>
              <span className="input-label">Starter language</span>
              <div className="chip-row">
                {LANGUAGE_LIST.map((lang) => (
                  <button
                    key={lang.key}
                    type="button"
                    className={`select-chip ${language === lang.key ? 'active' : ''}`}
                    onClick={() => setLanguage(lang.key)}
                  >
                    <span className="lang-dot" style={{ backgroundColor: lang.badgeColor }} />
                    {lang.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="input-group" style={{ marginBottom: 18 }}>
              <span className="input-label">Timer duration</span>
              <div className="chip-row">
                {TIMER_OPTIONS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    className={`select-chip ${durationMinutes === mins ? 'active' : ''}`}
                    onClick={() => setDurationMinutes(mins)}
                  >
                    {mins} min
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? (
                <>
                  <span className="spinner" /> Creating room...
                </>
              ) : (
                <>
                  <PlusCircle size={16} /> Launch New Room
                </>
              )}
            </button>
          </form>

          <form className="card action-panel" onSubmit={handleJoinRoom}>
            <h2>
              <LogIn size={18} color="#243b55" /> Join an Existing Room
            </h2>
            <p>Paste the invite link or enter the 8-character room code you received.</p>

            <div className="input-group" style={{ marginBottom: 16 }}>
              <label className="input-label" htmlFor="join-code">
                Room link or code
              </label>
              <div className="join-form-row">
                <input
                  id="join-code"
                  type="text"
                  className="input"
                  placeholder="abc12345 or full invite link"
                  value={joinInput}
                  onChange={(e) => setJoinInput(e.target.value)}
                />
                <button type="submit" className="btn btn-secondary">
                  Join
                </button>
              </div>
            </div>

            <div
              style={{
                padding: '12px 14px',
                borderRadius: 11,
                background: 'rgba(221, 140, 150, 0.18)',
                border: '1px solid rgba(196, 107, 120, 0.34)',
                fontSize: 12.5,
                lineHeight: 1.55,
                color: 'var(--text-secondary)',
              }}
            >
              Anyone with the shareable link can join live, edit code collaboratively, sync the
              timer, take notes, and run code together.
            </div>
          </form>
        </section>

        {/* Session History */}
        <section id="history">
          <div className="history-toolbar">
            <h2>
              <History size={18} /> Interview Session History
            </h2>

            <div className="history-controls">
              <div className="input-wrap" style={{ width: 220 }}>
                <span className="input-icon">
                  <Search size={14} />
                </span>
                <input
                  type="text"
                  className="input has-left-icon"
                  style={{ padding: '7px 10px 7px 34px', fontSize: 12.5 }}
                  placeholder="Search rooms..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <select
                className="input"
                style={{ width: 132, padding: '7px 10px', fontSize: 12.5 }}
                value={langFilter}
                onChange={(e) => setLangFilter(e.target.value)}
                aria-label="Filter by language"
              >
                <option value="all">All Languages</option>
                {LANGUAGE_LIST.map((lang) => (
                  <option key={lang.key} value={lang.key}>
                    {lang.name}
                  </option>
                ))}
              </select>

              <button onClick={fetchRooms} className="btn btn-secondary btn-sm" disabled={loading}>
                <RefreshCw size={13} className={loading ? 'spinner' : ''} />
                Refresh
              </button>
            </div>
          </div>

          {loading ? (
            <div className="card empty-state">
              <div className="spinner" style={{ width: 24, height: 24, margin: '0 auto 12px' }} />
              <p>Loading your sessions...</p>
            </div>
          ) : filteredRooms.length === 0 ? (
            <div className="card empty-state">
              <History size={34} color="#64748b" style={{ margin: '0 auto' }} />
              <h3>
                {rooms.length === 0 ? 'No interview sessions yet' : 'No matching sessions found'}
              </h3>
              <p>
                {rooms.length === 0
                  ? 'Create your first room above and it will automatically be saved here.'
                  : 'Try clearing your search or language filter.'}
              </p>
            </div>
          ) : (
            <div className="sessions-grid">
              {filteredRooms.map((room) => {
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
                          background: '#f4f4f5',
                          borderColor: 'rgba(9, 9, 11, 0.14)',
                          color: '#09090b',
                        }}
                      >
                        <span className="lang-dot" style={{ backgroundColor: langMeta.badgeColor }} />
                        {langMeta.name}
                      </span>
                    </div>

                    <div className="session-meta">
                      <span>
                        <Users size={13} /> {room.participantCount} member
                        {room.participantCount === 1 ? '' : 's'}
                      </span>
                      <span>
                        <Bookmark size={13} /> {room.snapshotCount} snapshot
                        {room.snapshotCount === 1 ? '' : 's'}
                      </span>
                      <span>
                        <Clock size={13} /> {formatRelativeTime(room.lastActivityAt)}
                      </span>
                    </div>

                    <div className="session-actions">
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <button
                          onClick={() => navigate(`/room/${room.roomId}`)}
                          className="btn btn-primary btn-sm"
                        >
                          <ExternalLink size={13} /> Open
                        </button>
                        <button
                          onClick={() => handleCopyLink(room.roomId)}
                          className="btn btn-secondary btn-sm"
                          title="Copy shareable link"
                        >
                          <Copy size={13} /> Copy Link
                        </button>
                      </div>

                      {room.isHost && (
                        <button
                          onClick={() => handleDeleteRoom(room.roomId, room.title)}
                          className="btn btn-ghost btn-icon btn-sm"
                          title="Delete room"
                          style={{ color: '#dc2626' }}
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
        </section>
      </main>
    </Sidebar>
  );
};

export default DashboardPage;
