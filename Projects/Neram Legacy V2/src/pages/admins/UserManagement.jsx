import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom'; 
import { db } from "../../firebase";
import { ref, onValue } from "firebase/database";
import { 
  RiUserSettingsLine, RiArrowLeftLine, 
  RiCloseLine, RiMailLine, RiGoogleFill, 
  RiArrowRightSLine, RiTeamLine, RiLayoutGridLine 
} from 'react-icons/ri';

const UserManagement = () => {
  // Data States
  const [users, setUsers] = useState({});
  const [hierarchy, setHierarchy] = useState({});
  const [loading, setLoading] = useState(true);

  // Hierarchy Navigation States
  const [viewLevel, setViewLevel] = useState('batches'); 
  const [currentPath, setCurrentPath] = useState({ batch: '', dept: '', sec: '' });

  // UI States
  const [selectedUser, setSelectedUser] = useState(null); 
  const [searchTerm, setSearchTerm] = useState("");

  // Ref to store scroll position
  const scrollPos = useRef(0);

  // 1. Fetch Data
  useEffect(() => {
    const hierarchyRef = ref(db, 'academic_hierarchy');
    const usersRef = ref(db, 'users');

    const unsubHierarchy = onValue(hierarchyRef, (snapshot) => {
      setHierarchy(snapshot.exists() ? snapshot.val() : {});
    });

    const unsubUsers = onValue(usersRef, (snapshot) => {
      setUsers(snapshot.exists() ? snapshot.val() : {});
      setLoading(false);
    });

    return () => {
      unsubHierarchy();
      unsubUsers();
    };
  }, []);

  // 2. SCROLL LOCK LOGIC
  useEffect(() => {
    const mainViewport = document.getElementById('main-viewport');

    if (selectedUser) {
      if (mainViewport) {
        scrollPos.current = mainViewport.scrollTop;
        mainViewport.style.overflow = 'hidden';
        mainViewport.scrollTop = scrollPos.current;
      }
    } else {
      if (mainViewport) {
        mainViewport.style.overflow = ''; 
        mainViewport.scrollTop = scrollPos.current;
      }
    }

    return () => {
      if (mainViewport) mainViewport.style.overflow = '';
    };
  }, [selectedUser]);

  // --- NAVIGATION LOGIC ---
  const handleDrillDown = (level, value) => {
    setCurrentPath(prev => ({ ...prev, [level]: value }));
    if (level === 'batch') setViewLevel('depts');
    if (level === 'dept') setViewLevel('secs');
    if (level === 'sec') setViewLevel('students');
  };

  const navigateBack = () => {
    if (viewLevel === 'students') setViewLevel('secs');
    else if (viewLevel === 'secs') setViewLevel('depts');
    else if (viewLevel === 'depts') setViewLevel('batches');
  };

  const resetToRoot = () => {
    setCurrentPath({ batch: '', dept: '', sec: '' });
    setViewLevel('batches');
  };

  const openUserModal = (u, uid) => {
    setSelectedUser({ 
      ...u, 
      uid
    });
  };

  const getProviderIcon = (u) => {
    if (u.photoURL?.includes('googleusercontent') || u.email?.endsWith('@rmd.ac.in')) {
      return <RiGoogleFill className="provider-icon google" title="Google Account" />;
    }
    return <RiMailLine className="provider-icon email" title="Email Account" />;
  };

  if (loading) return <div className="admin-loader">Syncing User Database...</div>;

  // --- MODAL JSX CONTENT ---
  const modalContent = selectedUser ? (
    <div className="modal-overlay animate-fade-in" style={{position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999}}>
      <div className="user-control-modal full-control animate-pop-in" style={{ maxWidth: '480px', background: 'var(--bg-card)', border: '1px solid rgba(var(--accent-rgb), 0.15)', borderRadius: '16px', overflow: 'hidden' }}>
        <div className="modal-header">
          <div className="modal-title">
            <RiUserSettingsLine />
            <h3>Profile Details</h3>
          </div>
          <RiCloseLine className="modal-close-btn" onClick={() => setSelectedUser(null)} />
        </div>

        <div className="modal-scroll-body" style={{ padding: '24px' }}>
          <div className="modal-section photo-sync-area" style={{ display: 'flex', gap: '20px', alignItems: 'center', marginBottom: '24px' }}>
            <img src={selectedUser.photoURL || "/default-avatar.png"} className="modal-avatar-preview" alt="" style={{ width: '80px', height: '80px', borderRadius: '50%', border: '2px solid rgba(var(--accent-rgb), 0.3)' }} />
            <div>
              <h3 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1.2rem', fontWeight: '700' }}>{selectedUser.displayName}</h3>
              <p style={{ margin: '4px 0 0 0', color: 'var(--text-sub)', fontSize: '0.9rem' }}>{selectedUser.email}</p>
            </div>
          </div>

          <div className="control-divider" style={{ borderTop: '1px solid rgba(var(--accent-rgb), 0.1)', padding: '12px 0 6px 0', fontSize: '0.8rem', fontWeight: '600', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Personal Information</div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-sub)', display: 'block', marginBottom: '4px', fontWeight: '500' }}>Gender</label>
              <div style={{ color: 'var(--text-main)', fontSize: '0.95rem', fontWeight: '500' }}>{selectedUser.gender || 'Not specified'}</div>
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-sub)', display: 'block', marginBottom: '4px', fontWeight: '500' }}>Date of Birth</label>
              <div style={{ color: 'var(--text-main)', fontSize: '0.95rem', fontWeight: '500' }}>{selectedUser.dob || 'Not specified'}</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-sub)', display: 'block', marginBottom: '4px', fontWeight: '500' }}>Mobile Number</label>
              <div style={{ color: 'var(--text-main)', fontSize: '0.95rem', fontWeight: '500' }}>{selectedUser.mobile || 'Not specified'}</div>
            </div>
          </div>

          <div className="control-divider" style={{ borderTop: '1px solid rgba(var(--accent-rgb), 0.1)', padding: '12px 0 6px 0', fontSize: '0.8rem', fontWeight: '600', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Academic details</div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-sub)', display: 'block', marginBottom: '4px', fontWeight: '500' }}>Register Number</label>
              <div style={{ color: 'var(--text-main)', fontSize: '0.95rem', fontWeight: '500' }}>{selectedUser.registerNo || 'Not specified'}</div>
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-sub)', display: 'block', marginBottom: '4px', fontWeight: '500' }}>Designation</label>
              <div style={{ color: 'var(--text-main)', fontSize: '0.95rem', fontWeight: '500', textTransform: 'capitalize' }}>
                {selectedUser.role ? selectedUser.role.replace('_', ' ') : 'Student'}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-sub)', display: 'block', marginBottom: '4px', fontWeight: '500' }}>Batch</label>
              <div style={{ color: 'var(--text-main)', fontSize: '0.95rem', fontWeight: '500' }}>{selectedUser.batch || 'Not specified'}</div>
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-sub)', display: 'block', marginBottom: '4px', fontWeight: '500' }}>Department</label>
              <div style={{ color: 'var(--text-main)', fontSize: '0.95rem', fontWeight: '500' }}>{selectedUser.department || 'Not specified'}</div>
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-sub)', display: 'block', marginBottom: '4px', fontWeight: '500' }}>Section</label>
              <div style={{ color: 'var(--text-main)', fontSize: '0.95rem', fontWeight: '500' }}>{selectedUser.section || 'Not specified'}</div>
            </div>
          </div>
        </div>

        <div className="modal-footer" style={{ justifyContent: 'flex-end', padding: '16px 24px', borderTop: '1px solid rgba(var(--accent-rgb), 0.1)' }}>
          <button className="btn-cancel" onClick={() => setSelectedUser(null)} style={{ padding: '8px 20px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: 'none', color: 'var(--text-main)', cursor: 'pointer', fontWeight: '600' }}>Close details</button>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <div className="admin-subpage">
      <header className="explorer-header">
        <div className="breadcrumb-nav">
          <span className="crumb-btn" onClick={resetToRoot}>Directory</span>
          {currentPath.batch && <><RiArrowRightSLine /> <span className="crumb-btn" onClick={() => setViewLevel('depts')}>{currentPath.batch}</span></>}
          {currentPath.dept && <><RiArrowRightSLine /> <span className="crumb-btn" onClick={() => setViewLevel('secs')}>{currentPath.dept}</span></>}
          {currentPath.sec && <><RiArrowRightSLine /> <span className="crumb-static">Sec {currentPath.sec}</span></>}
        </div>
        {viewLevel !== 'batches' && (
          <button className="explorer-back-btn" onClick={navigateBack}>
            <RiArrowLeftLine /> Back
          </button>
        )}
      </header>

      {viewLevel === 'students' && (
        <div className="admin-card search-card">
          <input 
            type="text" 
            placeholder="Search students in this section..." 
            className="admin-input search-input"
            onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
          />
        </div>
      )}

      <div className="explorer-view animate-fade-in">
        {viewLevel === 'batches' && (
          <div className="explorer-grid">
            {Object.keys(hierarchy).sort().reverse().map(batch => (
              <div key={batch} className="explorer-card" onClick={() => handleDrillDown('batch', batch)}>
                <RiTeamLine className="card-icon" />
                <div className="card-info">
                  <h3>Batch {batch}</h3>
                  <p>Explore Departments</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {viewLevel === 'depts' && (
          <div className="explorer-grid">
            {Object.keys(hierarchy[currentPath.batch] || {})
              .filter(k => k !== 'initialized')
              .map(dept => (
                <div key={dept} className="explorer-card variant-dept" onClick={() => handleDrillDown('dept', dept)}>
                  <RiLayoutGridLine className="card-icon" />
                  <div className="card-info">
                    <h3>{dept}</h3>
                    <p>Select Section</p>
                  </div>
                </div>
              ))}
          </div>
        )}

        {viewLevel === 'secs' && (
          <div className="explorer-grid">
            {hierarchy[currentPath.batch][currentPath.dept]?.map(sec => (
              <div key={sec} className="explorer-card variant-sec" onClick={() => handleDrillDown('sec', sec)}>
                <div className="card-initial">{sec}</div>
                <div className="card-info">
                  <h3>Section {sec}</h3>
                  <p>View Alphabetical List</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {viewLevel === 'students' && (
          <div className="user-directory-grid">
            {Object.entries(users)
              .filter(([_, u]) => u.batch === currentPath.batch && u.department === currentPath.dept && u.section === currentPath.sec)
              .filter(([_, u]) => u.displayName?.toLowerCase().includes(searchTerm) || u.registerNo?.includes(searchTerm))
              .sort((a, b) => (a[1].displayName || "").localeCompare(b[1].displayName || ""))
              .map(([uid, u]) => (
                <div key={uid} className="user-management-card" onClick={() => openUserModal(u, uid)}>
                  <div className="card-top">
                    <img src={u.photoURL || "/default-avatar.png"} className="user-card-avatar" alt="" />
                    {getProviderIcon(u)}
                  </div>
                  <div className="card-info">
                    <h4 className="u-name">{u.displayName || 'Unnamed User'}</h4>
                    <p className="u-email">{u.email}</p>
                    <div className="u-badges">
                      <span className="u-tag">{u.registerNo || 'No Reg No'}</span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {selectedUser && ReactDOM.createPortal(modalContent, document.body)}
    </div>
  );
};

export default UserManagement;