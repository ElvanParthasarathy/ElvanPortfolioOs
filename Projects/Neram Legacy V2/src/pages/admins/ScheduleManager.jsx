import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { db } from "../../firebase";
import { ref, onValue } from "firebase/database";
import { 
  RiCalendarScheduleLine, RiArrowRightSLine, RiTeamLine, 
  RiLayoutGridLine, RiBookOpenLine, RiUserVoiceLine, RiArrowLeftLine 
} from 'react-icons/ri';

const ScheduleManager = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  
  const viewLevel = searchParams.get('slvl') || 'batches';
  const path = {
    batch: searchParams.get('sb') || '',
    dept: searchParams.get('sd') || '',
    sec: searchParams.get('ss') || ''
  };

  const updateLevel = (level, newPath = {}) => {
    const params = {
      mod: 'schedules',
      slvl: level,
      sb: newPath.batch !== undefined ? newPath.batch : path.batch,
      sd: newPath.dept !== undefined ? newPath.dept : path.dept,
      ss: newPath.sec !== undefined ? newPath.sec : path.sec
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
  const [activeTab, setActiveTab] = useState('courses');

  const [masterData, setMasterData] = useState({
    courses: [],
    counseling: { counselors: [], coordinators: {} },
    timetable: { Tuesday: Array(7).fill(""), Wednesday: Array(7).fill(""), Thursday: Array(7).fill(""), Friday: Array(7).fill(""), Saturday: Array(7).fill("") }
  });

  useEffect(() => {
    const unsub = onValue(ref(db, 'academic_hierarchy'), (snap) => setHierarchy(snap.val() || {}));
    return () => unsub();
  }, []);

  useEffect(() => {
    if (viewLevel === 'editor' && path.sec) {
      const scheduleRef = ref(db, `schedules/${path.batch}/${path.dept}/${path.sec}`);
      const unsub = onValue(scheduleRef, (snap) => {
        const data = snap.val();
        setMasterData({
          courses: data?.courses || [],
          counseling: {
            counselors: data?.counseling?.counselors || [],
            coordinators: data?.counseling?.coordinators || {}
          },
          timetable: data?.timetable || {
            Tuesday: Array(7).fill(""), Wednesday: Array(7).fill(""),
            Thursday: Array(7).fill(""), Friday: Array(7).fill(""), Saturday: Array(7).fill("")
          }
        });
      });
      return () => unsub();
    }
  }, [viewLevel, path.batch, path.dept, path.sec]);

  return (
    <div className="admin-subpage animate-fade-in">
      <header className="explorer-header">
        <div className="breadcrumb-nav">
          {viewLevel !== 'batches' && (
            <button className="back-btn-minimal" onClick={handleBack} style={{marginRight: '12px'}}>
              <RiArrowLeftLine /> Back
            </button>
          )}
          
          <span className="crumb-btn" onClick={() => updateLevel('batches', {batch:'', dept:'', sec:''})}>Schedules</span>
          {path.batch && <><RiArrowRightSLine /> <span className="crumb-btn" onClick={() => updateLevel('depts', {dept:'', sec:''})}>{path.batch}</span></>}
          {path.dept && <><RiArrowRightSLine /> <span className="crumb-btn" onClick={() => updateLevel('secs', {sec:''})}>{path.dept}</span></>}
          {path.sec && <><RiArrowRightSLine /> <span className="crumb-static">Sec {path.sec} (Read-Only View)</span></>}
        </div>
      </header>

      {viewLevel !== 'editor' ? (
        <div className="explorer-content">
          {viewLevel === 'batches' && (
            <div className="explorer-grid">
              {Object.keys(hierarchy).sort().reverse().map(b => (
                <div key={b} className="explorer-card" onClick={() => updateLevel('depts', {batch: b})}>
                  <RiTeamLine className="card-icon" />
                  <div className="card-info"><h3>Batch {b}</h3><p>View Schedules</p></div>
                </div>
              ))}
            </div>
          )}
          {viewLevel === 'depts' && (
             <div className="explorer-grid">
                {Object.keys(hierarchy[path.batch] || {}).map(d => (
                <div key={d} className="explorer-card" onClick={() => updateLevel('secs', {dept: d})}>
                    <RiLayoutGridLine className="card-icon" />
                    <div className="card-info"><h3>{d}</h3><p>Select Section</p></div>
                </div>
                ))}
            </div>
          )}
          {viewLevel === 'secs' && (
             <div className="explorer-grid">
                {(hierarchy[path.batch]?.[path.dept] || []).map(s => (
                <div key={s} className="explorer-card" onClick={() => updateLevel('editor', {sec: s})}>
                    <div className="card-initial">{s}</div>
                    <div className="card-info"><h3>Section {s}</h3><p>View Data</p></div>
                </div>
                ))}
            </div>
          )}
        </div>
      ) : (
        <div className="schedule-editor-workspace">
          <nav className="editor-tabs">
            <button className={activeTab === 'courses' ? 'active' : ''} onClick={() => setActiveTab('courses')}><RiBookOpenLine /> Courses</button>
            <button className={activeTab === 'timetable' ? 'active' : ''} onClick={() => setActiveTab('timetable')}><RiCalendarScheduleLine /> Timetable</button>
            <button className={activeTab === 'counseling' ? 'active' : ''} onClick={() => setActiveTab('counseling')}><RiUserVoiceLine /> Counseling</button>
          </nav>

          <div className="tab-content-area">
            {activeTab === 'timetable' && (
              <div className="timetable-builder">
                <table className="admin-timetable">
                  <thead><tr><th>Day</th>{[1,2,3,4,5,6,7].map(n => <th key={n}>P{n}</th>)}</tr></thead>
                  <tbody>
                    {['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(day => (
                      <tr key={day}>
                        <td className="day-label">{day}</td>
                        {[0,1,2,3,4,5,6].map(idx => (
                          <td key={idx}>
                            <span className="cell-static-text">{masterData.timetable?.[day]?.[idx] || "-"}</span>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'courses' && (
              <div className="course-manager">
                <div className="items-list">
                    {(masterData.courses || []).map((c, i) => (
                        <div key={i} className="list-item-card" style={{ padding: '15px 20px' }}>
                            <div className="item-main">
                              <strong style={{ color: 'var(--accent)', fontSize: '1rem' }}>{c.code}</strong> - {c.name}
                              <span className="item-meta-info" style={{ display: 'block', marginTop: '4px', opacity: 0.7, fontSize: '0.85rem' }}>
                                Faculty: {c.faculty || 'No Faculty'} • {c.periods || 0} Periods
                              </span>
                            </div>
                        </div>
                    ))}
                </div>
              </div>
            )}

            {activeTab === 'counseling' && (
              <div className="counseling-manager-grid">
                <div className="settings-card" style={{ padding: '20px' }}>
                  <h3 style={{ marginBottom: '15px', color: 'var(--accent)' }}>Coordinators</h3>
                  {['Class Advisor', 'Year Coordinator', 'Chairperson'].map(role => (
                    <div className="field-group-horizontal" key={role} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', paddingBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>{role}</span>
                      <span style={{ color: 'var(--text-sub)' }}>{masterData.counseling?.coordinators?.[role] || "Not Assigned"}</span>
                    </div>
                  ))}
                </div>
                <div className="settings-card" style={{ padding: '20px' }}>
                  <h3 style={{ marginBottom: '15px', color: 'var(--accent)' }}>Counselors List</h3>
                  <div className="counselor-pills" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {(masterData.counseling?.counselors || []).map((name, i) => (
                      <div key={i} className="counselor-pill" style={{ padding: '6px 14px', background: 'rgba(var(--accent-rgb), 0.08)', borderRadius: '8px', border: '1px solid rgba(var(--accent-rgb), 0.2)', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                        <span>{name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ScheduleManager;