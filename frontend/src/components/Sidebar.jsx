import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  History,
  User,
  LogOut,
  Menu,
  X,
  PlusCircle,
  LogIn,
  BookOpen,
  FileBarChart2,
  Settings,
  Users,
  BarChart3,
  Sparkles,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const primaryNav = [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { label: 'Create Room', to: '/rooms/create', icon: PlusCircle },
    { label: 'Join Room', to: '/rooms/join', icon: LogIn },
    { label: 'Playground', to: '/playground', icon: Sparkles },
    { label: 'Question Bank', to: '/questions', icon: BookOpen },
    { label: 'AI Assistant', to: '/ai', icon: Sparkles },
  ];

  const insightsNav = [
    { label: 'Candidates', to: '/candidates', icon: Users },
    { label: 'Analytics', to: '/analytics', icon: BarChart3 },
    { label: 'Reports', to: '/reports', icon: FileBarChart2 },
    { label: 'History', to: '/history', icon: History },
    { label: 'Profile', to: '/profile', icon: User },
    { label: 'Settings', to: '/settings', icon: Settings },
  ];

  const closeMobile = () => setMobileOpen(false);

  return (
    <div className="app-shell bg-grid">
      {mobileOpen && <div className="sidebar-backdrop" onClick={closeMobile} />}

      <aside className={`sidebar-rail ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-top">
          <div className="sidebar-brand-row">
            <Link
              to="/dashboard"
              className="brand"
              style={{ flex: 1, minWidth: 0 }}
              onClick={closeMobile}
            >
              <img
                src="/syncround-logo-350x75.svg"
                alt="SyncRound"
                width={350}
                height={75}
                style={{ width: '100%', maxWidth: 350, height: 'auto', display: 'block' }}
              />
            </Link>
            <button
              type="button"
              className="btn btn-ghost btn-icon btn-sm sidebar-close-btn"
              onClick={closeMobile}
              aria-label="Close sidebar"
            >
              <X size={16} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('syncround:open-palette'))}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              padding: '8px 11px',
              borderRadius: 10,
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(221, 140, 150, 0.3)',
              color: '#e8cdd1',
              fontSize: 12.5,
              cursor: 'pointer',
            }}
            title="Open quick command palette (Ctrl+K)"
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
              <Search size={14} color="#dd8c96" /> Quick Jump...
            </span>
            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                padding: '2px 6px',
                borderRadius: 5,
                background: 'rgba(221, 140, 150, 0.22)',
                color: '#fdf6f7',
              }}
            >
              Ctrl+K
            </span>
          </button>

          <nav className="sidebar-nav" aria-label="Sidebar navigation">
            <span className="sidebar-section-label">Workspace</span>
            {primaryNav.map(({ label, to, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={closeMobile}
                className={`sidebar-link ${location.pathname === to ? 'active' : ''}`}
              >
                <Icon size={17} />
                <span>{label}</span>
              </Link>
            ))}

            <span className="sidebar-section-label spaced">Insights &amp; Account</span>
            {insightsNav.map(({ label, to, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={closeMobile}
                className={`sidebar-link ${location.pathname === to ? 'active' : ''}`}
              >
                <Icon size={17} />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="sidebar-bottom">
          <Link to="/profile" onClick={closeMobile} className="sidebar-user-card">
            <span
              className="avatar"
              style={{
                backgroundColor: user?.avatarColor || '#10b981',
                width: 34,
                height: 34,
                fontSize: 12,
                border: 'none',
              }}
            >
              {initials}
            </span>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name || 'Developer'}</div>
              <div className="sidebar-user-email">{user?.email || ''}</div>
            </div>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-secondary btn-sm"
            style={{ width: '100%' }}
          >
            <LogOut size={14} /> Log out
          </button>
        </div>
      </aside>

      <div className="sidebar-main">
        <div className="sidebar-mobile-bar">
          <Link to="/dashboard" className="brand">
            <img
              src="/syncround-logo-350x75.svg"
              alt="SyncRound"
              width={350}
              height={75}
              style={{ width: 186, maxWidth: '100%', height: 'auto', display: 'block' }}
            />
          </Link>
          <button
            type="button"
            className="btn btn-secondary btn-icon btn-sm"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={17} />
          </button>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
      </div>
    </div>
  );
};

export default Sidebar;
