import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, onAuthStateChanged, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { auth } from '~/shared/firebase';
import './NirvaagiLogin.css';

const NirvaagiLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        navigate('/nirvaagi/dashboard');
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  const handleClose = () => navigate('/');
  const handleMinimize = () => setMinimized(true);
  const handleMaximize = () => setMaximized(prev => !prev);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await setPersistence(auth, browserLocalPersistence);
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/nirvaagi/dashboard');
    } catch (err) {
      setError('The email or password you entered is incorrect.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mac-login-page">
      {/* Minimized dock icon */}
      {minimized && (
        <button className="mac-dock-item" onClick={() => setMinimized(false)}>
          <i className="ri-settings-3-line"></i>
          <span>Nirvaagi Studio</span>
        </button>
      )}

      {/* macOS-style window */}
      <div className={`mac-window ${minimized ? 'mac-minimized' : ''} ${maximized ? 'mac-maximized' : ''}`}>
        {/* Window title bar with traffic lights */}
        <div className="mac-titlebar" onDoubleClick={handleMaximize}>
          <div className="mac-traffic-lights">
            <span className="mac-dot mac-close" onClick={handleClose} title="Close">
              <svg width="6" height="6" viewBox="0 0 6 6"><path d="M0 0L6 6M6 0L0 6" stroke="currentColor" strokeWidth="1.2"/></svg>
            </span>
            <span className="mac-dot mac-minimize" onClick={handleMinimize} title="Minimize">
              <svg width="8" height="2" viewBox="0 0 8 2"><path d="M0 1H8" stroke="currentColor" strokeWidth="1.2"/></svg>
            </span>
            <span className="mac-dot mac-maximize" onClick={handleMaximize} title="Maximize">
              <svg width="6" height="6" viewBox="0 0 6 6"><path d="M0 1V0H5M1 6V5H6" stroke="currentColor" strokeWidth="1.2" fill="none"/></svg>
            </span>
          </div>
          <span className="mac-titlebar-text">Nirvaagi Studio</span>
        </div>

        {/* Window body */}
        <div className="mac-window-body">
          <div className="mac-login-icon">
            <i className="ri-user-3-fill"></i>
          </div>

          <h1 className="mac-login-name">Nirvaagi</h1>

          {error && (
            <div className="mac-error">
              <i className="ri-error-warning-line"></i>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="mac-form">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              required
              autoComplete="email"
              className="mac-input"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
              autoComplete="current-password"
              className="mac-input"
            />
            <button type="submit" className="mac-login-btn" disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default NirvaagiLogin;
