import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const dashboardPathFor = (role) => {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'provider') return '/provider/dashboard';
  return '/customer/dashboard';
};

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner container">

        <Link
          to="/"
          className="navbar-brand"
          onClick={() => setMenuOpen(false)}
        >
          🛠️ FixNest
        </Link>

        <button
          className="navbar-toggle"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          ☰
        </button>

        <nav className={`navbar-links ${menuOpen ? 'open' : ''}`}>

          {/* CUSTOMER NAVIGATION */}
          {isAuthenticated && user.role === 'customer' && (
            <>
              <Link
                to="/services"
                onClick={() => setMenuOpen(false)}
              >
                Services
              </Link>

              <Link
                to="/providers"
                onClick={() => setMenuOpen(false)}
              >
                Find a Pro
              </Link>

              <Link
                to="/customer/dashboard"
                onClick={() => setMenuOpen(false)}
              >
                Dashboard
              </Link>
            </>
          )}

          {/* PROVIDER NAVIGATION */}
          {isAuthenticated && user.role === 'provider' && (
            <>
              <Link
                to="/provider/dashboard"
                onClick={() => setMenuOpen(false)}
              >
                Dashboard
              </Link>

              <Link
                to="/provider/profile"
                onClick={() => setMenuOpen(false)}
              >
                My Profile
              </Link>

              <Link
                to="/services"
                onClick={() => setMenuOpen(false)}
              >
                Services
              </Link>
            </>
          )}

          {/* ADMIN NAVIGATION */}
          {isAuthenticated && user.role === 'admin' && (
            <Link
              to="/admin/dashboard"
              onClick={() => setMenuOpen(false)}
            >
              Dashboard
            </Link>
          )}

          {/* LOGGED-IN USER */}
          {isAuthenticated ? (
            <>
              <span className="navbar-user">
                Hi, {user.name.split(' ')[0]}
              </span>

              <button
                className="btn btn-outline btn-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            /* NOT LOGGED IN */
            <>
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
              >
                Login
              </Link>

              <Link
                to="/register"
                className="btn btn-primary btn-sm"
                onClick={() => setMenuOpen(false)}
              >
                Sign Up
              </Link>
            </>
          )}

        </nav>
      </div>
    </header>
  );
};

export default Navbar;