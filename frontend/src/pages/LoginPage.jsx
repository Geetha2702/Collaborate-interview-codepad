import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Users,
  Terminal,
  History,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import SyncRoundLogo from '../components/SyncRoundLogo';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);

    try {
      await login(email.trim(), password);
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to reach the server. Please make sure the backend and MongoDB are running.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page bg-grid">
      <Navbar />
      <main className="auth-split">
        <div className="auth-showcase animate-fade-up">
          <div style={{ marginBottom: 20 }}>
            <SyncRoundLogo iconSize={44} fontSize={24} showTagline theme="light" />
          </div>
          <span className="badge badge-cyan">
            <span className="live-dot" /> Live Collaborative IDE
          </span>
          <h2>
            Back to your <span className="gradient-text">interview desk.</span>
          </h2>
          <p>
            Pick up right where you left off with synced code rooms, shared notes, timers, and saved
            session snapshots.
          </p>

          <div className="auth-perks">
            <div className="auth-perk">
              <div className="auth-perk-icon">
                <Users size={16} />
              </div>
              <div>
                <h4>Zero-latency room sync</h4>
                <p>Pair-program in real time with live presence indicators.</p>
              </div>
            </div>
            <div className="auth-perk">
              <div className="auth-perk-icon">
                <Terminal size={16} />
              </div>
              <div>
                <h4>9 languages ready to run</h4>
                <p>Python, Java, C++, JS, C, Rust, C#, PHP &amp; Ruby via Judge0.</p>
              </div>
            </div>
            <div className="auth-perk">
              <div className="auth-perk-icon">
                <History size={16} />
              </div>
              <div>
                <h4>Every session archived</h4>
                <p>Revisit code snapshots and notes from past interviews.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card auth-card animate-fade-up animate-delay-1">
          <div className="auth-header">
            <h1>Welcome back</h1>
            <p>Sign in to manage and join your interview rooms.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {error && (
              <div className="auth-error" role="alert">
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{error}</span>
              </div>
            )}

            <div className="input-group">
              <label className="input-label" htmlFor="login-email">
                Email address
              </label>
              <div className="input-wrap">
                <span className="input-icon">
                  <Mail size={16} />
                </span>
                <input
                  id="login-email"
                  type="email"
                  className="input has-left-icon"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="login-password">
                Password
              </label>
              <div className="input-wrap">
                <span className="input-icon">
                  <Lock size={16} />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input has-left-icon has-right-action"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="login-confirm-password">
                Confirm password
              </label>
              <div className="input-wrap">
                <span className="input-icon">
                  <Lock size={16} />
                </span>
                <input
                  id="login-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="input has-left-icon has-right-action"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setShowConfirmPassword((s) => !s)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {confirmPassword && confirmPassword !== password && (
                <span style={{ fontSize: 11.5, color: 'var(--danger)' }}>
                  Passwords do not match.
                </span>
              )}
              {confirmPassword && confirmPassword === password && (
                <span style={{ fontSize: 11.5, color: 'var(--success)' }}>
                  Passwords match.
                </span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={submitting}
              style={{ marginTop: 4 }}
            >
              {submitting ? (
                <>
                  <span className="spinner" /> Signing in...
                </>
              ) : (
                <>
                  Sign In <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="auth-divider">New to SyncRound?</div>

          <p className="auth-footer">
            <Link to="/register">Create a free account →</Link>
          </p>
        </div>
      </main>
      <footer className="landing-footer">
        <strong style={{ color: '#fdf6f7' }}>Sync</strong>
        <strong style={{ color: '#dd8c96' }}>Round</strong> · Collaborative Coding &amp; Interviews
      </footer>
    </div>
  );
};

export default LoginPage;
