import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, LayoutDashboard, Sparkles } from 'lucide-react';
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

      <nav className="nav-actions">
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
