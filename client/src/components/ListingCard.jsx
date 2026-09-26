import { Link } from 'react-router-dom';
import VerifiedBadge from './VerifiedBadge.jsx';

const TYPE_LABEL = { rent: 'For rent', resell: 'For resale', service: 'Service' };
const TYPE_ICON = { rent: '⟲', resell: '↔', service: '✦' };

export default function ListingCard({ listing }) {
  return (
    <Link to={`/listings/${listing.id}`} className="card">
      <div className="card-media">
        {listing.image ? (
          <img src={listing.image} alt={listing.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <span>{TYPE_ICON[listing.type]}</span>
        )}
        <span className="card-type">{TYPE_LABEL[listing.type]}</span>
      </div>
      <div className="card-body">
        <h3>{listing.title}</h3>
        <p className="card-desc">{listing.description}</p>
        <div className="card-meta">
          <span className="card-price">
            ₹{listing.price.toLocaleString('en-IN')} <small>{listing.priceUnit}</small>
          </span>
          <span className="card-owner">
            {listing.owner?.verified ? <VerifiedBadge verified size="sm" method={listing.owner.verificationMethod} /> : listing.location}
          </span>
        </div>
      </div>
    </Link>
  );
}
