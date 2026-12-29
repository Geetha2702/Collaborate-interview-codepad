import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import SyncRoundLogo from '../components/SyncRoundLogo';
import { useAuth } from '../context/AuthContext';

const getPasswordStrength = (pwd) => {
  if (!pwd) return { score: 0, label: '', color: '' };
  let score = 0;
  if (pwd.length >= 6) score += 1;
  if (pwd.length >= 10) score += 1;
  if (/[A-Z]/.test(pwd) && /[0-9]/.test(pwd)) score += 1;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

  const map = [
    { label: 'Too short', color: '#f87171' },
    { label: 'Weak', color: '#f87171' },
    { label: 'Fair', color: '#fbbf24' },
    { label: 'Good', color: '#38bdf8' },
    { label: 'Strong', color: '#34d399' },
  ];
  return { score, ...map[score] };
};

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('interviewer');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password, role);
      toast.success('Account created! Welcome to SyncRound.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Registration failed. Please make sure the backend and MongoDB are running.'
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
          <span className="badge badge-indigo">
            <Sparkles size={12} /> Free Developer Workspace
          </span>
          <h2>
            Launch your first <span className="gradient-text">live code room.</span>
          </h2>
          <p>
            Build a smooth interview experience with a VS Code-powered editor, instant execution,
            and shared problem notes — ready in under a minute.
          </p>

          <div className="auth-perks">
            <div className="auth-perk">
              <div className="auth-perk-icon">
                <Clock size={16} />
              </div>
              <div>
                <h4>Set up in 30 seconds</h4>
                <p>No complex config — just create a room and share the link.</p>
              </div>
            </div>
            <div className="auth-perk">
              <div className="auth-perk-icon">
                <ShieldCheck size={16} />
              </div>
              <div>
                <h4>Private &amp; secured</h4>
                <p>Passwords are hashed with bcrypt and protected via JWT.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card auth-card animate-fade-up animate-delay-1">
          <div className="auth-header">
            <h1>Create your account</h1>
            <p>Start running live collaborative coding interviews.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {error && (
              <div className="auth-error" role="alert">
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{error}</span>
              </div>
            )}

            <div className="input-group">
              <label className="input-label" htmlFor="reg-name">
                Full name
              </label>
              <div className="input-wrap">
                <span className="input-icon">
                  <User size={16} />
                </span>
                <input
                  id="reg-name"
                  type="text"
                  className="input has-left-icon"
                  placeholder="Alex Johnson"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                  autoFocus
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="reg-email">
                Email address
              </label>
              <div className="input-wrap">
                <span className="input-icon">
                  <Mail size={16} />
                </span>
                <input
                  id="reg-email"
                  type="email"
                  className="input has-left-icon"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <span className="input-label">Your Role</span>
              <div className="chip-row">
                <button
                  type="button"
                  className={`select-chip ${role === 'interviewer' ? 'active' : ''}`}
                  onClick={() => setRole('interviewer')}
                >
                  Interviewer / HR
                </button>
                <button
                  type="button"
                  className={`select-chip ${role === 'candidate' ? 'active' : ''}`}
                  onClick={() => setRole('candidate')}
                >
                  Candidate
                </button>
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="reg-password">
                Password
              </label>
              <div className="input-wrap">
                <span className="input-icon">
                  <Lock size={16} />
                </span>
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input has-left-icon has-right-action"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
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
              {password && (
                <div className="strength-meter">
                  <div className="strength-bars">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className="strength-bar"
                        style={{
                          background:
                            strength.score >= level
                              ? strength.color
                              : 'rgba(9, 9, 11, 0.1)',
                        }}
                      />
                    ))}
                  </div>
                  <span className="strength-label" style={{ color: strength.color }}>
                    Strength: {strength.label}
                  </span>
                </div>
              )}
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="reg-confirm">
                Confirm password
              </label>
              <div className="input-wrap">
                <span className="input-icon">
                  <Lock size={16} />
                </span>
                <input
                  id="reg-confirm"
                  type={showPassword ? 'text' : 'password'}
                  className="input has-left-icon"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={submitting}
              style={{ marginTop: 4 }}
            >
              {submitting ? (
                <>
                  <span className="spinner" /> Creating account...
                </>
              ) : (
                <>
                  Create Account <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="auth-divider">Already registered?</div>

          <p className="auth-footer">
            <Link to="/login">Sign in to your account →</Link>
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

export default RegisterPage;
