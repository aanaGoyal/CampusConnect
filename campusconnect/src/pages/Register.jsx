
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      await register(name, email, password);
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

      <section className="cc-auth-card cc-register-card">
        <div className="cc-auth-top">
          <div className="cc-auth-logo">C</div>
          <span>Campus<span>Connect</span></span>
        </div>

        <div className="cc-auth-heading">
          <span className="cc-auth-eyebrow">BECOME PART OF SOMETHING BIG</span>
          <h1>Let's get started! <span>✦</span></h1>
          <p>Create your account and make the most of your campus life.</p>
        </div>

        <form className="cc-auth-form" onSubmit={handleSubmit}>
          <div className="cc-auth-field">
            <label htmlFor="register-name">Full name</label>
            <input
              id="register-name"
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
            />
          </div>

          <div className="cc-auth-field">
            <label htmlFor="register-email">Email address</label>
            <input
              id="register-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="cc-auth-field">
            <label htmlFor="register-password">Password</label>
            <input
              id="register-password"
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
            <span className="cc-auth-hint">
              Use at least 8 characters.
            </span>
          </div>

          {error && (
            <p role="alert" className="cc-auth-error">
              {error}
            </p>
          )}

          <button type="submit" disabled={saving}>
            {saving ? 'Creating account...' : 'Create my account'}
            {!saving && <span>→</span>}
          </button>
        </form>

        <div className="cc-auth-divider">
          <span>ALREADY A MEMBER?</span>
        </div>

        <p className="cc-auth-switch">
          Already have an account?
          <Link to="/login"> Sign in</Link>
        </p>

        <div className="cc-auth-bottom">
          <span>✳</span> Discover. Connect. Experience.
        </div>
      </section>
    </main>
  );
}
