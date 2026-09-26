import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">Tappify</Link>

        <nav className="nav-links">
          <NavLink to="/browse?type=rent">Rent</NavLink>
          <NavLink to="/browse?type=resell">Resell</NavLink>
          <NavLink to="/browse?type=service">Services</NavLink>
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <Link to="/listings/new" className="btn btn-outline btn-sm">+ New listing</Link>
              <Link to="/profile" className="nav-user">
                <div className="avatar" style={{ width: 30, height: 30, fontSize: '0.8rem' }}>
                  {user.name.charAt(0).toUpperCase()}
                </div>
              </Link>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Log in</Link>
              <Link to="/signup" className="btn btn-primary btn-sm">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
