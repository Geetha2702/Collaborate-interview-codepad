import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, ArrowRight, Sparkles, Clock, Code2, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../layouts/AppLayout';
import api from '../services/api';
import { LANGUAGE_LIST } from '../utils/languages';

const TIMER_OPTIONS = [15, 30, 45, 60, 90];

const CreateRoomPage = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('Full Stack Technical Interview');
  const [language, setLanguage] = useState('javascript');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const { data } = await api.post('/rooms', {
        title: title.trim() || 'Technical Interview Session',
        language,
        durationMinutes,
      });
      toast.success('Interview room created!');
      navigate(`/room/${data.room.roomId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create interview room.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <AppLayout>
      <main className="cm-page">
        <div className="cm-page-header animate-fade-up">
          <div>
            <span className="badge badge-cyan" style={{ marginBottom: 10 }}>
              <Sparkles size={12} /> SyncRound Room Builder
            </span>
            <h1 className="cm-page-title">Create Interview Room</h1>
            <p className="cm-page-subtitle">
              Generate a unique shareable link with a synchronized Monaco editor, timer, notes, and live chat.
            </p>
          </div>
        </div>

        <div className="cm-two-col animate-fade-up animate-delay-1">
          <form className="card cm-panel" onSubmit={handleCreate}>
            <div className="input-group">
              <label className="input-label" htmlFor="cr-title">
                Session Title
              </label>
              <input
                id="cr-title"
                type="text"
                className="input"
                placeholder="e.g. Frontend DSA Round — Round 1"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <span className="input-label">Default Programming Language</span>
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

            <div className="input-group">
              <span className="input-label">Interview Timer Duration</span>
              <div className="chip-row">
                {TIMER_OPTIONS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    className={`select-chip ${durationMinutes === mins ? 'active' : ''}`}
                    onClick={() => setDurationMinutes(mins)}
                  >
                    <Clock size={12} /> {mins} min
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={creating}
              style={{ alignSelf: 'flex-start', marginTop: 6 }}
            >
              {creating ? (
                <>
                  <span className="spinner" /> Creating room...
                </>
              ) : (
                <>
                  <PlusCircle size={17} /> Launch Room <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <aside className="card cm-panel">
            <h3 style={{ fontSize: 15.5, fontWeight: 700, marginBottom: 4 }}>
              Included in every room
            </h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>
              Everything stays synced in real time via Socket.io.
            </p>
            <div className="cm-checklist">
              <div className="cm-check-item">
                <Code2 size={16} color="#34d399" />
                <span>Monaco Editor with Python, Java, C++ &amp; JS</span>
              </div>
              <div className="cm-check-item">
                <Clock size={16} color="#22d3ee" />
                <span>Synchronized countdown timer ({durationMinutes}m preset)</span>
              </div>
              <div className="cm-check-item">
                <ShieldCheck size={16} color="#34d399" />
                <span>Unique 8-char room code &amp; shareable invite link</span>
              </div>
              <div className="cm-check-item">
                <Sparkles size={16} color="#22d3ee" />
                <span>Shared notes, chat, snapshots &amp; scorecard</span>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </AppLayout>
  );
};

export default CreateRoomPage;
