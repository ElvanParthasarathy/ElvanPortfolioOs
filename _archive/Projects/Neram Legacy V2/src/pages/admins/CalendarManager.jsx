import React, { useState, useEffect } from 'react';
import { db } from "../../firebase";
import { ref, onValue } from "firebase/database";
import { 
  RiArrowRightSLine, RiTeamLine, RiArrowLeftLine 
} from 'react-icons/ri';

const CalendarManager = () => {
  const [hierarchy, setHierarchy] = useState({});
  const [viewLevel, setViewLevel] = useState(sessionStorage.getItem('cm_viewLevel') || 'batches');
  const [selectedBatch, setSelectedBatch] = useState(sessionStorage.getItem('cm_batch') || '');
  const [viewDate, setViewDate] = useState(new Date("2026-01-21")); // Default to locked date
  const [editableEvents, setEditableEvents] = useState([]);

  const parseAsLocal = (dateStr) => {
    if (dateStr.includes('T')) return new Date(dateStr);
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d);
  };

  useEffect(() => {
    onValue(ref(db, 'academic_hierarchy'), (snap) => setHierarchy(snap.val() || {}));
    if (viewLevel === 'editor' && selectedBatch) {
      onValue(ref(db, `calendars/${selectedBatch}`), (snap) => {
        if (snap.exists()) {
          const data = snap.val();
          setEditableEvents(data.events || []);
        }
      });
    }
  }, [viewLevel, selectedBatch]);

  const filteredEvents = editableEvents.filter(item => {
    const itemDate = parseAsLocal(item.date);
    return itemDate.getMonth() === viewDate.getMonth() && itemDate.getFullYear() === viewDate.getFullYear();
  });

  const groupedByDate = filteredEvents.reduce((acc, event) => {
    if (!acc[event.date]) acc[event.date] = [];
    acc[event.date].push(event);
    return acc;
  }, {});

  return (
    <div className="calendar-manager-container admin-subpage">
      <header className="explorer-header">
        <div className="breadcrumb-nav">
          {viewLevel === 'editor' ? (
             <button className="back-btn-minimal" onClick={() => setViewLevel('batches')}>
                <RiArrowLeftLine /> Back
             </button>
          ) : <span className="crumb-static">Calendar Manager</span>}
          {selectedBatch && viewLevel === 'editor' && (
            <>
              <RiArrowRightSLine /> 
              <span className="crumb-static">Batch {selectedBatch} (Read-Only View)</span>
            </>
          )}
        </div>
      </header>

      <div className="explorer-content" style={{ display: 'block', height: 'calc(100vh - 120px)', overflowY: 'auto' }}>
        {viewLevel === 'batches' ? (
          <div className="explorer-grid">
            {Object.keys(hierarchy).sort().reverse().map(batch => (
              <div key={batch} className="explorer-card" onClick={() => { setSelectedBatch(batch); setViewLevel('editor'); }}>
                <RiTeamLine className="card-icon" />
                <div className="card-info"><h3>Batch {batch}</h3><p>View Offline Calendar</p></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="calendar-admin-workspace" style={{ display: 'block' }}>
            
            {/* EVENT LIST VIEW */}
            <div className="calendar-editable-list settings-card" style={{ flex: '1' }}>
              <nav className="table-navigation" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <button className="nav-btn" onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))}>Prev</button>
                <h4 className="current-month-display">{viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h4>
                <button className="nav-btn" onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))}>Next</button>
              </nav>

              <div className="admin-table-wrapper">
                <table className="calendar-table">
                  <thead><tr><th>Date</th><th>Day</th><th>Events (Grouped)</th></tr></thead>
                  <tbody>
                    {Object.keys(groupedByDate).sort().map((dateStr) => {
                      const [year, month, day] = dateStr.split('-');
                      const displayDate = `${day}/${month}/${year}`;

                      return (
                        <tr key={dateStr}>
                          <td style={{ verticalAlign: 'top', whiteSpace: 'nowrap', padding: '12px', fontWeight: '600' }}>
                            {displayDate}
                          </td>
                          <td style={{ verticalAlign: 'top', padding: '12px' }}>
                            {new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' })}
                          </td>
                          <td style={{ padding: '12px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                              {groupedByDate[dateStr].map((event, i) => (
                                <div key={i} className="event-item-pill" style={{
                                  background: 'rgba(var(--accent-rgb), 0.06)',
                                  padding: '8px 14px',
                                  borderRadius: '8px',
                                  borderLeft: '4px solid var(--accent)',
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  gap: '15px'
                                }}>
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', flex: '1' }}>
                                    <strong style={{ fontSize: '0.95rem', color: 'var(--text-main)' }}>
                                      {event.title}
                                    </strong>
                                    <span style={{ 
                                      fontSize: '0.82rem', 
                                      opacity: 0.6, 
                                      fontWeight: '500',
                                      color: 'var(--text-sub)'
                                    }}>
                                      {event.fullTime}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CalendarManager;