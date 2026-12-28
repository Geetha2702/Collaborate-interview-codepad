import React, { useState, useEffect } from 'react';
import {
  User,
  Mail,
  Lock,
  Calendar,
  Layers,
  Bookmark,
  Crown,
  Save,
  ShieldCheck,
  Check,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const AVATAR_SWATCHES = [
  '#22d3ee',
  '#818cf8',
  '#34d399',
  '#f472b6',
  '#fbbf24',
  '#a78bfa',
  '#38bdf8',
  '#fb7185',
];

const ProfilePage = () => {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [avatarColor, setAvatarColor] = useState(user?.avatarColor || '#22d3ee');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [stats, setStats] = useState({ total: 0, hosted: 0, snapshots: 0 });

  useEffect(() => {
    setName(user?.name || '');
    setAvatarColor(user?.avatarColor || '#22d3ee');
  }, [user]);

  useEffect(() => {
    let active = true;
    api
      .get('/rooms')
      .then(({ data }) => {
        if (!active) return;
        const rooms = data.rooms || [];
        setStats({
          total: rooms.length,
          hosted: rooms.filter((r) => r.isHost).length,
          snapshots: rooms.reduce((sum, r) => sum + (r.snapshotCount || 0), 0),
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const initials = (name || user?.name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error('Name must be at least 2 characters.');
      return;
    }
    setSavingProfile(true);
    try {
      const { data } = await api.patch('/auth/profile', { name: name.trim(), avatarColor });
      if (data.user) updateUser(data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      await api.patch('/auth/password', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password changed successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not change password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        month: 'short',
        year: 'numeric',
      })
    : 'Recently';

  return (
    <Sidebar>
      <main className="profile-main">
        <section className="card profile-header-card animate-fade-up">
          <div className="profile-identity">
            <span
              className="avatar"
              style={{
                backgroundColor: avatarColor,
                width: 64,
                height: 64,
                fontSize: 22,
                border: '3px solid rgba(9,9,11,0.12)',
              }}
            >
              {initials}
            </span>
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.025em' }}>
                {user?.name || 'Developer'}
              </h1>
              <p
                style={{
                  fontSize: 13.5,
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 7,
                  marginTop: 3,
                }}
              >
                <Mail size={14} /> {user?.email}
              </p>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: 12,
                  color: 'var(--text-muted)',
                  marginTop: 6,
                }}
              >
                <Calendar size={12} /> Member since {memberSince}
              </span>
            </div>
          </div>

          <span className="badge badge-cyan">
            <ShieldCheck size={13} /> Authenticated Account
          </span>
        </section>

        <section className="kpi-strip animate-fade-up animate-delay-1" style={{ marginBottom: 0 }}>
          <div className="card kpi-card">
            <div className="kpi-icon" style={{ background: 'rgba(34,211,238,0.12)', color: '#22d3ee' }}>
              <Layers size={18} />
            </div>
            <div>
              <div className="kpi-value">{stats.total}</div>
              <div className="kpi-label">Total Sessions</div>
            </div>
          </div>
          <div className="card kpi-card">
            <div className="kpi-icon" style={{ background: 'rgba(99,102,241,0.14)', color: '#818cf8' }}>
              <Crown size={18} />
            </div>
            <div>
              <div className="kpi-value">{stats.hosted}</div>
              <div className="kpi-label">Rooms Hosted</div>
            </div>
          </div>
          <div className="card kpi-card">
            <div className="kpi-icon" style={{ background: 'rgba(52,211,153,0.12)', color: '#34d399' }}>
              <Bookmark size={18} />
            </div>
            <div>
              <div className="kpi-value">{stats.snapshots}</div>
              <div className="kpi-label">Saved Snapshots</div>
            </div>
          </div>
        </section>

        <section className="profile-forms-grid animate-fade-up animate-delay-2">
          <form className="card profile-form-card" onSubmit={handleSaveProfile}>
            <div>
              <h2
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <User size={17} color="#22d3ee" /> Profile Details
              </h2>
              <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 4 }}>
                Customize how your name and avatar appear in collaborative rooms.
              </p>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="prof-name">
                Display Name
              </label>
              <div className="input-wrap">
                <span className="input-icon">
                  <User size={15} />
                </span>
                <input
                  id="prof-name"
                  type="text"
                  className="input has-left-icon"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="prof-email">
                Email Address (read-only)
              </label>
              <div className="input-wrap">
                <span className="input-icon">
                  <Mail size={15} />
                </span>
                <input
                  id="prof-email"
                  type="email"
                  className="input has-left-icon"
                  style={{ opacity: 0.65, cursor: 'not-allowed' }}
                  value={user?.email || ''}
                  readOnly
                />
              </div>
            </div>

            <div className="input-group">
              <span className="input-label">Avatar Color</span>
              <div className="swatch-row">
                {AVATAR_SWATCHES.map((swatch) => {
                  const selected = avatarColor === swatch;
                  return (
                    <button
                      key={swatch}
                      type="button"
                      onClick={() => setAvatarColor(swatch)}
                      aria-label={`Select color ${swatch}`}
                      className={`swatch-btn ${selected ? 'selected' : ''}`}
                      style={{ backgroundColor: swatch }}
                    >
                      {selected && <Check size={14} color="#050811" strokeWidth={3} />}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ alignSelf: 'flex-start' }}
              disabled={savingProfile}
            >
              {savingProfile ? <span className="spinner" /> : <Save size={15} />}
              Save Profile
            </button>
          </form>

          <form className="card profile-form-card" onSubmit={handleChangePassword}>
            <div>
              <h2
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Lock size={17} color="#818cf8" /> Security &amp; Password
              </h2>
              <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 4 }}>
                Update your account password anytime (minimum 6 characters).
              </p>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="cur-pwd">
                Current Password
              </label>
              <div className="input-wrap">
                <span className="input-icon">
                  <Lock size={15} />
                </span>
                <input
                  id="cur-pwd"
                  type="password"
                  className="input has-left-icon"
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="new-pwd">
                New Password
              </label>
              <div className="input-wrap">
                <span className="input-icon">
                  <Lock size={15} />
                </span>
                <input
                  id="new-pwd"
                  type="password"
                  className="input has-left-icon"
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={6}
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="conf-pwd">
                Confirm New Password
              </label>
              <div className="input-wrap">
                <span className="input-icon">
                  <Lock size={15} />
                </span>
                <input
                  id="conf-pwd"
                  type="password"
                  className="input has-left-icon"
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-secondary"
              style={{ alignSelf: 'flex-start' }}
              disabled={savingPassword}
            >
              {savingPassword ? <span className="spinner" /> : <ShieldCheck size={15} />}
              Update Password
            </button>
          </form>
        </section>
      </main>
    </Sidebar>
  );
};

export default ProfilePage;
