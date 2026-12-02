import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createEvent } from '../api';
import './CreateEvent.css';

const emptyForm = {
  title: '',
  club: '',
  category: 'Tech',
  date: '',
  seats: ''
};

export default function CreateEvent() {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (
      !form.title.trim() ||
      !form.club.trim() ||
      !form.date ||
      !form.seats ||
      Number(form.seats) <= 0
    ) {
      setError('Please fill all fields. Seats must be more than 0.');
      return;
    }

    try {
      setSaving(true);
      setError('');

      await createEvent({
        ...form,
        title: form.title.trim(),
        club: form.club.trim(),
        seats: Number(form.seats),
        registered: 0
      });

      navigate('/');
    } catch (err) {
      setError(err.message || 'Unable to create event.');
      setSaving(false);
    }
  }

  return (
    <main className="cc-create-page">
      <div className="cc-create-container">

        <div className="cc-create-heading">
          <span className="cc-create-eyebrow">CAMPUSCONNECT</span>
          <h1>Create an Event</h1>
          <p>Bring your campus community together. Share something exciting!</p>
        </div>

        <div className="cc-create-card">
          <div className="cc-create-card-header">
            <div className="cc-create-icon">✦</div>
            <div>
              <h2>Event Details</h2>
              <p>Fill in the details to publish your event.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="cc-create-form">

            <label>
              Event Title
              <input
                type="text"
                name="title"
                placeholder="e.g. Annual Tech Fest"
                value={form.title}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Organising Club
              <input
                type="text"
                name="club"
                placeholder="e.g. Coding Club"
                value={form.club}
                onChange={handleChange}
                required
              />
            </label>

            <div className="cc-create-row">
              <label>
                Category
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                >
                  <option>Tech</option>
                  <option>Cultural</option>
                  <option>Sports</option>
                </select>
              </label>

              <label>
                Event Date
                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>

            <label>
              Total Available Seats
              <input
                type="number"
                name="seats"
                placeholder="e.g. 100"
                min="1"
                step="1"
                value={form.seats}
                onChange={handleChange}
                required
              />
            </label>

            {error && (
              <p className="cc-create-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="cc-create-submit"
              disabled={saving}
            >
              {saving ? 'Creating Event...' : 'Create Event →'}
            </button>

            <button
              type="button"
              className="cc-create-cancel"
              onClick={() => navigate('/')}
              disabled={saving}
            >
              Cancel
            </button>

          </form>
        </div>

        <p className="cc-create-footer">
          Made for students, clubs, and campus communities.
        </p>

      </div>
    </main>
  );
}