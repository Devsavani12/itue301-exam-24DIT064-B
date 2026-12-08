import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, customer, role, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'} className="brand">
          <span className="brand-mark">S</span>
          <span className="brand-text">SwiftParcel</span>
        </Link>

        <nav className="nav-links">
          {!token && (
            <Link to="/" className={`nav-link ${pathname === '/' ? 'active' : ''}`}>
              Sign In
            </Link>
          )}
          {token && role === 'customer' && (
            <>
              <Link
                to="/book"
                className={`nav-link ${pathname === '/book' ? 'active' : ''}`}
              >
                Book Parcel
              </Link>
              <Link
                to="/my-parcels"
                className={`nav-link ${pathname === '/my-parcels' ? 'active' : ''}`}
              >
                My Parcels
              </Link>
            </>
          )}
          {token && role === 'agent' && (
            <>
              <Link
                to="/agent"
                className={`nav-link ${pathname === '/agent' ? 'active' : ''}`}
              >
                Agent Panel
              </Link>
              <Link
                to="/my-parcels"
                className={`nav-link ${pathname === '/my-parcels' ? 'active' : ''}`}
              >
                My Parcels
              </Link>
            </>
          )}
        </nav>

        <div className="nav-right">
          {token ? (
            <>
              <span className="user-chip">
                {customer?.name} · {role}
              </span>
              <button type="button" onClick={handleLogout} className="btn btn-outline">
                Logout
              </button>
            </>
          ) : (
            <span className="user-chip">Courier Desk</span>
          )}
        </div>
      </div>
    </header>
  );
}
