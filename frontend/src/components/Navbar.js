import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { logoutUser, isLoggedIn as checkLoggedIn } from '../services/userService';
import './Navbar.css';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    // Sync navbar login state with localStorage
    const syncAuthState = () => {
      const loggedIn = checkLoggedIn();
      setIsLoggedIn(loggedIn);
    };

    syncAuthState();
    
    // Check on location change
    const interval = setInterval(syncAuthState, 1000);
    
    return () => clearInterval(interval);
  }, [location]);

  useEffect(() => {
    // Close menu when clicking outside
    const handleClickOutside = (event) => {
      if (isMenuOpen && !event.target.closest('.nav-menu') && !event.target.closest('.hamburger')) {
        setIsMenuOpen(false);
      }
    };

    // Close menu on escape key
    const handleEscape = (event) => {
      if (event.key === 'Escape' && isMenuOpen) {
        setIsMenuOpen(false);
      }
    };

    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isMenuOpen]);

  const handleLogout = () => {
    logoutUser();
    setIsLoggedIn(false);
    setIsMenuOpen(false);
    navigate('/login');
    window.location.reload();
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container">
        <Link to="/" className="logo">Launchpad</Link>
        <div className="navbar-right">
          {/* Login/Dashboard buttons - always visible outside hamburger */}
          <div className="navbar-auth-buttons">
            {isLoggedIn ? (
              <>
                <Link to="/dashboard" className={`nav-auth-link ${isActive('/dashboard') ? 'active' : ''}`}>
                  Dashboard
                </Link>
                <button type="button" className="btn btn-secondary nav-logout-btn" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" className={`nav-auth-link ${isActive('/login') ? 'active' : ''}`}>
                Login
              </Link>
            )}
          </div>
          {/* Hamburger menu for main navigation */}
          <div className={`hamburger ${isMenuOpen ? 'active' : ''}`} onClick={() => setIsMenuOpen(!isMenuOpen)}>
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
        {/* Hamburger menu content */}
        <ul className={`nav-menu ${isMenuOpen ? 'active' : ''}`}>
          <li><Link to="/" className={isActive('/') ? 'active' : ''} onClick={() => setIsMenuOpen(false)}>Home</Link></li>
          <li><Link to="/courses" className={isActive('/courses') ? 'active' : ''} onClick={() => setIsMenuOpen(false)}>Courses & Colleges</Link></li>
          <li><Link to="/scholarships" className={isActive('/scholarships') ? 'active' : ''} onClick={() => setIsMenuOpen(false)}>Scholarships</Link></li>
          <li><Link to="/loans" className={isActive('/loans') ? 'active' : ''} onClick={() => setIsMenuOpen(false)}>Loan Assistance</Link></li>
          <li><Link to="/get-college" className={isActive('/get-college') ? 'active' : ''} onClick={() => setIsMenuOpen(false)}>Get Your College</Link></li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;

