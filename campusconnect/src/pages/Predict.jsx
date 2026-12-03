import { useState, useEffect } from 'react';
import './Home.css';
import './Predict.css';

const ML_URL = import.meta.env.VITE_ML_URL || 'http://localhost:8000';

const emptyForm = { cgpa: '8.2', internships: '2', projects: '4', coding_score: '75' };

const fields = [
  { name: 'cgpa', label: 'CGPA', hint: '0 to 10', step: '0.1' },
  { name: 'internships', label: 'Internships', hint: 'Whole number' },
  { name: 'projects', label: 'Projects', hint: 'Whole number' },
  { name: 'coding_score', label: 'Coding score', hint: '0 to 100' },
];

// FastAPI sends validation errors as { detail: [ { loc: ['body', 'cgpa'], msg: '...' } ] }
function readError(data) {
  if (Array.isArray(data.detail)) {
    return data.detail
      .map((d) => `${d.loc[d.loc.length - 1]}: ${d.msg}`)
      .join(' | ');
  }
  return data.detail || 'Something went wrong';
}

// Retries when the server is still waking up (network error or 502/503/504)
async function fetchWithRetry(url, options, tries = 5) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, options);
      if ([502, 503, 504].includes(res.status) && i < tries - 1) {
        await new Promise((r) => setTimeout(r, 8000));
        continue;
      }
      return res;
    } catch (err) {
      if (i === tries - 1) throw err;
      await new Promise((r) => setTimeout(r, 8000));
    }
  }
}

export default function Predict() {
  const [form, setForm] = useState(emptyForm);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);

  // Wake up the ML server as soon as this page opens
  useEffect(() => {
    fetch(`${ML_URL}/docs`).catch(() => {});
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setResult(null);

    if (Object.values(form).some((v) => v === '')) {
      setError('Please fill every field');
      return;
    }

    setLoading(true);
    const slowTimer = setTimeout(() => setSlow(true), 4000);

    try {
      const res = await fetchWithRetry(`${ML_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cgpa: Number(form.cgpa),
          internships: Number(form.internships),
          projects: Number(form.projects),
          coding_score: Number(form.coding_score),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(readError(data));
      setResult(data);
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? `Could not reach the ML service. Is it running on ${ML_URL}?`
          : err.message
      );
    } finally {
      clearTimeout(slowTimer);
      setSlow(false);
      setLoading(false);
    }
  }

  const percent = result ? Math.round(result.placed_probability * 100) : 0;

  return (
    <main className="cc-page">
      <div className="cc-container">

        {/* HEADER */}
        <section className="cc-hero pr-hero">
          <div className="cc-hero-content">
            <span className="cc-overline">✳ PLAN AHEAD</span>
            <h1>
              Placement
              <br />
              <span>Predictor.</span>
            </h1>
            <p>
              Enter your academic profile and see an estimated placement
              chance in seconds.
            </p>
          </div>

          <div className="cc-hero-art" aria-hidden="true">
            <div className="cc-art-circle cc-art-one" />
            <div className="cc-art-circle cc-art-two" />
            <div className="cc-art-star">✳</div>
          </div>

          <div className="cc-hero-number">02 / PREDICT</div>
        </section>

        {/* NOTICE */}
        <div className="pr-notice">
          <span>!</span>
          <p>
            Demo only. The model is trained on made-up data. Never use a model
            like this to make real decisions about people.
          </p>
        </div>

        {/* FORM + RESULT */}
        <section className="pr-grid">
          <form className="pr-card" onSubmit={handleSubmit}>
            <span className="cc-section-label">YOUR PROFILE</span>
            <h2>Tell us about you<span>.</span></h2>

            <div className="pr-fields">
              {fields.map((f) => (
                <label className="pr-field" key={f.name}>
                  <span className="pr-field-top">
                    <strong>{f.label}</strong>
                    <small>{f.hint}</small>
                  </span>
                  <input
                    type="number"
                    step={f.step}
                    name={f.name}
                    value={form[f.name]}
                    onChange={handleChange}
                  />
                </label>
              ))}
            </div>

            <button type="submit" className="pr-submit" disabled={loading}>
              {loading ? 'Predicting...' : 'Predict'}
              {!loading && <span>↗</span>}
            </button>

            {loading && slow && (
              <p className="pr-hint">
                Waking up the server (free hosting sleeps when idle). This can
                take up to a minute...
              </p>
            )}

            {error && (
              <p role="alert" className="pr-error">
                {error}
              </p>
            )}
          </form>

          <aside className={result ? 'pr-card pr-result' : 'pr-card pr-result pr-result-empty'}>
            <span className="cc-section-label">YOUR RESULT</span>

            {result ? (
              <>
                <div className="pr-percent">{percent}<small>%</small></div>
                <h3>{result.label}</h3>
                <div className="pr-bar">
                  <div className="pr-bar-fill" style={{ width: `${percent}%` }} />
                </div>
                <p className="pr-meta">Answered by model {result.model_version}</p>
              </>
            ) : (
              <div className="pr-placeholder">
                <span>⌕</span>
                <h3>No prediction yet</h3>
                <p>Fill in your details and press Predict to see your result.</p>
              </div>
            )}
          </aside>
        </section>

        {/* FOOTER */}
        <footer className="cc-footer">
          <div className="cc-footer-brand">
            <span>✳</span> CampusConnect
          </div>
          <p>Discover. Participate. Connect.</p>
        </footer>

      </div>
    </main>
  );
}