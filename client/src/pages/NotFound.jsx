import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container">
      <div className="empty-state" style={{ marginTop: 64 }}>
        <h3>Page not found</h3>
        <p>The page you're looking for doesn't exist.</p>
        <Link to="/" className="btn btn-outline btn-sm">Back home</Link>
      </div>
    </div>
  );
}
