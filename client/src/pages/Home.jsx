import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import ListingCard from '../components/ListingCard.jsx';

const CATEGORIES = ['Tools', 'Electronics', 'Furniture', 'Vehicles', 'Home Services', 'Fashion'];

export default function Home() {
  const [listings, setListings] = useState([]);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    api
      .listListings()
      .then((data) => {
        setListings(data.listings.slice(0, 6));
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, []);

  return (
    <>
      <section className="hero container">
        <div>
          <div className="hero-eyebrow">A verified marketplace for your neighbourhood</div>
          <h1>
            Rent, resell and hire<br /><span className="accent">without the guesswork.</span>
          </h1>
          <p>
            Tappify pairs every listing with a real identity — checked through DigiLocker or GST —
            so borrowing a drill, buying a used desk or booking a local technician feels as safe
            as dealing with someone you already trust.
          </p>
          <div className="hero-actions">
            <Link to="/browse" className="btn btn-primary">Browse listings</Link>
            <Link to="/signup" className="btn btn-outline">Get DigiVerified</Link>
          </div>
          <div className="hero-stats">
            <div className="hero-stat">
              <span className="num">₹29B+</span>
              <span className="label">India's second-hand market</span>
            </div>
            <div className="hero-stat">
              <span className="num">70%</span>
              <span className="label">of it still unorganized</span>
            </div>
            <div className="hero-stat">
              <span className="num">3</span>
              <span className="label">ways to trade: rent, resell, hire</span>
            </div>
          </div>
        </div>

        <div className="hero-panel">
          <div className="hero-panel-row">
            <div className="swatch" />
            <div className="meta">
              <strong>Cordless drill, 2 batteries</strong>
              <span>₹150/day · Kothrud, Pune</span>
            </div>
          </div>
          <div className="hero-panel-row">
            <div className="swatch" style={{ background: 'linear-gradient(135deg, #7fa66b, #c7a445)' }} />
            <div className="meta">
              <strong>AC deep cleaning visit</strong>
              <span>₹599 · Verified technician</span>
            </div>
          </div>
          <div className="hero-panel-row">
            <div className="swatch" style={{ background: 'linear-gradient(135deg, #b9694a, #e8c468)' }} />
            <div className="meta">
              <strong>Study table, solid wood</strong>
              <span>₹2,200 · Baner, Pune</span>
            </div>
          </div>
        </div>
      </section>

      <section className="container">
        <div className="section-head">
          <div>
            <h2>Browse by category</h2>
            <p>Whatever you need this week, someone nearby probably has it.</p>
          </div>
        </div>
        <div className="category-row">
          {CATEGORIES.map((c) => (
            <Link key={c} to={`/browse?category=${encodeURIComponent(c)}`} className="chip">
              {c}
            </Link>
          ))}
        </div>

        <div className="section-head">
          <div>
            <h2>Recently listed</h2>
            <p>Fresh listings from verified and new members alike.</p>
          </div>
          <Link to="/browse" className="btn btn-outline btn-sm">View all</Link>
        </div>

        {status === 'loading' && <div className="loading-row">Loading listings…</div>}
        {status === 'error' && (
          <div className="empty-state">
            <h3>Couldn't load listings</h3>
            <p>Make sure the Tappify API server is running on its configured port.</p>
          </div>
        )}
        {status === 'ready' && listings.length === 0 && (
          <div className="empty-state">
            <h3>No listings yet</h3>
            <p>Be the first to list something in your area.</p>
            <Link to="/listings/new" className="btn btn-primary btn-sm">Create a listing</Link>
          </div>
        )}
        {status === 'ready' && listings.length > 0 && (
          <div className="grid">
            {listings.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        )}
      </section>

      <section className="container">
        <div className="section-head">
          <div>
            <h2>How the DigiVerified badge works</h2>
            <p>Trust, made visible on every profile and listing.</p>
          </div>
        </div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
          <div className="card" style={{ padding: 20 }}>
            <h3>1. Verify once</h3>
            <p>Individuals confirm identity through DigiLocker; small businesses verify their GSTIN.</p>
          </div>
          <div className="card" style={{ padding: 20 }}>
            <h3>2. Badge appears everywhere</h3>
            <p>Your profile and every listing you post carries the DigiVerified mark automatically.</p>
          </div>
          <div className="card" style={{ padding: 20 }}>
            <h3>3. Trade with confidence</h3>
            <p>Buyers and renters can filter for verified sellers before they ever message someone.</p>
          </div>
        </div>
      </section>
    </>
  );
}
