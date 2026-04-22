import React, { useEffect, useState } from 'react';
import { Routes, Route, NavLink, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import About from './pages/About';
import Skills from './pages/Skills';
import Experience from './pages/Experience';
import Contact from './pages/Contact';

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';

function App() {
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Handle scroll event for navbar
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      if (scrollTop > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {!isAdminRoute && (
        <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
          <div className="nav-content">
            <div className="nav-elements">

              <NavLink to="/" className="logo-pill">
                <img src="/assets/icons/jai.svg" alt="Jai Logo" className="nav-logo" />
              </NavLink>

              <div className="nav-links">
                <div className="nav-indicator"></div>

                <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                  <i className="ri-home-smile-2-line nav-icon"></i>
                  <span>Home</span>
                </NavLink>

                <NavLink to="/about" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                  <i className="ri-user-smile-line nav-icon"></i>
                  <span>About</span>
                </NavLink>

                <NavLink to="/skills" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                  <i className="ri-tools-line nav-icon"></i>
                  <span>Skills</span>
                </NavLink>

                <NavLink to="/experience" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                  <i className="ri-briefcase-4-line nav-icon"></i>
                  <span>Experience</span>
                </NavLink>
              </div>

              <NavLink to="/contact" className={({ isActive }) => `cta-pill ${isActive ? 'active' : ''}`}>
                <i className="ri-chat-smile-2-fill nav-icon"></i>
                <span>Contact</span>
              </NavLink>

            </div>
          </div>
        </nav>
      )}

      <div id={isAdminRoute ? "admin-content-wrapper" : "content"}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/skills" element={<Skills />} />
          <Route path="/experience" element={<Experience />} />
          <Route path="/contact" element={<Contact />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
        </Routes>
      </div>

      {!isAdminRoute && (
        <footer className="global-footer">
          <p>Made with passion & curiosity</p>
          <p>
            &copy; 2026 — Elvan Parthasarathy 
            <NavLink to="/admin" style={{ color: 'inherit', marginLeft: '8px', opacity: 0.5 }}>
              <i className="ri-lock-line"></i>
            </NavLink>
          </p>
        </footer>
      )}
    </>
  );
}

export default App;
