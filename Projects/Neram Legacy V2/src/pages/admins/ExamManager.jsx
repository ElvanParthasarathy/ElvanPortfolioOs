import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { db } from "../../firebase";
import { ref, onValue } from "firebase/database";

import { 
  RiTrophyLine, RiArrowRightSLine, RiTeamLine, RiLayoutGridLine, RiArrowLeftLine 
} from 'react-icons/ri';

const ExamManager = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const viewLevel = searchParams.get('elvl') || 'batches';
  const path = {
    batch: searchParams.get('eb') || '',
    dept: searchParams.get('ed') || '',
    sec: searchParams.get('es') || ''
  };

  const updateLevel = (level, newPath = {}) => {
    const params = {
      mod: 'exams',
      elvl: level,
      eb: newPath.batch || path.batch,
      ed: newPath.dept || path.dept,
      es: newPath.sec || path.sec
    };
    Object.keys(params).forEach(key => !params[key] && delete params[key]);
    setSearchParams(params);
  };

  const handleBack = () => {
    if (viewLevel === 'editor') updateLevel('secs', { sec: '' });
    else if (viewLevel === 'secs') updateLevel('depts', { dept: '' });
    else if (viewLevel === 'depts') updateLevel('batches', { batch: '' });
  };

  const [hierarchy, setHierarchy] = useState({});
  const [masterData, setMasterData] = useState({ courses: [], exams: [] });

  useEffect(() => {
    const unsub = onValue(ref(db, 'academic_hierarchy'), (snap) => setHierarchy(snap.val() || {}));
    return () => unsub();
  }, []);

  useEffect(() => {
    if (viewLevel === 'editor' && path.sec) {
      const examRef = ref(db, `schedules/${path.batch}/${path.dept}/${path.sec}`);
      const unsub = onValue(examRef, (snap) => {
        const data = snap.val() || {};
        setMasterData({ courses: data.courses || [], exams: data.exams || [] });
      });
      return () => unsub();
    }
  }, [viewLevel, path.batch, path.dept, path.sec]);

  const parseDate = (dateStr) => {
    if (!dateStr) return null;
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d);
  };

  const getSubjectName = (code) => {
    return masterData.courses.find(c => c.code === code)?.name || "Unknown Subject";
  };

  return (
    <div className="exam-manager-container admin-subpage animate-fade-in">
      <header className="explorer-header">
        <div className="breadcrumb-nav">
          {viewLevel !== 'batches' && (
            <button className="back-btn-minimal" onClick={handleBack} style={{marginRight: '12px'}}>
              <RiArrowLeftLine /> Back
            </button>
          )}
          <span className="crumb-btn" onClick={() => updateLevel('batches', {batch:'', dept:'', sec:''})}>Exams</span>
          {path.batch && <><RiArrowRightSLine /> <span className="crumb-btn" onClick={() => updateLevel('depts', {dept:'', sec:''})}>{path.batch}</span></>}
          {path.dept && <><RiArrowRightSLine /> <span className="crumb-btn" onClick={() => updateLevel('secs', {sec:''})}>{path.dept}</span></>}
          {path.sec && <><RiArrowRightSLine /> <span className="crumb-static">Sec {path.sec} (Read-Only View)</span></>}
        </div>
      </header>

      {viewLevel !== 'editor' ? (
        <div className="explorer-content explorer-grid">
          {viewLevel === 'batches' && Object.keys(hierarchy || {}).sort().reverse().map(b => (
            <div key={b} className="explorer-card" onClick={() => updateLevel('depts', {batch: b})}>
              <RiTeamLine className="card-icon" /> <div className="card-info"><h3>Batch {b}</h3><p>View Exams</p></div>
            </div>
          ))}
          {viewLevel === 'depts' && path.batch && Object.keys(hierarchy[path.batch] || {}).filter(k => k !== 'initialized').map(d => (
            <div key={d} className="explorer-card" onClick={() => updateLevel('secs', {dept: d})}>
              <RiLayoutGridLine className="card-icon" /> <div className="card-info"><h3>{d}</h3><p>Select Section</p></div>
            </div>
          ))}
          {viewLevel === 'secs' && path.batch && path.dept && (hierarchy[path.batch]?.[path.dept] || []).map(s => (
            <div key={s} className="explorer-card" onClick={() => updateLevel('editor', {sec: s})}>
              <div className="card-initial">{s}</div> <div className="card-info"><h3>Section {s}</h3><p>View Exams</p></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="exam-editor-workspace" style={{ display: 'block' }}>
          {/* PUBLISHED SECTION */}
          <div className="published-exams-section" style={{ maxWidth: '800px', margin: '0 auto' }}>
             <h3 className="section-divider-title" style={{ marginBottom: '20px' }}>Active Exam Timetables</h3>
             {masterData.exams.length === 0 ? (
               <p style={{ color: 'var(--text-sub)', textAlign: 'center', margin: '40px 0' }}>No active exam timetables published for this section.</p>
             ) : (
               (masterData.exams || []).map(ex => (
                 <div key={ex.id} className="settings-card published-exam-card" style={{ marginBottom: '25px', padding: '20px' }}>
                    <header className="published-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                      <div className="pub-title-group" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <RiTrophyLine className="icon-main" style={{ fontSize: '1.5rem', color: 'var(--accent)' }} />
                        <div>
                          <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-main)' }}>{ex.title} <span style={{ opacity: 0.6, fontSize: '0.9rem' }}>({ex.type})</span></h3>
                          <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: 'var(--text-sub)' }}>Visible: {parseDate(ex.startDate)?.toLocaleDateString('en-GB') || ex.startDate} to {parseDate(ex.endDate)?.toLocaleDateString('en-GB') || ex.endDate}</p>
                        </div>
                      </div>
                    </header>
                    
                    <table className="preview-table published-style" style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', textAlign: 'left' }}>
                          <th style={{ padding: '10px 5px', color: 'var(--accent)', fontSize: '0.85rem' }}>Date</th>
                          <th style={{ padding: '10px 5px', color: 'var(--accent)', fontSize: '0.85rem' }}>Subject</th>
                          <th style={{ padding: '10px 5px', color: 'var(--accent)', fontSize: '0.85rem' }}>Time</th>
                          <th style={{ padding: '10px 5px', color: 'var(--accent)', fontSize: '0.85rem' }}>Portion</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(ex.subjects || []).map((s, i) => (
                          <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                            <td style={{ padding: '12px 5px', color: 'var(--text-main)', fontSize: '0.9rem' }}>{parseDate(s.date)?.toLocaleDateString('en-GB') || s.date}</td>
                            <td style={{ padding: '12px 5px', color: 'var(--text-main)', fontSize: '0.9rem', textAlign: 'left' }}>
                              <strong>{s.code}</strong>: {getSubjectName(s.code)}
                            </td>
                            <td style={{ padding: '12px 5px', color: 'var(--text-main)', fontSize: '0.9rem' }}>{s.startTime} - {s.endTime}</td>
                            <td style={{ padding: '12px 5px', color: 'var(--text-main)', fontSize: '0.9rem' }}><span className="portion-badge" style={{ background: 'rgba(var(--accent-rgb), 0.08)', padding: '3px 8px', borderRadius: '4px', border: '1px solid rgba(var(--accent-rgb), 0.2)', fontSize: '0.8rem' }}>{s.portion}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
               ))
             )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamManager;