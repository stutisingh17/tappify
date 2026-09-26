import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import VerifiedBadge from '../components/VerifiedBadge.jsx';

const TYPE_LABEL = { rent: 'For rent', resell: 'For resale', service: 'Service' };

export default function ListingDetail() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [status, setStatus] = useState('loading');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    api
      .getListing(id)
      .then((data) => {
        setListing(data.listing);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, [id]);

  async function handleDelete() {
    if (!window.confirm('Delete this listing? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await api.deleteListing(id, token);
      navigate('/profile');
    } catch (err) {
      alert(err.message);
      setDeleting(false);
    }
  }

  if (status === 'loading') return <div className="loading-row">Loading listing…</div>;
  if (status === 'error' || !listing) {
    return (
      <div className="container">
        <div className="empty-state">
          <h3>Listing not found</h3>
          <p>It may have been removed by its owner.</p>
          <Link to="/browse" className="btn btn-outline btn-sm">Back to browse</Link>
        </div>
      </div>
    );
  }

  const isOwner = user && listing.owner && user.id === listing.owner.id;

  return (
    <div className="container detail-layout">
      <div>
        <div className="detail-media">
          {listing.image ? (
            <img src={listing.image} alt={listing.title} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }} />
          ) : (
            <span>{listing.title.charAt(0)}</span>
          )}
        </div>

        <div style={{ marginTop: 28 }}>
          <span className="chip" style={{ cursor: 'default' }}>{TYPE_LABEL[listing.type]}</span>
          <span className="chip" style={{ cursor: 'default', marginLeft: 8 }}>{listing.category}</span>
          <h1 style={{ marginTop: 18, fontSize: '2rem' }}>{listing.title}</h1>
          <p>{listing.description}</p>
        </div>
      </div>

      <aside className="detail-sidebar">
        <div className="detail-price">
          ₹{listing.price.toLocaleString('en-IN')} <small style={{ fontSize: '0.9rem', color: 'var(--text-faint)' }}>{listing.priceUnit}</small>
        </div>
        <div style={{ color: 'var(--text-faint)', fontSize: '0.9rem' }}>{listing.location}</div>

        <div className="owner-row">
          <div className="avatar">{listing.owner?.name?.charAt(0).toUpperCase() || '?'}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600 }}>{listing.owner?.name || 'Tappify user'}</div>
            <VerifiedBadge verified={listing.owner?.verified} method={listing.owner?.verificationMethod} />
          </div>
        </div>

        {isOwner ? (
          <button className="btn btn-danger btn-block" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Deleting…' : 'Delete listing'}
          </button>
        ) : user ? (
          <a className="btn btn-primary btn-block" href={`mailto:${listing.owner?.email}?subject=${encodeURIComponent('About your Tappify listing: ' + listing.title)}`}>
            Contact {listing.owner?.name?.split(' ')[0] || 'owner'}
          </a>
        ) : (
          <Link className="btn btn-primary btn-block" to="/login" state={{ from: `/listings/${id}` }}>
            Log in to contact owner
          </Link>
        )}
      </aside>
    </div>
  );
}
