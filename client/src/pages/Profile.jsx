import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api.js';
import VerifiedBadge from '../components/VerifiedBadge.jsx';
import ListingCard from '../components/ListingCard.jsx';

export default function Profile() {
  const { user, token, setUser } = useAuth();
  const [listings, setListings] = useState([]);
  const [status, setStatus] = useState('loading');

  const [method, setMethod] = useState('aadhaar');
  const [documentId, setDocumentId] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState('');
  const [verifyMessage, setVerifyMessage] = useState('');

  useEffect(() => {
    api
      .myListings(token)
      .then((data) => {
        setListings(data.listings);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, [token]);

  async function handleVerify(e) {
    e.preventDefault();
    setVerifyError('');
    setVerifyMessage('');
    setVerifying(true);
    try {
      const data = await api.verify({ method, documentId }, token);
      setUser(data.user);
      setVerifyMessage(data.message);
      setDocumentId('');
    } catch (err) {
      setVerifyError(err.message);
    } finally {
      setVerifying(false);
    }
  }

  if (!user) return null;

  return (
    <div className="container">
      <div className="profile-header">
        <div className="avatar">{user.name.charAt(0).toUpperCase()}</div>
        <div>
          <h2 style={{ margin: 0 }}>{user.name}</h2>
          <p style={{ margin: '4px 0 0' }}>{user.email} {user.city ? `· ${user.city}` : ''}</p>
          <div style={{ marginTop: 8 }}>
            <VerifiedBadge verified={user.verified} method={user.verificationMethod} />
          </div>
        </div>
      </div>

      {!user.verified && (
        <div className="verify-panel">
          <h3>Get DigiVerified</h3>
          <p>
            Verify once and the badge appears on your profile and every listing you post. This demo
            simulates the DigiLocker / GST check — plug in real credentials in <code>server/src/routes/verify.js</code> to go live.
          </p>

          {verifyError && <div className="form-error">{verifyError}</div>}
          {verifyMessage && <div className="form-success">{verifyMessage}</div>}

          <form onSubmit={handleVerify}>
            <div className="method-toggle">
              <button
                type="button"
                className={`btn ${method === 'aadhaar' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setMethod('aadhaar')}
              >
                Individual (Aadhaar)
              </button>
              <button
                type="button"
                className={`btn ${method === 'gst' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setMethod('gst')}
              >
                Business (GST)
              </button>
            </div>
            <div className="field">
              <label htmlFor="documentId">{method === 'gst' ? 'GSTIN' : 'Aadhaar-linked document ID'}</label>
              <input
                id="documentId"
                required
                placeholder={method === 'gst' ? 'e.g. 27AAAPL1234C1ZV' : 'e.g. DL-XXXX-XXXX'}
                value={documentId}
                onChange={(e) => setDocumentId(e.target.value)}
              />
            </div>
            <button className="btn btn-primary" disabled={verifying} type="submit">
              {verifying ? 'Verifying…' : 'Verify now'}
            </button>
          </form>
        </div>
      )}

      <div className="section-head">
        <div>
          <h2>Your listings</h2>
          <p>Manage what you're renting out, reselling or offering as a service.</p>
        </div>
        <Link to="/listings/new" className="btn btn-primary btn-sm">+ New listing</Link>
      </div>

      {status === 'loading' && <div className="loading-row">Loading your listings…</div>}
      {status === 'ready' && listings.length === 0 && (
        <div className="empty-state">
          <h3>You haven't listed anything yet</h3>
          <p>Rent out a tool, resell something you don't need, or offer a service.</p>
          <Link to="/listings/new" className="btn btn-primary btn-sm">Create your first listing</Link>
        </div>
      )}
      {status === 'ready' && listings.length > 0 && (
        <div className="grid" style={{ marginBottom: 56 }}>
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      )}
    </div>
  );
}
