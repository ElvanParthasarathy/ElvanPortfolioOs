import React, { useState, useEffect } from 'react';
import { db } from "../../firebase";
import { ref, onValue } from "firebase/database";
import { adminEmails } from "../../data/admins"; 
// Import the lock icon
import { RiLockLine } from 'react-icons/ri';

const AdminRoleManager = ({ userProfile }) => {
  const [users, setUsers] = useState({});
  const [loading, setLoading] = useState(true);

  // Fetch User Database
  useEffect(() => {
    const usersRef = ref(db, 'users');
    const unsub = onValue(usersRef, (snapshot) => {
      setUsers(snapshot.exists() ? snapshot.val() : {});
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const isSpecialAdmin = (email) => adminEmails.includes(email);

  const getRoleLabel = (role) => {
    const mapping = {
      'super_admin': 'Super Admin',
      'student_admin': 'Student Admin',
      'rep': 'Student Admin',
      'faculty': 'Admin',
      'admin': 'Admin'
    };
    return mapping[role] || (role ? role.replace('_', ' ') : 'Admin');
  };

  if (loading) return <div className="admin-loader">Syncing Permissions...</div>;

  return (
    <div className="admin-container">
      {/* --- ACTIVE ADMINS LIST --- */}
      <div className="admin-list-section">
        <h2 className="section-heading">Active Administrators</h2>
        <p className="helper-text" style={{ color: 'var(--text-sub)', fontSize: '0.85rem', marginBottom: '20px' }}>
          This is a read-only view of authenticated administrators in this legacy time capsule.
        </p>
        <div className="admin-grid">
          {Object.entries(users)
            .filter(([_, u]) => ['admin', 'super_admin', 'student_admin', 'rep', 'faculty'].includes(u.role) || isSpecialAdmin(u.email))
            .sort((a, b) => (a[1].displayName || "").localeCompare(b[1].displayName || ""))
            .map(([uid, u]) => (
              <div key={uid} className="admin-card">
                <div className="admin-info-wrap">
                  <img src={u.photoURL || ""} alt="" className="admin-avatar-main" />
                  <div className="admin-text-content">
                    <h4 className="admin-name-row">
                      {u.displayName} 
                      {/* SYSTEM LOCK ICON - Replaces text badge */}
                      {isSpecialAdmin(u.email) && (
                        <RiLockLine className="admin-system-lock-icon" title="Core System Administrator" />
                      )}
                    </h4>
                    <p className="admin-email-text">{u.email}</p>
                    <p className="role-subtext" style={{ fontSize: '11px', color: 'var(--accent-glow)', textTransform: 'capitalize', marginTop: '2px' }}>
                      {getRoleLabel(u.role)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default AdminRoleManager;