import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, Link2, ArrowRight, Users, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../layouts/AppLayout';

const JoinRoomPage = () => {
  const navigate = useNavigate();
  const [input, setInput] = useState('');

  const handleJoin = (e) => {
    e.preventDefault();
    const raw = input.trim();
    if (!raw) {
      toast.error('Please enter a room code or invite link.');
      return;
    }
    const match = raw.match(/\/room\/([a-zA-Z0-9_-]+)/i);
    const roomId = (match ? match[1] : raw).toLowerCase();
    navigate(`/room/${roomId}`);
  };

  return (
    <AppLayout>
      <main className="cm-page">
        <div className="cm-page-header animate-fade-up">
          <div>
            <span className="badge badge-cyan" style={{ marginBottom: 10 }}>
              <Users size={12} /> Instant Collaboration
            </span>
            <h1 className="cm-page-title">Join Interview Room</h1>
            <p className="cm-page-subtitle">
              Paste the shareable room URL or type the 8-character room code shared by your interviewer.
            </p>
          </div>
        </div>

        <div className="cm-two-col animate-fade-up animate-delay-1">
          <form className="card cm-panel" onSubmit={handleJoin}>
            <div className="input-group">
              <label className="input-label" htmlFor="join-room-input">
                Invite Link or Room Code
              </label>
              <div className="input-wrap">
                <span className="input-icon">
                  <Link2 size={16} />
                </span>
                <input
                  id="join-room-input"
                  type="text"
                  className="input has-left-icon"
                  placeholder="demo2026 or http://localhost:5173/room/demo2026"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  autoFocus
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ alignSelf: 'flex-start' }}
            >
              <LogIn size={17} /> Enter Room <ArrowRight size={16} />
            </button>
          </form>

          <aside className="card cm-panel">
            <h3 style={{ fontSize: 15.5, fontWeight: 700, marginBottom: 4 }}>
              Try the Starter Room
            </h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
              Jump straight into the pre-configured demo room to test the live editor and notes.
            </p>
            <div className="room-id-pill" style={{ marginBottom: 16, width: 'fit-content' }}>
              Room code: #demo2026
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ alignSelf: 'flex-start' }}
              onClick={() => navigate('/room/demo2026')}
            >
              <ExternalLink size={15} /> Open demo2026
            </button>
          </aside>
        </div>
      </main>
    </AppLayout>
  );
};

export default JoinRoomPage;
