import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
// Import the SVG asset
import Logo from "../assets/neramv.svg"; 

// ---- ICONS (Keeping all existing SVG paths) ----
const IconHome = (props) => (
  <svg {...props} viewBox="0 0 512 512" fill="currentColor" stroke="none">
    <path d="M261.56 101.28a8 8 0 00-11.06 0L66.4 277.15a8 8 0 00-2.47 5.79L63.9 448a32 32 0 0032 32H192a16 16 0 0016-16V328a8 8 0 018-8h80a8 8 0 018 8v136a16 16 0 0016 16h96.06a32 32 0 0032-32V282.94a8 8 0 00-2.47-5.79z"/>
  </svg>
);

const IconClock = (props) => (
  <svg {...props} viewBox="0 0 512 512" fill="currentColor" stroke="none">
    <path d="M256 48C141.13 48 48 141.13 48 256s93.13 208 208 208 208-93.13 208-208S370.87 48 256 48zm96 240h-96a16 16 0 01-16-16V128a16 16 0 0132 0v128h80a16 16 0 010 32z"/>
  </svg>
);

const IconCalendar = (props) => (
  <svg {...props} viewBox="0 0 512 512" fill="currentColor" stroke="none">
    <path d="M448 96h-32V80a16 16 0 00-32 0v16H128V80a16 16 0 00-32 0v16H64a64 64 0 00-64 64v32h512v-32a64 64 0 00-64-64z"/>
    <path d="M0 224v208a64 64 0 0064 64h384a64 64 0 0064-64V224z"/>
  </svg>
);

const IconSites = (props) => (
  <svg {...props} viewBox="0 0 512 512" fill="currentColor" stroke="none">
    <path d="M204 240H68a36 36 0 01-36-36V68a36 36 0 0136-36h136a36 36 0 0136 36v136a36 36 0 01-36 36zM444 240H308a36 36 0 01-36-36V68a36 36 0 0136-36h136a36 36 0 0136 36v136a36 36 0 01-36 36zM204 480H68a36 36 0 01-36-36V308a36 36 0 0136-36h136a36 36 0 0136 36v136a36 36 0 01-36 36zM444 480H308a36 36 0 01-36-36V308a36 36 0 0136-36h136a36 36 0 0136 36v136a36 36 0 01-36 36z"/>
  </svg>
);

const IconMail = (props) => (
  <svg {...props} viewBox="0 0 512 512" fill="currentColor" stroke="none">
    <path d="M424 80H88a56.06 56.06 0 00-56 56v240a56.06 56.06 0 0056 56h336a56.06 56.06 0 0056-56V136a56.06 56.06 0 00-56-56zm-14.18 92.63l-144 112a16 16 0 01-19.64 0l-144-112a16 16 0 1119.64-25.26L256 251.73l134.18-104.36a16 16 0 0119.64 25.26z"/>
  </svg>
);

const IconUser = (props) => (
  <svg {...props} viewBox="0 0 512 512" fill="none" stroke="currentColor" strokeWidth="32" strokeLinecap="round" strokeLinejoin="round">
    <path d="M344 144c-3.92 52.87-44 96-88 96s-84.15-43.12-88-96c-4-55 35-96 88-96s92 42 88 96z" />
    <path d="M256 304c-87 0-175.3 48-191.64 138.6C62.39 453.52 68.57 464 80 464h352c11.44 0 17.62-10.48 15.65-21.4C431.3 352 343 304 256 304z" />
  </svg>
);

const MobileNavbar = ({ user, onProfileUpdate }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showProfile, setShowProfile] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [editName, setEditName] = useState(user?.displayName || "");
  const [editEmail, setEditEmail] = useState(user?.email || "");
  const [editRole, setEditRole] = useState(user?.role || "student");

  useEffect(() => {
    if (user) {
      setEditName(user.displayName || "");
      setEditEmail(user.email || "");
      setEditRole(user.role || "student");
    }
  }, [user]);

  const handleSaveProfile = () => {
    onProfileUpdate({
      ...user,
      displayName: editName,
      email: editEmail,
      role: editRole,
    });
    setIsEditing(false);
  };

  const handleResetProfile = () => {
    const defaultUser = {
      uid: "offline-user-id",
      displayName: "Jaiprakash Parthasarathy",
      email: "jaiprakashpartha@gmail.com",
      role: "admin",
      photoURL: null
    };
    onProfileUpdate(defaultUser);
    setIsEditing(false);
  };

  const isActive = (path) => location.pathname === path;

  const handleNav = (targetPath) => {
    if (location.pathname === targetPath) return;
    const shouldReplace = location.pathname !== "/" || targetPath === "/";
    navigate(targetPath, { replace: shouldReplace });
  };

  const currentTitle = getPageTitle(location.pathname);

  function getPageTitle(path) {
    switch(path) {
      case '/': return 'Home';
      case '/schedule': return 'Schedule';
      case '/calendar': return 'Calendar';
      case '/college-sites': return 'College Sites';
      case '/contact': return 'Contact';
      case '/login': return 'Login';
      case '/signup': return 'Sign Up';
      default: return 'RMD NERAM'; 
    }
  }

  return (
    <>
      <div className="title-pill">
        {currentTitle}
      </div>

      <div className="profile-pill" onClick={() => setShowProfile(true)}>
        {/* Replaced "Neram" text with the SVG logo */}
        <img 
          src={Logo} 
          alt="Neram Logo" 
          style={{ height: '24px', width: 'auto', marginLeft: '12px', marginRight: '2px' }} 
        />
        <div className="profile-avatar">
          {user?.photoURL && !imgError ? (
            <img 
              src={user.photoURL} 
              alt="Profile" 
              onError={() => setImgError(true)} 
            />
          ) : (
            <IconUser className="nav-icon" />
          )}
        </div>
      </div>

      {showProfile && user && (
        <div className="google-account-overlay">
          <div className="google-pop-container">
            <div className="google-pop-header">
              <span className="header-email">{user.email}</span>
              <button className="close-btn-circle" onClick={() => { setShowProfile(false); setIsEditing(false); }}>✕</button>
            </div>

            <div className="google-pop-content">
              <div className="main-profile-circle">
                 {user.photoURL && !imgError ? (
                  <img src={user.photoURL} alt="User" onError={() => setImgError(true)} />
                ) : (
                  <span>{user.displayName?.charAt(0).toUpperCase() || "G"}</span>
                )}
              </div>
              
              <h2 className="user-greeting">Hi, {user.displayName || "User"}!</h2>
              <p className="dropdown-role" style={{ fontSize: '15px', opacity: 0.8, color: '#3182ce', fontWeight: 'bold', margin: '8px 0 0 0' }}>
                Role: {user.role === 'admin' ? 'Admin' : 'Student'}
              </p>
            </div>

            <div className="google-pop-footer" style={{ padding: '10px 0' }}>
            </div>
          </div>
          <div className="google-backdrop-blur" onClick={() => { setShowProfile(false); setIsEditing(false); }}></div>
        </div>
      )}

      <div className="nav-links">
        <button 
          className={`nav-item ${isActive('/') ? 'active' : ''}`}
          onClick={() => handleNav('/')}
        >
          <IconHome className="nav-icon" />
          <span>Home</span>
        </button>

        <button 
          className={`nav-item ${isActive('/schedule') ? 'active' : ''}`}
          onClick={() => handleNav('/schedule')}
        >
          <IconClock className="nav-icon" />
          <span>Schedule</span>
        </button>

        <button 
          className={`nav-item ${isActive('/calendar') ? 'active' : ''}`}
          onClick={() => handleNav('/calendar')}
        >
          <IconCalendar className="nav-icon" />
          <span>Calendar</span>
        </button>

        <button 
          className={`nav-item ${isActive('/college-sites') ? 'active' : ''}`}
          onClick={() => handleNav('/college-sites')}
        >
          <IconSites className="nav-icon" />
          <span>Sites</span>
        </button>

        <button 
          className={`nav-item ${isActive('/contact') ? 'active' : ''}`}
          onClick={() => handleNav('/contact')}
        >
          <IconMail className="nav-icon" />
          <span>Contact</span>
        </button>
      </div>
    </>
  );
};

export default MobileNavbar;