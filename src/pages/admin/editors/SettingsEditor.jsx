import React, { useState, useEffect } from 'react';
import { seedAllData, getPortfolioSection, updatePortfolioSection } from '~/services/firestoreService';
import { signOut } from 'firebase/auth';
import { auth } from '~/firebase';
import { useStore } from '~/stores';

const SettingsEditor = () => {
  const [seeding, setSeeding] = useState(false);
  const [seedDone, setSeedDone] = useState(false);
  const [error, setError] = useState('');
  
  const [savingResume, setSavingResume] = useState(false);
  const [saveResumeDone, setSaveResumeDone] = useState(false);
  const resumeLink = useStore((state) => state.resumeLink);
  const setResumeLink = useStore((state) => state.setResumeLink);
  
  const [savingAboutMe, setSavingAboutMe] = useState(false);
  const [saveAboutMeDone, setSaveAboutMeDone] = useState(false);
  const aboutMeLink = useStore((state) => state.aboutMeLink);
  const setAboutMeLink = useStore((state) => state.setAboutMeLink);
  const aboutMeText = useStore((state) => state.aboutMeText);
  const setAboutMeText = useStore((state) => state.setAboutMeText);
  const aboutMeDocPhotoLink = useStore((state) => state.aboutMeDocPhotoLink);
  const setAboutMeDocPhotoLink = useStore((state) => state.setAboutMeDocPhotoLink);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const data = await getPortfolioSection('settings');
        if (data) {
          if (data.resumeLink) setResumeLink(data.resumeLink);
          if (data.aboutMeLink) setAboutMeLink(data.aboutMeLink);
          if (data.aboutMeText) setAboutMeText(data.aboutMeText);
          if (data.aboutMeDocPhotoLink) setAboutMeDocPhotoLink(data.aboutMeDocPhotoLink);
        }
      } catch (e) {
        console.error("Failed to load settings from Firebase:", e);
      }
    };
    loadSettings();
  }, [setResumeLink, setAboutMeLink, setAboutMeText, setAboutMeDocPhotoLink]);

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

  const handleSaveResume = async () => {
    setSavingResume(true);
    setSaveResumeDone(false);
    setError('');
    try {
      await updatePortfolioSection('settings', { resumeLink });
      setSaveResumeDone(true);
      setTimeout(() => setSaveResumeDone(false), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingResume(false);
    }
  };

  const handleSaveAboutMe = async () => {
    setSavingAboutMe(true);
    setSaveAboutMeDone(false);
    setError('');
    try {
      await updatePortfolioSection('settings', { aboutMeLink, aboutMeText, aboutMeDocPhotoLink });
      setSaveAboutMeDone(true);
      setTimeout(() => setSaveAboutMeDone(false), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingAboutMe(false);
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
      </div>
      
      <div className="editor-divider"></div>
      
      <div className="editor-section">
        <h3 className="editor-section-title">
          <i className="ri-file-user-line"></i> App Configurations
        </h3>
        <p className="editor-hint">
          Configure Google Drive links and content for your files (Resume PDF, About Me txt, etc.)
        </p>
        
        <div className="editor-field" style={{ display: 'flex', flexDirection: 'column', marginBottom: '20px' }}>
          <label style={{ marginBottom: '8px' }}>Resume PDF Link</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input 
              type="url"
              value={resumeLink}
              onChange={(e) => setResumeLink(e.target.value)}
              placeholder="https://drive.google.com/file/d/..."
              style={{ flex: 1, padding: '8px 12px', borderRadius: '4px', border: '1px solid #3a3a3c', background: '#1c1c1e', color: 'white', outline: 'none' }}
            />
            <button 
              className="editor-btn editor-btn-primary" 
              onClick={handleSaveResume}
              disabled={savingResume}
              style={{ margin: 0, padding: '8px 16px' }}
            >
              <i className={savingResume ? 'ri-loader-4-line ri-spin' : 'ri-save-line'}></i> Save
            </button>
          </div>
          {saveResumeDone && <div className="editor-success" style={{ marginTop: '8px' }}><i className="ri-check-line"></i> Resume link saved!</div>}
        </div>

        <div className="editor-field" style={{ display: 'flex', flexDirection: 'column' }}>
          <label style={{ marginBottom: '8px' }}>Main About Me Photo (Google Drive Link)</label>
          <input 
            type="url"
            value={aboutMeLink}
            onChange={(e) => setAboutMeLink(e.target.value)}
            placeholder="https://drive.google.com/file/d/... (Original photo)"
            style={{ width: '100%', padding: '8px 12px', borderRadius: '4px', border: '1px solid #3a3a3c', background: '#1c1c1e', color: 'white', outline: 'none', marginBottom: '12px' }}
          />

          <label style={{ marginBottom: '8px' }}>About Me Document Photo (Google Drive Link)</label>
          <input 
            type="url"
            value={aboutMeDocPhotoLink}
            onChange={(e) => setAboutMeDocPhotoLink(e.target.value)}
            placeholder="https://drive.google.com/file/d/... (Photo to display in about-me.txt)"
            style={{ width: '100%', padding: '8px 12px', borderRadius: '4px', border: '1px solid #3a3a3c', background: '#1c1c1e', color: 'white', outline: 'none', marginBottom: '12px' }}
          />
          
          <label style={{ marginBottom: '8px' }}>About Me Text Content</label>
          <textarea
            value={aboutMeText}
            onChange={(e) => setAboutMeText(e.target.value)}
            placeholder="Write your about me content here. You can use HTML tags for formatting if you like."
            style={{ width: '100%', minHeight: '120px', padding: '8px 12px', borderRadius: '4px', border: '1px solid #3a3a3c', background: '#1c1c1e', color: 'white', outline: 'none', fontFamily: 'inherit', resize: 'vertical' }}
          />
          
          <div style={{ marginTop: '12px', alignSelf: 'flex-start' }}>
            <button 
              className="editor-btn editor-btn-primary" 
              onClick={handleSaveAboutMe}
              disabled={savingAboutMe}
            >
              <i className={savingAboutMe ? 'ri-loader-4-line ri-spin' : 'ri-save-line'}></i> Save About Me File
            </button>
          </div>
          {saveAboutMeDone && <div className="editor-success" style={{ marginTop: '8px' }}><i className="ri-check-line"></i> About Me file saved!</div>}
          {error && <div className="editor-error" style={{ marginTop: '8px' }}><i className="ri-error-warning-line"></i> {error}</div>}
        </div>
      </div>
    </div>
  );
};

export default SettingsEditor;
