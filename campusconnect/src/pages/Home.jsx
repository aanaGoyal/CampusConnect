
import { useState, useEffect, useCallback } from 'react';
import {
  getEvents,
  getMyRsvps,
  rsvpEvent,
  cancelRsvp,
} from '../api';
import { useAuth } from '../AuthContext';
import EventCard from '../components/EventCard';
import './Home.css';


const categories = ['All', 'Tech', 'Cultural', 'Sports'];

export default function Home() {
  const { user } = useAuth();

  const [events, setEvents] = useState([]);
  const [myIds, setMyIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async (refresh = false) => {
    try {
      if (refresh) setRefreshing(true);

      const eventList = await getEvents();
      setEvents(eventList);

      if (user) {
        const mine = await getMyRsvps();
        setMyIds(mine.map((event) => event.id));
      } else {
        setMyIds([]);
      }

      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load events.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function toggleRegister(id) {
    try {
      if (myIds.includes(id)) {
        await cancelRsvp(id);
      } else {
        await rsvpEvent(id);
      }

      await loadData(true);
    } catch (err) {
      alert(err.message || 'Unable to update registration.');
    }
  }

  const filtered = events.filter((event) => {
    const matchesSearch = event.title
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const matchesCategory =
      category === 'All' || event.category === category;

    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <main className="cc-page">
        <div className="cc-loading">
          <div className="cc-loader" />
          <h2>Preparing your campus experience</h2>
          <p>Finding events for you...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="cc-page">
      <div className="cc-container">

        {/* HERO */}
        <section className="cc-hero">
          <div className="cc-hero-content">
            <span className="cc-overline">
              ✳ THE CAMPUS EXPERIENCE STARTS HERE
            </span>

            <h1>
              More than a campus.
              <br />
              <span>It's a community.</span>
            </h1>

            <p>
              Discover events, meet people, explore your interests
              and make every campus moment count.
            </p>

            <a href="#discover" className="cc-primary-button">
              Discover events <span>↗</span>
            </a>
          </div>

          <div className="cc-hero-art" aria-hidden="true">
            <div className="cc-art-circle cc-art-one" />
            <div className="cc-art-circle cc-art-two" />
            <div className="cc-art-star">✳</div>
            <div className="cc-art-note">
              <span>YOUR NEXT CHAPTER</span>
              <strong>Starts here.</strong>
            </div>
          </div>

          <div className="cc-hero-number">01 / CONNECT</div>
        </section>

        {/* WELCOME */}
        <section className="cc-welcome">
          <div>
            <span className="cc-section-label">YOUR SPACE</span>
            <h2>
              {user
                ? `Hello${user.name ? `, ${user.name}` : ''} 👋`
                : 'Welcome to CampusConnect'}
            </h2>
            <p>Your campus has plenty happening. Let's explore.</p>
          </div>

          <button
            className="cc-refresh"
            onClick={() => loadData(true)}
            disabled={refreshing}
          >
            <span className={refreshing ? 'cc-spin' : ''}>↻</span>
            {refreshing ? 'Updating' : 'Refresh'}
          </button>
        </section>

        {/* STATS */}
        <section className="cc-stats">
          <div className="cc-stat-card">
            <div className="cc-stat-top">
              <span>Total events</span>
              <span className="cc-stat-icon">✳</span>
            </div>
            <strong>{events.length}</strong>
            <small>Events on your campus</small>
          </div>

          <div className="cc-stat-card cc-stat-highlight">
            <div className="cc-stat-top">
              <span>My registrations</span>
              <span className="cc-stat-icon">✓</span>
            </div>
            <strong>{myIds.length}</strong>
            <small>Events you're part of</small>
          </div>

          <div className="cc-stat-card">
            <div className="cc-stat-top">
              <span>Discovering</span>
              <span className="cc-stat-icon">⌕</span>
            </div>
            <strong>{filtered.length}</strong>
            <small>Events matching your filters</small>
          </div>
        </section>

        {/* DISCOVER */}
        <section className="cc-discover" id="discover">
          <div className="cc-discover-heading">
            <div>
              <span className="cc-section-label">FIND YOUR NEXT EXPERIENCE</span>
              <h2>Explore what's happening<span>.</span></h2>
              <p>Something exciting might be just around the corner.</p>
            </div>

            <span className="cc-result-count">
              {filtered.length} {filtered.length === 1 ? 'event' : 'events'}
            </span>
          </div>

          {/* SEARCH */}
          <div className="cc-toolbar">
            <div className="cc-search">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search for an event..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search events"
              />

              {search && (
                <button
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </div>

            <div className="cc-filters">
              {categories.map((item) => (
                <button
                  key={item}
                  onClick={() => setCategory(item)}
                  className={
                    category === item
                      ? 'cc-filter active'
                      : 'cc-filter'
                  }
                  aria-pressed={category === item}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* ERROR */}
          {error ? (
            <div className="cc-empty">
              <span>!</span>
              <h3>Something went wrong</h3>
              <p>{error}</p>
              <button onClick={() => loadData()}>Try again</button>
            </div>
          ) : filtered.length === 0 ? (

            /* EMPTY */
            <div className="cc-empty">
              <span>⌕</span>
              <h3>No events found</h3>
              <p>
                {search || category !== 'All'
                  ? 'Try another search or category.'
                  : 'No events are available right now. Check back soon!'}
              </p>

              {(search || category !== 'All') && (
                <button
                  onClick={() => {
                    setSearch('');
                    setCategory('All');
                  }}
                >
                  Reset filters
                </button>
              )}
            </div>
          ) : (

            /* EVENTS */
            <div className="cc-event-grid">
              {filtered.map((event) => (
                <div className="cc-event-wrapper" key={event.id}>
                  <EventCard
                    event={event}
                    isRegistered={myIds.includes(event.id)}
                    onToggle={user ? toggleRegister : null}
                  />
                </div>
              ))}
            </div>
          )}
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
