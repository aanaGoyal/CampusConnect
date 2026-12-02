
import { useState, useEffect, useCallback } from 'react';
import {
  getEvents,
  getMyRsvps,
  rsvpEvent,
  cancelRsvp,
} from '../api';
import { useAuth } from '../AuthContext';
import EventCard from '../components/EventCard';
import StatCard from '../components/StatCard';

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

  // Load events and the current user's registrations
  const loadData = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      }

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
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Register or cancel an event
  async function toggleRegister(id) {
    try {
      if (myIds.includes(id)) {
        await cancelRsvp(id);
      } else {
        await rsvpEvent(id);
      }

      await loadData(true);
    } catch (err) {
      alert(err.message || 'Unable to update your registration.');
    }
  }

  // Search and category filtering
  const filtered = events.filter((event) => {
    const matchesSearch = event.title
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const matchesCategory =
      category === 'All' || event.category === category;

    return matchesSearch && matchesCategory;
  });

  const registeredCount = myIds.length;

  // Loading state
  if (loading) {
    return (
      <main className="home-page">
        <div className="home-container">
          <div className="home-loading">
            <div className="home-spinner" />
            <h2>Getting things ready...</h2>
            <p>Finding exciting events happening on your campus.</p>
          </div>
        </div>

        <HomeStyles />
      </main>
    );
  }

  return (
    <main className="home-page">
      <div className="home-container">

        {/* Hero section */}
        <section className="home-hero">
          <div className="hero-content">
            <span className="hero-label">
              YOUR CAMPUS. YOUR COMMUNITY.
            </span>

            <h1>
              Discover what's
              <span> happening.</span>
            </h1>

            <p>
              Explore campus events, connect with your community,
              and never miss an opportunity to participate.
            </p>

            <a href="#events" className="hero-button">
              Explore events <span>→</span>
            </a>
          </div>

          <div className="hero-decoration" aria-hidden="true">
            <div className="hero-circle circle-one" />
            <div className="hero-circle circle-two" />
            <div className="hero-floating-card">
              <span className="floating-icon">✦</span>
              <div>
                <strong>Make it memorable</strong>
                <small>Your next campus experience awaits.</small>
              </div>
            </div>
          </div>
        </section>

        {/* Welcome message */}
        <section className="home-welcome">
          <div>
            <span className="section-eyebrow">YOUR DASHBOARD</span>
            <h2>
              {user
                ? `Welcome back${user.name ? `, ${user.name}` : ''}!`
                : 'Welcome to CampusConnect!'}
            </h2>
            <p>Here's what's happening around your campus.</p>
          </div>

          <button
            className="refresh-button"
            onClick={() => loadData(true)}
            disabled={refreshing}
          >
            <span className={refreshing ? 'refresh-icon spinning' : 'refresh-icon'}>
              ↻
            </span>
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </section>

        {/* Statistics */}
        <section className="home-stats">
          <StatCard label="Total events" value={events.length} />
          <StatCard label="Showing" value={filtered.length} />
          <StatCard label="My RSVPs" value={registeredCount} />
        </section>

        {/* Events section */}
        <section className="home-events" id="events">

          <div className="events-heading">
            <div>
              <span className="section-eyebrow">FIND YOUR NEXT EXPERIENCE</span>
              <h2>Explore events</h2>
              <p>Find something interesting and be part of the action.</p>
            </div>

            <span className="event-count">
              {filtered.length} {filtered.length === 1 ? 'event' : 'events'}
            </span>
          </div>

          {/* Search and filters */}
          <div className="home-controls">
            <div className="home-search">
              <span className="search-icon" aria-hidden="true">⌕</span>

              <input
                type="text"
                placeholder="Search events by title..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search events"
              />

              {search && (
                <button
                  type="button"
                  className="clear-search"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </div>

            <div className="home-categories" aria-label="Filter by category">
              {categories.map((item) => (
                <button
                  key={item}
                  className={
                    category === item
                      ? 'category-chip selected'
                      : 'category-chip'
                  }
                  onClick={() => setCategory(item)}
                  aria-pressed={category === item}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Error state */}
          {error ? (
            <div className="home-message error-message" role="alert">
              <span className="message-icon">!</span>
              <h3>Couldn't load events</h3>
              <p>{error}</p>
              <button onClick={() => loadData()}>
                Try again
              </button>
            </div>
          ) : filtered.length === 0 ? (

            /* Empty state */
            <div className="home-message empty-message">
              <span className="empty-icon">⌕</span>
              <h3>No events found</h3>
              <p>
                {search || category !== 'All'
                  ? 'Try changing your search or selecting another category.'
                  : 'There are no events available right now. Check back later!'}
              </p>

              {(search || category !== 'All') && (
                <button
                  onClick={() => {
                    setSearch('');
                    setCategory('All');
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (

            /* Event cards */
            <div className="home-event-grid">
              {filtered.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  isRegistered={myIds.includes(event.id)}
                  onToggle={user ? toggleRegister : null}
                />
              ))}
            </div>
          )}
        </section>

        {/* Footer note */}
        <footer className="home-footer">
          <span>✦</span>
          <p>Made for campus life. Made for connections.</p>
        </footer>
      </div>

      <HomeStyles />
    </main>
  );
}


// Styles are kept inside this component so you can update
// Home.jsx without needing a separate CSS file.
function HomeStyles() {
  return (
    <style>{`
      .home-page {
        min-height: 100vh;
        background: #f7f8fc;
        color: #20243a;
        padding: 38px 24px 20px;
      }

      .home-container {
        max-width: 1180px;
        margin: 0 auto;
      }

      .home-hero {
        min-height: 310px;
        position: relative;
        overflow: hidden;
        display: flex;
        align-items: center;
        padding: 48px 55px;
        border-radius: 24px;
        background: linear-gradient(120deg, #252b58, #4653a6 65%, #727de0);
        color: white;
        isolation: isolate;
      }

      .hero-content {
        max-width: 590px;
        position: relative;
        z-index: 2;
      }

      .hero-label, .section-eyebrow {
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 2px;
      }

      .hero-label {
        color: #c9d0ff;
      }

      .home-hero h1 {
        font-size: clamp(34px, 5vw, 52px);
        line-height: 1.12;
        margin: 17px 0;
        letter-spacing: -1.8px;
      }

      .home-hero h1 span {
        color: #b9c2ff;
      }

      .home-hero p {
        max-width: 490px;
        color: #e1e5ff;
        line-height: 1.7;
        font-size: 15px;
      }

      .hero-button {
        display: inline-flex;
        align-items: center;
        gap: 16px;
        margin-top: 18px;
        padding: 13px 21px;
        border-radius: 9px;
        background: white;
        color: #303b82;
        text-decoration: none;
        font-size: 14px;
        font-weight: 750;
        transition: transform .2s, box-shadow .2s;
      }

      .hero-button:hover {
        transform: translateY(-3px);
        box-shadow: 0 8px 22px #171d4a55;
      }

      .hero-button span {
        font-size: 20px;
      }

      .hero-decoration {
        position: absolute;
        inset: 0 0 0 auto;
        width: 43%;
        z-index: 1;
      }

      .hero-circle {
        position: absolute;
        border-radius: 50%;
        border: 1px solid #ffffff25;
      }

      .circle-one {
        width: 340px;
        height: 340px;
        right: 30px;
        top: -80px;
        background: #ffffff08;
      }

      .circle-two {
        width: 240px;
        height: 240px;
        right: 80px;
        top: -30px;
        background: #ffffff08;
      }

      .hero-floating-card {
        position: absolute;
        right: 35px;
        bottom: 45px;
        display: flex;
        align-items: center;
        gap: 13px;
        padding: 16px 19px;
        border: 1px solid #ffffff30;
        border-radius: 13px;
        background: #ffffff18;
        backdrop-filter: blur(12px);
      }

      .floating-icon {
        font-size: 25px;
        color: #e1d7ff;
      }

      .hero-floating-card strong,
      .hero-floating-card small {
        display: block;
      }

      .hero-floating-card strong {
        font-size: 13px;
      }

      .hero-floating-card small {
        margin-top: 5px;
        color: #e1e5ff;
        font-size: 11px;
      }

      .home-welcome {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        margin: 43px 0 22px;
      }

      .section-eyebrow {
        color: #737cae;
      }

      .home-welcome h2,
      .events-heading h2 {
        margin: 7px 0;
        font-size: 25px;
        letter-spacing: -.6px;
      }

      .home-welcome p,
      .events-heading p {
        margin: 0;
        color: #85899d;
        font-size: 14px;
      }

      .refresh-button {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 15px;
        border: 1px solid #e3e5f0;
        border-radius: 9px;
        background: white;
        color: #414a83;
        font-size: 13px;
        font-weight: 650;
        cursor: pointer;
      }

      .refresh-button:disabled {
        opacity: .6;
        cursor: wait;
      }

      .refresh-icon {
        font-size: 19px;
      }

      .spinning {
        display: inline-block;
        animation: home-spin 1s linear infinite;
      }

      @keyframes home-spin {
        to { transform: rotate(360deg); }
      }

      .home-stats {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 18px;
        margin-bottom: 52px;
      }

      .home-events {
        scroll-margin-top: 25px;
      }

      .events-heading {
        display: flex;
        align-items: end;
        justify-content: space-between;
        gap: 15px;
        margin-bottom: 24px;
      }

      .events-heading h2 {
        font-size: 29px;
      }

      .event-count {
        padding: 8px 13px;
        border-radius: 20px;
        background: #e9ebfb;
        color: #48539c;
        font-size: 12px;
        font-weight: 750;
        white-space: nowrap;
      }

      .home-controls {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 16px;
        margin-bottom: 27px;
      }

      .home-search {
        display: flex;
        align-items: center;
        gap: 10px;
        flex: 1;
        max-width: 440px;
        min-width: 220px;
        padding: 0 14px;
        border: 1px solid #e5e6ef;
        border-radius: 10px;
        background: white;
        transition: border-color .2s, box-shadow .2s;
      }

      .home-search:focus-within {
        border-color: #747fce;
        box-shadow: 0 0 0 3px #747fce18;
      }

      .search-icon {
        color: #8288a4;
        font-size: 25px;
      }

      .home-search input {
        width: 100%;
        min-width: 0;
        padding: 13px 0;
        border: none;
        outline: none;
        background: transparent;
        color: #292d45;
        font-size: 13px;
      }

      .clear-search {
        border: none;
        background: transparent;
        color: #85899d;
        font-size: 21px;
        cursor: pointer;
      }

      .home-categories {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
      }

      .category-chip {
        padding: 10px 16px;
        border: 1px solid #e5e6ef;
        border-radius: 22px;
        background: white;
        color: #777d94;
        font-size: 12px;
        font-weight: 650;
        cursor: pointer;
        transition: all .2s;
      }

      .category-chip:hover {
        border-color: #8c95d8;
        color: #4653a6;
      }

      .category-chip.selected {
        border-color: #4653a6;
        background: #4653a6;
        color: white;
      }

      .home-event-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 22px;
        align-items: stretch;
      }

      .home-message {
        padding: 55px 20px;
        border: 1px dashed #d9dced;
        border-radius: 16px;
        background: white;
        text-align: center;
      }

      .home-message h3 {
        margin: 13px 0 7px;
        font-size: 19px;
      }

      .home-message p {
        max-width: 430px;
        margin: 0 auto;
        color: #85899d;
        font-size: 13px;
        line-height: 1.6;
      }

      .empty-icon, .message-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 48px;
        height: 48px;
        border-radius: 50%;
        background: #eef0ff;
        color: #5965b5;
        font-size: 25px;
      }

      .message-icon {
        background: #fff0f0;
        color: #d44e4e;
      }

      .home-message button {
        margin-top: 18px;
        padding: 10px 17px;
        border: none;
        border-radius: 8px;
        background: #4653a6;
        color: white;
        font-weight: 650;
        cursor: pointer;
      }

      .home-loading {
        min-height: 65vh;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
      }

      .home-spinner {
        width: 39px;
        height: 39px;
        border: 4px solid #e1e4f5;
        border-top-color: #4653a6;
        border-radius: 50%;
        animation: home-spin .8s linear infinite;
      }

      .home-loading h2 {
        margin: 20px 0 5px;
        font-size: 20px;
      }

      .home-loading p {
        color: #85899d;
        font-size: 13px;
      }

      .home-footer {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 9px;
        margin-top: 65px;
        padding: 20px 0;
        border-top: 1px solid #e8e9f0;
        color: #9296a8;
        font-size: 12px;
      }

      .home-footer span {
        color: #6572c4;
      }

      @media (max-width: 900px) {
        .home-event-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .hero-decoration {
          opacity: .55;
        }
      }

      @media (max-width: 600px) {
        .home-page {
          padding: 18px 14px;
        }

        .home-hero {
          min-height: 300px;
          padding: 32px 24px;
          border-radius: 17px;
        }

        .home-hero h1 {
          font-size: 36px;
        }

        .hero-decoration {
          opacity: .22;
        }

        .hero-floating-card {
          display: none;
        }

        .home-welcome {
          align-items: flex-start;
          margin-top: 32px;
        }

        .home-welcome h2 {
          font-size: 21px;
        }

        .refresh-button {
          padding: 9px;
          font-size: 0;
        }

        .refresh-icon {
          font-size: 20px;
        }

        .home-stats {
          grid-template-columns: 1fr;
          gap: 12px;
          margin-bottom: 40px;
        }

        .events-heading {
          align-items: flex-start;
          flex-direction: column;
        }

        .home-controls {
          align-items: stretch;
        }

        .home-search {
          max-width: none;
        }

        .home-categories {
          gap: 6px;
        }

        .category-chip {
          padding: 9px 13px;
        }

        .home-event-grid {
          grid-template-columns: 1fr;
          gap: 16px;
        }

        .home-footer {
          margin-top: 40px;
          text-align: center;
        }
      }
    `}</style>
  );
}
