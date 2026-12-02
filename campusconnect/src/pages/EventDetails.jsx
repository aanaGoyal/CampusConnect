import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getEvent, deleteEvent } from '../api';
import { useAuth } from '../AuthContext';
import './EventDetails.css';

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError('');

    getEvent(id)
      .then((data) => setEvent(data))
      .catch((err) => setError(err.message || 'Unable to load event.'))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    const confirmed = window.confirm(
      'Are you sure you want to delete this event? This action cannot be undone.'
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError('');
      await deleteEvent(id);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Unable to delete event.');
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <main className="cc-details-page">
        <div className="cc-details-message">
          <div className="cc-details-loader"></div>
          <p>Loading event details...</p>
        </div>
      </main>
    );
  }

  if (error && !event) {
    return (
      <main className="cc-details-page">
        <div className="cc-details-message cc-details-error">
          <span>!</span>
          <h2>Something went wrong</h2>
          <p role="alert">{error}</p>
          <Link to="/" className="cc-details-back-button">
            Back to events
          </Link>
        </div>
      </main>
    );
  }

  if (!event) return null;

  const availableSeats = Math.max(
    0,
    Number(event.seats) - Number(event.registered)
  );

  const fillPercentage = event.seats > 0
    ? Math.min(100, (Number(event.registered) / Number(event.seats)) * 100)
    : 0;

  return (
    <main className="cc-details-page">
      <div className="cc-details-container">

        <Link to="/" className="cc-details-back">
          <span>←</span> Back to events
        </Link>

        <article className="cc-details-card">

          <div className="cc-details-banner">
            <div className="cc-details-banner-content">
              <span className="cc-details-eyebrow">
                CAMPUSCONNECT EVENT
              </span>
              <span className="cc-details-category">
                {event.category}
              </span>
            </div>
            <div className="cc-details-decoration">✦</div>
          </div>

          <div className="cc-details-content">

            <h1>{event.title}</h1>

            <p className="cc-details-organiser">
              Organised by <strong>{event.club}</strong>
            </p>

            <div className="cc-details-divider"></div>

            <h2>Event Information</h2>

            <div className="cc-details-info-grid">

              <div className="cc-details-info-item">
                <div className="cc-details-info-icon">📅</div>
                <div>
                  <span>Event Date</span>
                  <strong>{event.date}</strong>
                </div>
              </div>

              <div className="cc-details-info-item">
                <div className="cc-details-info-icon">👥</div>
                <div>
                  <span>Registrations</span>
                  <strong>
                    {event.registered} / {event.seats}
                  </strong>
                </div>
              </div>

              <div className="cc-details-info-item">
                <div className="cc-details-info-icon">🎟️</div>
                <div>
                  <span>Available Seats</span>
                  <strong>{availableSeats}</strong>
                </div>
              </div>

              <div className="cc-details-info-item">
                <div className="cc-details-info-icon">🏷️</div>
                <div>
                  <span>Category</span>
                  <strong>{event.category}</strong>
                </div>
              </div>

            </div>

            <div className="cc-details-capacity">
              <div className="cc-details-capacity-heading">
                <strong>Registration Status</strong>
                <span>{Math.round(fillPercentage)}% filled</span>
              </div>

              <div className="cc-details-progress">
                <div
                  className="cc-details-progress-fill"
                  style={{ width: `${fillPercentage}%` }}
                ></div>
              </div>

              <p>
                {availableSeats > 0
                  ? `${availableSeats} seats are still available.`
                  : 'All seats have been filled.'}
              </p>
            </div>

            {error && (
              <p className="cc-details-inline-error" role="alert">
                {error}
              </p>
            )}

            {user?.role === 'admin' && (
              <div className="cc-details-admin">
                <div>
                  <strong>Admin Controls</strong>
                  <p>Manage this campus event.</p>
                </div>

                <button
                  className="cc-details-delete"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  {deleting ? 'Deleting...' : 'Delete Event'}
                </button>
              </div>
            )}

          </div>
        </article>

        <p className="cc-details-footer">
          Bringing campus communities together.
        </p>

      </div>
    </main>
  );
}