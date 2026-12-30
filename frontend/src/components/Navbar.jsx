import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, LayoutDashboard, Sparkles, Search, Code2, Keyboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import SyncRoundLogo from './SyncRoundLogo';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U';

  return (
    <header className="navbar">
      <Link to={isAuthenticated ? '/dashboard' : '/'} className="brand">
        <SyncRoundLogo iconSize={34} fontSize={19} />
      </Link>

      <button
        type="button"
        className="navbar-search-btn"
        onClick={() => window.dispatchEvent(new Event('syncround:open-palette'))}
        aria-label="Search pages and tools"
        title="Search pages & tools (Ctrl+K)"
        style={{
          flex: '1 1 auto',
          maxWidth: 320,
          minWidth: 140,
          margin: '0 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          padding: '7px 12px',
          borderRadius: 999,
          background: 'rgba(255, 255, 255, 0.09)',
          border: '1px solid rgba(221, 140, 150, 0.34)',
          color: '#e8cdd1',
          fontSize: 13,
          cursor: 'pointer',
          transition: 'border-color 0.15s ease, background 0.15s ease',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
          <Search size={14} color="#dd8c96" style={{ flexShrink: 0 }} />
          <span className="navbar-search-label">Search pages, rooms, tools...</span>
        </span>
        <span
          className="navbar-search-kbd"
          style={{
            fontSize: 10,
            fontWeight: 700,
            padding: '2px 6px',
            borderRadius: 5,
            background: 'rgba(221, 140, 150, 0.24)',
            color: '#fdf6f7',
            flexShrink: 0,
          }}
        >
          Ctrl+K
        </span>
      </button>

      <nav className="nav-actions">
        <Link
          to="/playground"
          className={`btn btn-ghost btn-sm ${
            location.pathname === '/playground' ? 'nav-link-active' : ''
          }`}
          title="Try the instant coding playground (no login needed)"
        >
          <Code2 size={15} />
          Playground
        </Link>
        <button
          type="button"
          className="btn btn-ghost btn-icon btn-sm"
          onClick={() => window.dispatchEvent(new Event('syncround:open-shortcuts'))}
          title="Keyboard shortcuts (?)"
          aria-label="Keyboard shortcuts"
        >
          <Keyboard size={15} />
        </button>
        {isAuthenticated ? (
          <>
            <Link
              to="/dashboard"
              className={`btn btn-ghost btn-sm ${
                location.pathname === '/dashboard' ? 'nav-link-active' : ''
              }`}
            >
              <LayoutDashboard size={15} />
              Dashboard
            </Link>
            <Link to="/profile" className="user-chip" title="View profile">
              <span
                className="avatar"
                style={{
                  backgroundColor: user?.avatarColor || '#22d3ee',
                  width: 24,
                  height: 24,
                  fontSize: 10,
                  border: 'none',
                }}
              >
                {initials}
              </span>
              <span>{user?.name}</span>
            </Link>
            <button onClick={handleLogout} className="btn btn-secondary btn-sm" title="Log out">
              <LogOut size={14} />
              Log out
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className={`btn btn-ghost btn-sm ${
                location.pathname === '/login' ? 'nav-link-active' : ''
              }`}
            >
              Log in
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm">
              <Sparkles size={14} />
              Get Started
            </Link>
          </>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
