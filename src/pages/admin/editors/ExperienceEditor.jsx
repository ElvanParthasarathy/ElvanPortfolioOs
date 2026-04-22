import React, { useState, useEffect } from 'react';
import { getPortfolioSection, updatePortfolioSection } from '../../../services/firestoreService';

const ExperienceEditor = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await getPortfolioSection('experience');
      setData(result || { internships: [], certifications: { technical: [], personal: [] }, papers: [], workshops: [] });
    } catch (err) { setError('Failed to load'); }
    finally { setLoading(false); }
  };

  const update = (key, value) => {
    setData(prev => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const moveArrayItem = (key, index, direction, subKey = null) => {
    let items;
    if (subKey) {
      items = [...data[key][subKey]];
    } else {
      items = [...data[key]];
    }

    if (direction === -1 && index > 0) {
      [items[index], items[index - 1]] = [items[index - 1], items[index]];
    } else if (direction === 1 && index < items.length - 1) {
      [items[index], items[index + 1]] = [items[index + 1], items[index]];
    } else {
      return;
    }

    if (subKey) {
      update(key, { ...data[key], [subKey]: items });
    } else {
      update(key, items);
    }
  };

  // ─── Internships ───
  const updateInternship = (i, field, val) => {
    const items = [...data.internships];
    items[i] = { ...items[i], [field]: val };
    update('internships', items);
  };
  const addInternship = () => update('internships', [...data.internships, { role: '', meta: '', desc: '' }]);
  const removeInternship = (i) => update('internships', data.internships.filter((_, idx) => idx !== i));

  // ─── Certifications ───
  const updateCert = (type, i, field, val) => {
    const certs = { ...data.certifications };
    const items = [...certs[type]];
    items[i] = { ...items[i], [field]: val };
    certs[type] = items;
    update('certifications', certs);
  };
  const addCert = (type) => {
    const certs = { ...data.certifications };
    certs[type] = [...certs[type], { title: '', issuer: '', link: '' }];
    update('certifications', certs);
  };
  const removeCert = (type, i) => {
    const certs = { ...data.certifications };
    certs[type] = certs[type].filter((_, idx) => idx !== i);
    update('certifications', certs);
  };

  // ─── Papers ───
  const updatePaper = (i, field, val) => {
    const items = [...data.papers];
    items[i] = { ...items[i], [field]: val };
    update('papers', items);
  };
  const addPaper = () => update('papers', [...data.papers, { title: '', badge: '', meta: '', desc: '' }]);
  const removePaper = (i) => update('papers', data.papers.filter((_, idx) => idx !== i));

  // ─── Workshops ───
  const updateWorkshop = (i, val) => {
    const items = [...data.workshops];
    items[i] = { text: val };
    update('workshops', items);
  };
  const addWorkshop = () => update('workshops', [...data.workshops, { text: '' }]);
  const removeWorkshop = (i) => update('workshops', data.workshops.filter((_, idx) => idx !== i));

  const handleSave = async () => {
    setSaving(true); setError('');
    try {
      await updatePortfolioSection('experience', data);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="editor-loading"><div className="editor-spinner"></div>Loading...</div>;
  if (!data) return <div className="editor-empty">No data. Go to Settings → Seed Data first.</div>;

  return (
    <div className="editor-container">
      {/* Internships */}
      <div className="editor-section">
        <h3 className="editor-section-title"><i className="ri-building-2-line"></i> Internships</h3>
        {data.internships.map((item, i) => (
          <div key={i} className="editor-card">
            <div className="editor-card-header">
              <span>Internship {i + 1}</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button className="editor-btn-icon-neutral" onClick={() => moveArrayItem('internships', i, -1)} disabled={i === 0} title="Move Up"><i className="ri-arrow-up-s-line"></i></button>
                <button className="editor-btn-icon-neutral" onClick={() => moveArrayItem('internships', i, 1)} disabled={i === data.internships.length - 1} title="Move Down"><i className="ri-arrow-down-s-line"></i></button>
                <button className="editor-btn-icon" onClick={() => removeInternship(i)} title="Remove"><i className="ri-delete-bin-line"></i></button>
              </div>
            </div>
            <input className="editor-input" placeholder="Role / Company" value={item.role} onChange={e => updateInternship(i, 'role', e.target.value)} />
            <input className="editor-input" placeholder="Duration (e.g. Student Intern | June 2025)" value={item.meta} onChange={e => updateInternship(i, 'meta', e.target.value)} />
            <textarea className="editor-textarea" placeholder="Description" rows={2} value={item.desc} onChange={e => updateInternship(i, 'desc', e.target.value)} />
          </div>
        ))}
        <button className="editor-btn editor-btn-small" onClick={addInternship}><i className="ri-add-line"></i> Add Internship</button>
      </div>

      <div className="editor-divider"></div>

      {/* Technical Certifications */}
      <div className="editor-section">
        <h3 className="editor-section-title"><i className="ri-award-line"></i> Technical Certifications</h3>
        {(data.certifications?.technical || []).map((item, i) => (
          <div key={i} className="editor-card">
            <div className="editor-card-header">
              <span>Cert {i + 1}</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button className="editor-btn-icon-neutral" onClick={() => moveArrayItem('certifications', i, -1, 'technical')} disabled={i === 0} title="Move Up"><i className="ri-arrow-up-s-line"></i></button>
                <button className="editor-btn-icon-neutral" onClick={() => moveArrayItem('certifications', i, 1, 'technical')} disabled={i === (data.certifications?.technical || []).length - 1} title="Move Down"><i className="ri-arrow-down-s-line"></i></button>
                <button className="editor-btn-icon" onClick={() => removeCert('technical', i)} title="Remove"><i className="ri-delete-bin-line"></i></button>
              </div>
            </div>
            <input className="editor-input" placeholder="Title" value={item.title} onChange={e => updateCert('technical', i, 'title', e.target.value)} />
            <input className="editor-input" placeholder="Issuer" value={item.issuer} onChange={e => updateCert('technical', i, 'issuer', e.target.value)} />
            <input className="editor-input" placeholder="Link URL" value={item.link} onChange={e => updateCert('technical', i, 'link', e.target.value)} />
          </div>
        ))}
        <button className="editor-btn editor-btn-small" onClick={() => addCert('technical')}><i className="ri-add-line"></i> Add Technical Cert</button>
      </div>

      <div className="editor-divider"></div>

      {/* Personal Certifications */}
      <div className="editor-section">
        <h3 className="editor-section-title"><i className="ri-medal-line"></i> Personal Certifications</h3>
        {(data.certifications?.personal || []).map((item, i) => (
          <div key={i} className="editor-card">
            <div className="editor-card-header">
              <span>Cert {i + 1}</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button className="editor-btn-icon-neutral" onClick={() => moveArrayItem('certifications', i, -1, 'personal')} disabled={i === 0} title="Move Up"><i className="ri-arrow-up-s-line"></i></button>
                <button className="editor-btn-icon-neutral" onClick={() => moveArrayItem('certifications', i, 1, 'personal')} disabled={i === (data.certifications?.personal || []).length - 1} title="Move Down"><i className="ri-arrow-down-s-line"></i></button>
                <button className="editor-btn-icon" onClick={() => removeCert('personal', i)} title="Remove"><i className="ri-delete-bin-line"></i></button>
              </div>
            </div>
            <input className="editor-input" placeholder="Title" value={item.title} onChange={e => updateCert('personal', i, 'title', e.target.value)} />
            <input className="editor-input" placeholder="Issuer" value={item.issuer} onChange={e => updateCert('personal', i, 'issuer', e.target.value)} />
            <input className="editor-input" placeholder="Link URL" value={item.link} onChange={e => updateCert('personal', i, 'link', e.target.value)} />
          </div>
        ))}
        <button className="editor-btn editor-btn-small" onClick={() => addCert('personal')}><i className="ri-add-line"></i> Add Personal Cert</button>
      </div>

      <div className="editor-divider"></div>

      {/* Papers & Presentations */}
      <div className="editor-section">
        <h3 className="editor-section-title"><i className="ri-article-line"></i> Papers & Presentations</h3>
        {data.papers.map((item, i) => (
          <div key={i} className="editor-card">
            <div className="editor-card-header">
              <span>Paper {i + 1}</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button className="editor-btn-icon-neutral" onClick={() => moveArrayItem('papers', i, -1)} disabled={i === 0} title="Move Up"><i className="ri-arrow-up-s-line"></i></button>
                <button className="editor-btn-icon-neutral" onClick={() => moveArrayItem('papers', i, 1)} disabled={i === data.papers.length - 1} title="Move Down"><i className="ri-arrow-down-s-line"></i></button>
                <button className="editor-btn-icon" onClick={() => removePaper(i)} title="Remove"><i className="ri-delete-bin-line"></i></button>
              </div>
            </div>
            <input className="editor-input" placeholder="Title" value={item.title} onChange={e => updatePaper(i, 'title', e.target.value)} />
            <input className="editor-input" placeholder="Badge (e.g. 2nd Prize)" value={item.badge || ''} onChange={e => updatePaper(i, 'badge', e.target.value)} />
            <input className="editor-input" placeholder="Meta (venue & date)" value={item.meta} onChange={e => updatePaper(i, 'meta', e.target.value)} />
            <textarea className="editor-textarea" placeholder="Description (supports HTML)" rows={2} value={item.desc} onChange={e => updatePaper(i, 'desc', e.target.value)} />
          </div>
        ))}
        <button className="editor-btn editor-btn-small" onClick={addPaper}><i className="ri-add-line"></i> Add Paper</button>
      </div>

      <div className="editor-divider"></div>

      {/* Workshops */}
      <div className="editor-section">
        <h3 className="editor-section-title"><i className="ri-lightbulb-line"></i> Workshops</h3>
        {data.workshops.map((item, i) => (
          <div key={i} className="editor-list-item" style={{ alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginRight: '4px' }}>
              <button className="editor-btn-icon-neutral" onClick={() => moveArrayItem('workshops', i, -1)} disabled={i === 0} title="Move Up"><i className="ri-arrow-up-s-line"></i></button>
              <button className="editor-btn-icon-neutral" onClick={() => moveArrayItem('workshops', i, 1)} disabled={i === data.workshops.length - 1} title="Move Down"><i className="ri-arrow-down-s-line"></i></button>
            </div>
            <input className="editor-input" placeholder="Workshop text (supports HTML)" value={item.text} onChange={e => updateWorkshop(i, e.target.value)} />
            <button className="editor-btn-icon" onClick={() => removeWorkshop(i)} title="Remove"><i className="ri-delete-bin-line"></i></button>
          </div>
        ))}
        <button className="editor-btn editor-btn-small" onClick={addWorkshop}><i className="ri-add-line"></i> Add Workshop</button>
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

export default ExperienceEditor;
