import React, { useState, useEffect } from 'react';
import { getPortfolioSection, updatePortfolioSection } from '../../../services/firestoreService';

const SkillsEditor = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await getPortfolioSection('skills');
      setData(result || { categories: [] });
    } catch (err) { setError('Failed to load'); }
    finally { setLoading(false); }
  };

  const updateCategory = (i, field, val) => {
    const cats = [...data.categories];
    cats[i] = { ...cats[i], [field]: val };
    setData({ ...data, categories: cats });
    setSaved(false);
  };

  const moveCategory = (index, direction) => {
    const cats = [...data.categories];
    if (direction === -1 && index > 0) {
      [cats[index], cats[index - 1]] = [cats[index - 1], cats[index]];
    } else if (direction === 1 && index < cats.length - 1) {
      [cats[index], cats[index + 1]] = [cats[index + 1], cats[index]];
    } else {
      return;
    }
    setData({ ...data, categories: cats });
    setSaved(false);
  };

  const updateTag = (catIdx, tagIdx, val) => {
    const cats = [...data.categories];
    const tags = [...cats[catIdx].tags];
    tags[tagIdx] = val;
    cats[catIdx] = { ...cats[catIdx], tags };
    setData({ ...data, categories: cats });
    setSaved(false);
  };

  const moveTag = (catIdx, tagIdx, direction) => {
    const cats = [...data.categories];
    const tags = [...cats[catIdx].tags];
    if (direction === -1 && tagIdx > 0) {
      [tags[tagIdx], tags[tagIdx - 1]] = [tags[tagIdx - 1], tags[tagIdx]];
    } else if (direction === 1 && tagIdx < tags.length - 1) {
      [tags[tagIdx], tags[tagIdx + 1]] = [tags[tagIdx + 1], tags[tagIdx]];
    } else {
      return;
    }
    cats[catIdx] = { ...cats[catIdx], tags };
    setData({ ...data, categories: cats });
    setSaved(false);
  };

  const addTag = (catIdx) => {
    const cats = [...data.categories];
    cats[catIdx] = { ...cats[catIdx], tags: [...cats[catIdx].tags, ''] };
    setData({ ...data, categories: cats });
  };

  const removeTag = (catIdx, tagIdx) => {
    const cats = [...data.categories];
    cats[catIdx] = { ...cats[catIdx], tags: cats[catIdx].tags.filter((_, i) => i !== tagIdx) };
    setData({ ...data, categories: cats });
  };

  const addCategory = () => {
    setData({
      ...data,
      categories: [...data.categories, { title: '', icon: 'ri-code-s-slash-line', tags: [] }]
    });
  };

  const removeCategory = (i) => {
    setData({ ...data, categories: data.categories.filter((_, idx) => idx !== i) });
  };

  const handleSave = async () => {
    setSaving(true); setError('');
    try {
      await updatePortfolioSection('skills', data);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="editor-loading"><div className="editor-spinner"></div>Loading...</div>;
  if (!data) return <div className="editor-empty">No data. Go to Settings → Seed Data first.</div>;

  return (
    <div className="editor-container">
      {data.categories.map((cat, ci) => (
        <React.Fragment key={ci}>
          {ci > 0 && <div className="editor-divider"></div>}
          <div className="editor-section">
            <div className="editor-card-header">
              <h3 className="editor-section-title">
                <i className={cat.icon}></i> {cat.title || `Category ${ci + 1}`}
              </h3>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button className="editor-btn-icon-neutral" onClick={() => moveCategory(ci, -1)} disabled={ci === 0} title="Move Up"><i className="ri-arrow-up-s-line"></i></button>
                <button className="editor-btn-icon-neutral" onClick={() => moveCategory(ci, 1)} disabled={ci === data.categories.length - 1} title="Move Down"><i className="ri-arrow-down-s-line"></i></button>
                <button className="editor-btn-icon" onClick={() => removeCategory(ci)} title="Remove">
                  <i className="ri-delete-bin-line"></i>
                </button>
              </div>
            </div>

            <div className="editor-row">
              <div className="editor-field" style={{ flex: 1 }}>
                <label>Title</label>
                <input className="editor-input" value={cat.title} onChange={e => updateCategory(ci, 'title', e.target.value)} />
              </div>
              <div className="editor-field" style={{ flex: '0 0 200px' }}>
                <label>Icon class</label>
                <input className="editor-input" value={cat.icon} onChange={e => updateCategory(ci, 'icon', e.target.value)} />
              </div>
            </div>

            <label className="editor-label">Skills</label>
            <div className="editor-tags-edit">
              {cat.tags.map((tag, ti) => (
                <div key={ti} className="editor-tag-item">
                  <button className="editor-btn-icon-neutral" onClick={() => moveTag(ci, ti, -1)} disabled={ti === 0} style={{ padding: '0 2px' }}><i className="ri-arrow-left-s-line"></i></button>
                  <input className="editor-input editor-input-sm" value={tag} onChange={e => updateTag(ci, ti, e.target.value)} />
                  <button className="editor-btn-icon-neutral" onClick={() => moveTag(ci, ti, 1)} disabled={ti === cat.tags.length - 1} style={{ padding: '0 2px' }}><i className="ri-arrow-right-s-line"></i></button>
                  <button className="editor-btn-icon-sm" onClick={() => removeTag(ci, ti)}>×</button>
                </div>
              ))}
              <button className="editor-btn editor-btn-small" onClick={() => addTag(ci)}>
                <i className="ri-add-line"></i> Add Skill
              </button>
            </div>
          </div>
        </React.Fragment>
      ))}

      <div className="editor-divider"></div>
      <button className="editor-btn editor-btn-small" onClick={addCategory}>
        <i className="ri-add-line"></i> Add Category
      </button>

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

export default SkillsEditor;
