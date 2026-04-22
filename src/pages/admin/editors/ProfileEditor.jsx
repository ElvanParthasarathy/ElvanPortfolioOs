import React, { useState, useEffect } from 'react';
import { getPortfolioSection, updatePortfolioSection } from '../../../services/firestoreService';

const ProfileEditor = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const home = await getPortfolioSection('home');
      const about = await getPortfolioSection('about');

      // Migrate legacy individual greetings to an array if it doesn't exist
      if (home && !home.greetings) {
        home.greetings = [
          home.greetingTamil || 'வணக்கம்!',
          home.greetingEnglish || 'Welcome!'
        ];
      } else if (home && home.greetings && home.greetings.length > 0 && typeof home.greetings[0] === 'object') {
        home.greetings = home.greetings.map(g => g.text || '');
      }

      setData({ home: home || {}, about: about || {} });
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const updateHome = (key, value) => {
    setData(prev => ({ ...prev, home: { ...prev.home, [key]: value } }));
    setSaved(false);
  };

  const updateAbout = (key, value) => {
    setData(prev => ({ ...prev, about: { ...prev.about, [key]: value } }));
    setSaved(false);
  };

  const updateParagraph = (index, value) => {
    const paragraphs = [...(data.home.aboutParagraphs || [])];
    paragraphs[index] = value;
    updateHome('aboutParagraphs', paragraphs);
  };

  const addParagraph = () => {
    const paragraphs = [...(data.home.aboutParagraphs || []), ''];
    updateHome('aboutParagraphs', paragraphs);
  };

  const removeParagraph = (index) => {
    const paragraphs = (data.home.aboutParagraphs || []).filter((_, i) => i !== index);
    updateHome('aboutParagraphs', paragraphs);
  };

  const moveParagraph = (index, direction) => {
    const paragraphs = [...(data.home.aboutParagraphs || [])];
    if (direction === -1 && index > 0) {
      [paragraphs[index], paragraphs[index - 1]] = [paragraphs[index - 1], paragraphs[index]];
    } else if (direction === 1 && index < paragraphs.length - 1) {
      [paragraphs[index], paragraphs[index + 1]] = [paragraphs[index + 1], paragraphs[index]];
    } else {
      return;
    }
    updateHome('aboutParagraphs', paragraphs);
  };

  const updateGreeting = (index, value) => {
    const greetings = [...(data.home.greetings || [])];
    greetings[index] = value;
    updateHome('greetings', greetings);
  };

  const addGreeting = () => {
    const greetings = [...(data.home.greetings || []), ''];
    updateHome('greetings', greetings);
  };

  const removeGreeting = (index) => {
    const greetings = (data.home.greetings || []).filter((_, i) => i !== index);
    updateHome('greetings', greetings);
  };

  const moveGreeting = (index, direction) => {
    const greetings = [...(data.home.greetings || [])];
    if (direction === -1 && index > 0) {
      [greetings[index], greetings[index - 1]] = [greetings[index - 1], greetings[index]];
    } else if (direction === 1 && index < greetings.length - 1) {
      [greetings[index], greetings[index + 1]] = [greetings[index + 1], greetings[index]];
    } else {
      return;
    }
    updateHome('greetings', greetings);
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      await updatePortfolioSection('home', data.home);
      await updatePortfolioSection('about', data.about);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="editor-loading"><div className="editor-spinner"></div>Loading...</div>;
  if (!data) return <div className="editor-empty">No data. Go to Settings → Seed Data first.</div>;

  return (
    <div className="editor-container">
      <div className="editor-section">
        <h3 className="editor-section-title"><i className="ri-home-4-line"></i> Hero Section</h3>

        <div className="editor-field">
          <label>Name</label>
          <input type="text" value={data.home.name || ''} onChange={e => updateHome('name', e.target.value)} className="editor-input" />
        </div>

        <h4 className="editor-section-title" style={{ marginTop: '16px', fontSize: '12px' }}>Greetings</h4>
        
        {(data.home.greetings || []).map((g, i) => (
          <div key={i} className="editor-row" style={{ alignItems: 'flex-end', marginBottom: '8px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '6px' }}>
              <button className="editor-btn-icon-neutral" onClick={() => moveGreeting(i, -1)} disabled={i === 0} title="Move Up"><i className="ri-arrow-up-s-line"></i></button>
              <button className="editor-btn-icon-neutral" onClick={() => moveGreeting(i, 1)} disabled={i === (data.home.greetings || []).length - 1} title="Move Down"><i className="ri-arrow-down-s-line"></i></button>
            </div>
            <div className="editor-field" style={{ flex: 1, marginBottom: 0 }}>
              <input type="text" value={g || ''} onChange={e => updateGreeting(i, e.target.value)} className="editor-input" placeholder="Greeting text" />
            </div>
            <button className="editor-btn-icon" onClick={() => removeGreeting(i)} title="Remove" style={{ marginBottom: '6px' }}>
              <i className="ri-delete-bin-line"></i>
            </button>
          </div>
        ))}
        <button className="editor-btn editor-btn-small" onClick={addGreeting}>
          <i className="ri-add-line"></i> Add Greeting
        </button>

        <div className="editor-field" style={{ marginTop: '16px' }}>
          <label>Alias</label>
          <input type="text" value={data.home.alias || ''} onChange={e => updateHome('alias', e.target.value)} className="editor-input" />
        </div>

        <div className="editor-field">
          <label>Tagline</label>
          <input type="text" value={data.home.tagline || ''} onChange={e => updateHome('tagline', e.target.value)} className="editor-input" />
        </div>
      </div>

      <div className="editor-divider"></div>

      <div className="editor-section">
        <h3 className="editor-section-title"><i className="ri-file-text-line"></i> About Paragraphs</h3>
        {(data.home.aboutParagraphs || []).map((p, i) => (
          <div key={i} className="editor-list-item" style={{ alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginRight: '4px' }}>
              <button className="editor-btn-icon-neutral" onClick={() => moveParagraph(i, -1)} disabled={i === 0} title="Move Up"><i className="ri-arrow-up-s-line"></i></button>
              <button className="editor-btn-icon-neutral" onClick={() => moveParagraph(i, 1)} disabled={i === (data.home.aboutParagraphs || []).length - 1} title="Move Down"><i className="ri-arrow-down-s-line"></i></button>
            </div>
            <textarea value={p} onChange={e => updateParagraph(i, e.target.value)} className="editor-textarea" rows={2} />
            <button className="editor-btn-icon" onClick={() => removeParagraph(i)} title="Remove">
              <i className="ri-delete-bin-line"></i>
            </button>
          </div>
        ))}
        <button className="editor-btn editor-btn-small" onClick={addParagraph}>
          <i className="ri-add-line"></i> Add Paragraph
        </button>
      </div>

      <div className="editor-divider"></div>

      <div className="editor-section">
        <h3 className="editor-section-title"><i className="ri-global-line"></i> About Page</h3>
        <div className="editor-field">
          <label>Nationality</label>
          <input type="text" value={data.about.nationality || ''} onChange={e => updateAbout('nationality', e.target.value)} className="editor-input" />
        </div>
        <div className="editor-field">
          <label>Resume Link</label>
          <input type="url" value={data.about.resumeLink || ''} onChange={e => updateAbout('resumeLink', e.target.value)} className="editor-input" />
        </div>
      </div>

      <div className="editor-actions">
        <button className="editor-btn editor-btn-primary" onClick={handleSave} disabled={saving}>
          <i className={saving ? 'ri-loader-4-line' : 'ri-save-line'}></i>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
        {saved && <span className="editor-success"><i className="ri-check-line"></i> Saved!</span>}
        {error && <span className="editor-error"><i className="ri-error-warning-line"></i> {error}</span>}
      </div>
    </div>
  );
};

export default ProfileEditor;
