import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import ListingCard from '../components/ListingCard.jsx';

const TYPES = [
  { value: '', label: 'All' },
  { value: 'rent', label: 'Rent' },
  { value: 'resell', label: 'Resell' },
  { value: 'service', label: 'Services' },
];

export default function Browse() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [listings, setListings] = useState([]);
  const [status, setStatus] = useState('loading');
  const [query, setQuery] = useState(searchParams.get('q') || '');

  const type = searchParams.get('type') || '';
  const category = searchParams.get('category') || '';

  const filters = useMemo(
    () => ({ type, category, q: searchParams.get('q') || '' }),
    [type, category, searchParams]
  );

  useEffect(() => {
    setStatus('loading');
    api
      .listListings(filters)
      .then((data) => {
        setListings(data.listings);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, [filters]);

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    updateParam('q', query);
  }

  return (
    <section className="container">
      <div className="section-head">
        <div>
          <h2>Browse listings</h2>
          <p>{category ? `Category: ${category}` : 'Rentals, resale items and local services near you.'}</p>
        </div>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: 10 }}>
          <input
            className="search-input"
            placeholder="Search listings…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="btn btn-outline btn-sm" type="submit">Search</button>
        </form>
      </div>

      <div className="category-row">
        {TYPES.map((t) => (
          <button
            key={t.value}
            className={`chip ${type === t.value ? 'active' : ''}`}
            onClick={() => updateParam('type', t.value)}
          >
            {t.label}
          </button>
        ))}
        {category && (
          <button className="chip" onClick={() => updateParam('category', '')}>
            ✕ {category}
          </button>
        )}
      </div>

      {status === 'loading' && <div className="loading-row">Loading listings…</div>}
      {status === 'error' && (
        <div className="empty-state">
          <h3>Couldn't load listings</h3>
          <p>Make sure the Tappify API server is running.</p>
        </div>
      )}
      {status === 'ready' && listings.length === 0 && (
        <div className="empty-state">
          <h3>Nothing matches yet</h3>
          <p>Try a different filter, or be the first to list in this category.</p>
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
  );
}
