import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { db } from "../../firebase";
import { ref, onValue } from "firebase/database";
import { 
  RiCalendarEventLine, RiArrowRightSLine, RiTeamLine, RiLayoutGridLine, RiArrowLeftLine 
} from 'react-icons/ri';

const EventManager = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const viewLevel = searchParams.get('elvl') || 'batches';
  const path = {
    batch: searchParams.get('eb') || '',
    dept: searchParams.get('ed') || '',
    sec: searchParams.get('es') || ''
  };

  const updateLevel = (level, newPath = {}) => {
    const params = {
      mod: 'events',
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
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const unsub = onValue(ref(db, 'academic_hierarchy'), (snap) => setHierarchy(snap.val() || {}));
    return () => unsub();
  }, []);

  useEffect(() => {
    if (viewLevel === 'editor' && path.sec) {
      const eventsRef = ref(db, `events/${path.batch}/${path.dept}/${path.sec}`);
      const unsub = onValue(eventsRef, (snap) => {
        const data = snap.val() || [];
        const loadedEvents = Array.isArray(data) ? data : Object.values(data);
        setEvents(loadedEvents.sort((a, b) => new Date(a.date) - new Date(b.date)));
      });
      return () => unsub();
    }
  }, [viewLevel, path.batch, path.dept, path.sec]);

  const parseDate = (dateStr) => {
    if (!dateStr) return null;
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d);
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
          <span className="crumb-btn" onClick={() => updateLevel('batches', {batch:'', dept:'', sec:''})}>Events</span>
          {path.batch && <><RiArrowRightSLine /> <span className="crumb-btn" onClick={() => updateLevel('depts', {dept:'', sec:''})}>{path.batch}</span></>}
          {path.dept && <><RiArrowRightSLine /> <span className="crumb-btn" onClick={() => updateLevel('secs', {sec:''})}>{path.dept}</span></>}
          {path.sec && <><RiArrowRightSLine /> <span className="crumb-static">Sec {path.sec} (Read-Only View)</span></>}
        </div>
      </header>

      {viewLevel !== 'editor' ? (
        <div className="explorer-content explorer-grid">
          {viewLevel === 'batches' && Object.keys(hierarchy || {}).sort().reverse().map(b => (
            <div key={b} className="explorer-card" onClick={() => updateLevel('depts', {batch: b})}>
              <RiTeamLine className="card-icon" /> 
              <div className="card-info"><h3>Batch {b}</h3><p>View Events</p></div>
            </div>
          ))}
          {viewLevel === 'depts' && path.batch && Object.keys(hierarchy[path.batch] || {}).filter(k => k !== 'initialized').map(d => (
            <div key={d} className="explorer-card" onClick={() => updateLevel('secs', {dept: d})}>
              <RiLayoutGridLine className="card-icon" /> 
              <div className="card-info"><h3>{d}</h3><p>Select Section</p></div>
            </div>
          ))}
          {viewLevel === 'secs' && path.batch && path.dept && (hierarchy[path.batch]?.[path.dept] || []).map(s => (
            <div key={s} className="explorer-card" onClick={() => updateLevel('editor', {sec: s})}>
              <div className="card-initial">{s}</div> 
              <div className="card-info"><h3>Section {s}</h3><p>Open Event Manager</p></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="exam-editor-workspace" style={{ display: 'block' }}>
          {/* LIST CARD */}
          <div className="published-exams-section" style={{ maxWidth: '800px', margin: '0 auto' }}>
             <h3 className="section-divider-title" style={{ marginBottom: '20px' }}>Active Section Events</h3>
             
             <div className="settings-card" style={{ padding: '20px' }}>
                <table className="preview-table published-style" style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', textAlign: 'left' }}>
                      <th style={{ padding: '10px 5px', color: 'var(--accent)', fontSize: '0.85rem' }}>Date</th>
                      <th style={{ padding: '10px 5px', color: 'var(--accent)', fontSize: '0.85rem' }}>Event Details</th>
                      <th style={{ padding: '10px 5px', color: 'var(--accent)', fontSize: '0.85rem' }}>Type</th>
                      <th style={{ padding: '10px 5px', color: 'var(--accent)', fontSize: '0.85rem' }}>Timings</th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.length > 0 ? events.map((ev) => (
                      <tr key={ev.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <td style={{ padding: '12px 5px', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                          <div style={{fontWeight:'bold'}}>{parseDate(ev.date)?.toLocaleDateString('en-GB', {day:'2-digit', month:'short'})}</div>
                          <div style={{fontSize:'0.8em', color:'var(--text-sub)'}}>{parseDate(ev.date)?.getFullYear()}</div>
                        </td>
                        <td style={{ padding: '12px 5px', fontSize: '0.9rem', color: 'var(--text-main)', textAlign: 'left' }}>
                          <div style={{fontWeight:'600', color:'var(--text-main)'}}>{ev.title}</div>
                          <div style={{fontSize:'0.85em', color:'var(--text-sub)'}}>{ev.description}</div>
                        </td>
                        <td style={{ padding: '12px 5px', fontSize: '0.9rem' }}>
                          <span className={`portion-badge ${ev.type === 'FullDay' ? 'danger' : ev.type === 'HalfDay' ? 'warning' : 'success'}`}
                                style={{
                                  background: ev.type === 'FullDay' ? 'rgba(239, 68, 68, 0.1)' : ev.type === 'HalfDay' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                                  color: ev.type === 'FullDay' ? '#ef4444' : ev.type === 'HalfDay' ? '#f59e0b' : '#10b981',
                                  padding: '3px 8px',
                                  borderRadius: '4px',
                                  border: '1px solid currentColor',
                                  fontSize: '0.8rem'
                                }}>
                            {ev.type === 'FullDay' ? 'Full Day suspended' : ev.type === 'HalfDay' ? 'Half Day Class' : 'Regular Notice'}
                          </span>
                        </td>
                        <td style={{ padding: '12px 5px', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                           {ev.type === 'HalfDay' ? (
                             <span style={{fontFamily:'monospace'}}>{ev.startTime} - {ev.endTime}</span>
                           ) : (
                             <span style={{opacity:0.5}}>-</span>
                           )}
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan="4" style={{textAlign:'center', padding:'40px', color:'var(--text-sub)'}}>
                          No events added for this section.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventManager;