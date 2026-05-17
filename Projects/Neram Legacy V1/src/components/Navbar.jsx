import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
// Import the SVG asset
import Logo from "../assets/neramv.svg"; 

const Navbar = ({ user, isAdmin, onProfileUpdate }) => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(user?.displayName || "");
  const [editEmail, setEditEmail] = useState(user?.email || "");
  const [editRole, setEditRole] = useState(user?.role || "student");

  const location = useLocation();
  const popupRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        setIsPopupOpen(false);
        setIsEditingProfile(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Sync edits when user changes externally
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
    setIsEditingProfile(false);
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
    setIsEditingProfile(false);
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-branding">
        {/* Replaced the identity-text div and h2 with the SVG logo */}
        <Link to="/" className="logo-link">
          <img 
            src={Logo} 
            alt="Rmd Neram Logo" 
            style={{ height: '30px', width: 'auto', display: 'block' }} 
          />
        </Link>
      </div>

      <nav className="sidebar-nav">
        {["/", "/schedule", "/calendar", "/college-sites", "/contact"].map((path) => {
          const label =
            path === "/"
              ? "Home"
              : path
                  .replace("/", "")
                  .replace(/-/g, " ")
                  .replace(/\b\w/g, (c) => c.toUpperCase());

          return (
            <Link
              key={path}
              to={path}
              replace={location.pathname !== "/" || path === "/"} 
              className={`nav-link ${location.pathname === path ? "active" : ""}`}
            >
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="user-auth-zone" ref={popupRef}>
        <div className="profile-container">
          <div className="profile-trigger" onClick={() => setIsPopupOpen(!isPopupOpen)}>
            <div className="user-avatar-circle">
              {user?.photoURL ? <img src={user.photoURL} alt="User" /> : <i className="ri-user-3-fill"></i>}
            </div>
            <div className="trigger-text">
              <span className="first-name">{user?.displayName || "Guest"}</span>
              <p className="role-subtext">{isAdmin ? "Admin" : "Student"}</p>
            </div>
          </div>

          {isPopupOpen && (
            <div className="logout-popup-solid" style={{ minWidth: '240px' }}>
              <div className="dropdown-info" style={{ textAlign: 'center' }}>
                <div className="dropdown-avatar-circle" style={{ width: '60px', height: '60px', borderRadius: '50%', margin: '0 auto 12px auto', overflow: 'hidden', border: '2px solid rgba(255,255,255,0.1)' }}>
                  {user?.photoURL ? <img src={user.photoURL} alt="User" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <i className="ri-user-3-fill" style={{ fontSize: '24px', lineHeight: '60px' }}></i>}
                </div>
                <h3 style={{ margin: '0 0 4px 0', fontSize: '15px', color: 'var(--text-main)' }}>{user?.displayName || "Guest"}</h3>
                <p className="dropdown-role" style={{ color: '#3182ce', fontWeight: 'bold', fontSize: '13px', margin: '0 0 4px 0' }}>{isAdmin ? "Admin" : "Student"}</p>
                <span className="p-email-small" style={{ fontSize: '11px', opacity: 0.7, display: 'block', wordBreak: 'break-all' }}>{user?.email}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

export default Navbar;