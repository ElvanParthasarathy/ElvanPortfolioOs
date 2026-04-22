import React, { useState, useEffect } from 'react';
import { getPortfolioSection, updatePortfolioSection } from '../../../services/firestoreService';

const EducationEditor = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await getPortfolioSection('about');
      setData(result || { education: [], languages: [], interests: [] });
    } catch (err) { setError('Failed to load'); }
    finally { setLoading(false); }
  };

  const update = (key, value) => {
    setData(prev => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const moveArrayItem = (key, index, direction) => {
    let items = [...(data[key] || [])];
    if (direction === -1 && index > 0) {
      [items[index], items[index - 1]] = [items[index - 1], items[index]];
    } else if (direction === 1 && index < items.length - 1) {
      [items[index], items[index + 1]] = [items[index + 1], items[index]];
    } else {
      return;
    }
    update(key, items);
  };

  // ─── Education ───
  const updateEdu = (i, field, val) => {
    const items = [...data.education];
    items[i] = { ...items[i], [field]: val };
    update('education', items);
  };
  const addEdu = () => update('education', [...(data.education || []), { degree: '', school: '', year: '' }]);
  const removeEdu = (i) => update('education', data.education.filter((_, idx) => idx !== i));

  // ─── Languages ───
  const updateLang = (i, field, val) => {
    const items = [...data.languages];
    items[i] = { ...items[i], [field]: val };
    update('languages', items);
  };
  const addLang = () => update('languages', [...(data.languages || []), { name: '', proficiency: '', badge: '' }]);
  const removeLang = (i) => update('languages', data.languages.filter((_, idx) => idx !== i));

  // ─── Interests ───
  const updateInterest = (i, field, val) => {
    const items = [...data.interests];
    items[i] = { ...items[i], [field]: val };
    update('interests', items);
  };
  const addInterest = () => update('interests', [...(data.interests || []), { emoji: '', title: '', desc: '' }]);
  const removeInterest = (i) => update('interests', data.interests.filter((_, idx) => idx !== i));

  const handleSave = async () => {
    setSaving(true); setError('');
    try {
      await updatePortfolioSection('about', data);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="editor-loading"><div className="editor-spinner"></div>Loading...</div>;
  if (!data) return <div className="editor-empty">No data. Go to Settings → Seed Data first.</div>;

  return (
    <div className="editor-container">
      {/* Education */}
      <div className="editor-section">
        <h3 className="editor-section-title"><i className="ri-graduation-cap-line"></i> Education</h3>
        {(data.education || []).map((item, i) => (
          <div key={i} className="editor-card">
            <div className="editor-card-header">
              <span>Education {i + 1}</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button className="editor-btn-icon-neutral" onClick={() => moveArrayItem('education', i, -1)} disabled={i === 0} title="Move Up"><i className="ri-arrow-up-s-line"></i></button>
                <button className="editor-btn-icon-neutral" onClick={() => moveArrayItem('education', i, 1)} disabled={i === (data.education || []).length - 1} title="Move Down"><i className="ri-arrow-down-s-line"></i></button>
                <button className="editor-btn-icon" onClick={() => removeEdu(i)} title="Remove"><i className="ri-delete-bin-line"></i></button>
              </div>
            </div>
            <input className="editor-input" placeholder="Degree" value={item.degree} onChange={e => updateEdu(i, 'degree', e.target.value)} />
            <input className="editor-input" placeholder="School / University" value={item.school} onChange={e => updateEdu(i, 'school', e.target.value)} />
            <input className="editor-input" placeholder="Year" value={item.year} onChange={e => updateEdu(i, 'year', e.target.value)} />
          </div>
        ))}
        <button className="editor-btn editor-btn-small" onClick={addEdu}><i className="ri-add-line"></i> Add Education</button>
      </div>

      <div className="editor-divider"></div>

      {/* Languages */}
      <div className="editor-section">
        <h3 className="editor-section-title"><i className="ri-translate-2"></i> Languages</h3>
        {(data.languages || []).map((item, i) => (
          <div key={i} className="editor-card">
            <div className="editor-card-header">
              <span>{item.name || `Language ${i + 1}`}</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button className="editor-btn-icon-neutral" onClick={() => moveArrayItem('languages', i, -1)} disabled={i === 0} title="Move Up"><i className="ri-arrow-up-s-line"></i></button>
                <button className="editor-btn-icon-neutral" onClick={() => moveArrayItem('languages', i, 1)} disabled={i === (data.languages || []).length - 1} title="Move Down"><i className="ri-arrow-down-s-line"></i></button>
                <button className="editor-btn-icon" onClick={() => removeLang(i)} title="Remove"><i className="ri-delete-bin-line"></i></button>
              </div>
            </div>
            <input className="editor-input" placeholder="Language name" value={item.name} onChange={e => updateLang(i, 'name', e.target.value)} />
            <input className="editor-input" placeholder="Proficiency" value={item.proficiency} onChange={e => updateLang(i, 'proficiency', e.target.value)} />
            <input className="editor-input" placeholder="Badge (e.g. Native, Fluent)" value={item.badge} onChange={e => updateLang(i, 'badge', e.target.value)} />
          </div>
        ))}
        <button className="editor-btn editor-btn-small" onClick={addLang}><i className="ri-add-line"></i> Add Language</button>
      </div>

      <div className="editor-divider"></div>

      {/* Interests */}
      <div className="editor-section">
        <h3 className="editor-section-title"><i className="ri-heart-3-line"></i> Interests</h3>
        {(data.interests || []).map((item, i) => (
          <div key={i} className="editor-card">
            <div className="editor-card-header">
              <span>{item.emoji} {item.title || `Interest ${i + 1}`}</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button className="editor-btn-icon-neutral" onClick={() => moveArrayItem('interests', i, -1)} disabled={i === 0} title="Move Up"><i className="ri-arrow-up-s-line"></i></button>
                <button className="editor-btn-icon-neutral" onClick={() => moveArrayItem('interests', i, 1)} disabled={i === (data.interests || []).length - 1} title="Move Down"><i className="ri-arrow-down-s-line"></i></button>
                <button className="editor-btn-icon" onClick={() => removeInterest(i)} title="Remove"><i className="ri-delete-bin-line"></i></button>
              </div>
            </div>
            <div className="editor-row">
              <div className="editor-field" style={{ flex: '0 0 60px' }}>
                <label>Emoji</label>
                <input className="editor-input" value={item.emoji} onChange={e => updateInterest(i, 'emoji', e.target.value)} />
              </div>
              <div className="editor-field" style={{ flex: 1 }}>
                <label>Title</label>
                <input className="editor-input" value={item.title} onChange={e => updateInterest(i, 'title', e.target.value)} />
              </div>
            </div>
            <input className="editor-input" placeholder="Description" value={item.desc} onChange={e => updateInterest(i, 'desc', e.target.value)} />
          </div>
        ))}
        <button className="editor-btn editor-btn-small" onClick={addInterest}><i className="ri-add-line"></i> Add Interest</button>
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

export default EducationEditor;
