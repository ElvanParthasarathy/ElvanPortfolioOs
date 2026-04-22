import React, { useState } from 'react';
import { seedAllData } from '../../../services/firestoreService';
import { signOut } from 'firebase/auth';
import { auth } from '../../../firebase';

const SettingsEditor = () => {
  const [seeding, setSeeding] = useState(false);
  const [seedDone, setSeedDone] = useState(false);
  const [error, setError] = useState('');

  const handleSeed = async () => {
    if (!window.confirm('This will overwrite all Firestore data with local defaults. Continue?')) return;
    setSeeding(true);
    setError('');
    try {
      await seedAllData();
      setSeedDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSeeding(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const user = auth.currentUser;

  return (
    <div className="editor-container">
      <div className="editor-section">
        <h3 className="editor-section-title">
          <i className="ri-user-3-line"></i> Account
        </h3>
        <div className="editor-field">
          <label>Signed in as</label>
          <div className="editor-value">{user?.email || 'Unknown'}</div>
        </div>
        <div className="editor-field">
          <label>UID</label>
          <div className="editor-value editor-mono">{user?.uid || '—'}</div>
        </div>
        <button className="editor-btn editor-btn-danger" onClick={handleLogout}>
          <i className="ri-logout-box-r-line"></i> Sign Out
        </button>
      </div>

      <div className="editor-divider"></div>

      <div className="editor-section">
        <h3 className="editor-section-title">
          <i className="ri-database-2-line"></i> Database
        </h3>
        <p className="editor-hint">
          Push all local portfolio data to Firestore. Use this once to populate the database, 
          or to reset data to defaults.
        </p>
        <button
          className="editor-btn editor-btn-primary"
          onClick={handleSeed}
          disabled={seeding}
        >
          <i className={seeding ? 'ri-loader-4-line ri-spin' : 'ri-upload-cloud-2-line'}></i>
          {seeding ? 'Seeding...' : 'Seed All Data to Firestore'}
        </button>
        {seedDone && <div className="editor-success"><i className="ri-check-line"></i> Data seeded successfully!</div>}
        {error && <div className="editor-error"><i className="ri-error-warning-line"></i> {error}</div>}
      </div>
    </div>
  );
};

export default SettingsEditor;
