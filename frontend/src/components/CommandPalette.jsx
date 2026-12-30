import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  LayoutDashboard,
  PlusCircle,
  LogIn,
  BookOpen,
  Sparkles,
  Users,
  BarChart3,
  FileBarChart2,
  History,
  User,
  Settings,
  Home,
  ArrowRight,
  Command,
} from 'lucide-react';

const COMMANDS = [
  { label: 'Dashboard', desc: 'Overview, rooms & quick launch', to: '/dashboard', icon: LayoutDashboard, group: 'Workspace' },
  { label: 'Create Interview Room', desc: 'Launch a new live coding session', to: '/rooms/create', icon: PlusCircle, group: 'Workspace' },
  { label: 'Join Existing Room', desc: 'Enter a room code or invite link', to: '/rooms/join', icon: LogIn, group: 'Workspace' },
  { label: 'Question Bank', desc: 'DSA, Python, Java, C++, JS & random picker', to: '/questions', icon: BookOpen, group: 'Workspace' },
  { label: 'AI Assistant', desc: 'Code analyzer & similarity detector', to: '/ai', icon: Sparkles, group: 'Workspace' },
  { label: 'Candidates', desc: 'View candidates & session activity', to: '/candidates', icon: Users, group: 'Insights' },
  { label: 'Analytics', desc: 'Interview stats & language charts', to: '/analytics', icon: BarChart3, group: 'Insights' },
  { label: 'Reports', desc: 'Printable PDF & Markdown reports', to: '/reports', icon: FileBarChart2, group: 'Insights' },
  { label: 'Session History', desc: 'Browse past completed interviews', to: '/history', icon: History, group: 'Insights' },
  { label: 'Profile', desc: 'Edit name, avatar color & password', to: '/profile', icon: User, group: 'Account' },
  { label: 'Settings', desc: 'Editor theme, font size & preferences', to: '/settings', icon: Settings, group: 'Account' },
  { label: 'Landing Page', desc: 'Return to SyncRound home', to: '/', icon: Home, group: 'Account' },
  { label: 'Instant Playground', desc: 'Code & run JavaScript live without login', to: '/playground', icon: Sparkles, group: 'Workspace' },
  { label: 'Log In', desc: 'Sign in to your account', to: '/login', icon: LogIn, group: 'Account' },
  { label: 'Register', desc: 'Create a free SyncRound account', to: '/register', icon: User, group: 'Account' },
];

const CommandPalette = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onCustomOpen = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('syncround:open-palette', onCustomOpen);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('syncround:open-palette', onCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMANDS;
    return COMMANDS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleSelect = (item) => {
    if (!item) return;
    setOpen(false);
    navigate(item.to);
  };

  const handleInputKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      handleSelect(filtered[activeIndex]);
    }
  };

  if (!open) return null;

  return (
    <div
      onClick={() => setOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        background: 'rgba(22, 36, 54, 0.58)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '12vh 16px 16px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Quick command palette"
        style={{
          width: '100%',
          maxWidth: 540,
          background: '#ffffff',
          borderRadius: 16,
          border: '1px solid rgba(221, 140, 150, 0.5)',
          boxShadow: '0 28px 70px -16px rgba(36, 59, 85, 0.42)',
          overflow: 'hidden',
          animation: 'fade-up 0.16s ease both',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '14px 16px',
            borderBottom: '1px solid rgba(36, 59, 85, 0.1)',
          }}
        >
          <Search size={17} color="#c46b78" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Jump to any page or tool..."
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              fontSize: 14.5,
              background: 'transparent',
              color: '#243b55',
            }}
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            style={{
              fontSize: 11,
              fontWeight: 600,
              padding: '3px 7px',
              borderRadius: 6,
              border: '1px solid rgba(36, 59, 85, 0.16)',
              background: '#f9ecee',
              color: '#243b55',
              cursor: 'pointer',
            }}
          >
            Esc
          </button>
        </div>

        <div style={{ maxHeight: 340, overflowY: 'auto', padding: 8 }}>
          {filtered.length === 0 ? (
            <div style={{ padding: '28px 16px', textAlign: 'center', color: '#6e7f93', fontSize: 13 }}>
              No matching pages for &ldquo;{query}&rdquo;
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.to}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => handleSelect(item)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    background: isActive ? 'rgba(221, 140, 150, 0.24)' : 'transparent',
                    color: '#243b55',
                    transition: 'background 0.12s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
                    <span
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 9,
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                        background: isActive ? '#243b55' : '#f9ecee',
                        color: isActive ? '#dd8c96' : '#243b55',
                      }}
                    >
                      <Icon size={15} />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 600 }}>{item.label}</div>
                      <div
                        style={{
                          fontSize: 11.5,
                          color: '#6e7f93',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {item.desc}
                      </div>
                    </div>
                  </div>
                  <ArrowRight size={14} color={isActive ? '#243b55' : '#cbd5e1'} />
                </button>
              );
            })
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 14px',
            borderTop: '1px solid rgba(36, 59, 85, 0.08)',
            background: '#fdf6f7',
            fontSize: 11,
            color: '#6e7f93',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Command size={12} /> SyncRound Quick Launcher
          </span>
          <span>↑↓ Navigate · ↵ Open</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
