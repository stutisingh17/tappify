import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api.js';

const CATEGORIES = ['Tools', 'Electronics', 'Furniture', 'Vehicles', 'Home Services', 'Fashion', 'Other'];

export default function CreateListing() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    type: 'rent',
    category: 'Tools',
    price: '',
    priceUnit: 'per day',
    location: '',
    image: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { listing } = await api.createListing(form, token);
      navigate(`/listings/${listing.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="wide-form-card">
      <div className="section-head" style={{ marginTop: 40 }}>
        <div>
          <h2>Create a listing</h2>
          <p>Give it a clear title and honest details — verified listings get more responses.</p>
        </div>
      </div>

      {error && <div className="form-error">{error}</div>}

      <form onSubmit={handleSubmit} className="card" style={{ padding: 28 }}>
        <div className="field">
          <label htmlFor="title">Title</label>
          <input id="title" required value={form.title} onChange={(e) => set('title', e.target.value)} />
        </div>

        <div className="field">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            required
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
          />
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="type">Listing type</label>
            <select
              id="type"
              value={form.type}
              onChange={(e) => {
                const type = e.target.value;
                set('type', type);
                set('priceUnit', type === 'rent' ? 'per day' : type === 'service' ? 'per visit' : 'total');
              }}
            >
              <option value="rent">Rent out</option>
              <option value="resell">Resell</option>
              <option value="service">Offer a service</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="category">Category</label>
            <select id="category" value={form.category} onChange={(e) => set('category', e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="price">Price (₹)</label>
            <input
              id="price"
              type="number"
              min="0"
              required
              value={form.price}
              onChange={(e) => set('price', e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="priceUnit">Price unit</label>
            <input id="priceUnit" value={form.priceUnit} onChange={(e) => set('priceUnit', e.target.value)} />
          </div>
        </div>

        <div className="field">
          <label htmlFor="location">Location</label>
          <input
            id="location"
            placeholder="Neighbourhood, city"
            value={form.location}
            onChange={(e) => set('location', e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="image">Image URL (optional)</label>
          <input id="image" value={form.image} onChange={(e) => set('image', e.target.value)} />
        </div>

        <button className="btn btn-primary btn-block" disabled={submitting} type="submit">
          {submitting ? 'Publishing…' : 'Publish listing'}
        </button>
      </form>
    </div>
  );
}
