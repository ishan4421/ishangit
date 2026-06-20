import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const navItems = [
  { to: '/projects', label: 'Projects' },
  { to: '/blogs', label: 'Blogs' },
  { to: '/events', label: 'Events' },
  { to: '/hire', label: 'Hire Robotics Engineer' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { user, isLoggedIn, auth } = useAuth();

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand" onClick={() => setOpen(false)}>
        Robotics Future
      </Link>
      <button
        className="navbar-toggle"
        aria-label="Toggle menu"
        onClick={() => setOpen((o) => !o)}
      >
        <span className={open ? 'open' : ''} />
        <span className={open ? 'open' : ''} />
        <span className={open ? 'open' : ''} />
      </button>
      <nav className={`navbar-menu ${open ? 'open' : ''}`}>
        {navItems.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            className={location.pathname === to ? 'active' : ''}
            onClick={() => setOpen(false)}
          >
            {label}
          </Link>
        ))}
        {isLoggedIn ? (
          <>
            <span className="nav-user">Hi, {user?.username || user?.email}</span>
            <button type="button" className="nav-btn" onClick={() => auth.logout()}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" onClick={() => setOpen(false)}>Login</Link>
            <Link to="/signup" onClick={() => setOpen(false)}>Sign up</Link>
          </>
        )}
      </nav>
    </header>
  );
}
