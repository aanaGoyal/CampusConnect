
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <main className="cc-auth-page">
      <div className="cc-auth-decoration cc-auth-decoration-one" />
      <div className="cc-auth-decoration cc-auth-decoration-two" />

      <section className="cc-auth-card">
        <div className="cc-auth-top">
          <div className="cc-auth-logo">C</div>
          <span>Campus<span>Connect</span></span>
        </div>

        <div className="cc-auth-heading">
          <span className="cc-auth-eyebrow">YOUR CAMPUS, YOUR WORLD</span>
          <h1>Welcome back! <span>✦</span></h1>
          <p>Sign in and pick up where your campus journey left off.</p>
        </div>

        <form className="cc-auth-form" onSubmit={handleSubmit}>
          <div className="cc-auth-field">
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="cc-auth-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <p role="alert" className="cc-auth-error">
              {error}
            </p>
          )}

          <button type="submit" disabled={saving}>
            {saving ? 'Signing in...' : 'Sign in to CampusConnect'}
            {!saving && <span>→</span>}
          </button>
        </form>

        <div className="cc-auth-divider">
          <span>NEW TO CAMPUSCONNECT?</span>
        </div>

        <p className="cc-auth-switch">
          Don't have an account?
          <Link to="/register"> Create one</Link>
        </p>

        <div className="cc-auth-bottom">
          <span>✳</span> Discover. Connect. Experience.
        </div>
      </section>
    </main>
  );
}
