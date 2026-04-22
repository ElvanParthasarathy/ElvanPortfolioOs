import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../../firebase';
import MacMenuBar from './components/MacMenuBar';
import MacDock from './components/MacDock';
import MacWindow from './components/MacWindow';
import SettingsEditor from './editors/SettingsEditor';
import ProfileEditor from './editors/ProfileEditor';
import ExperienceEditor from './editors/ExperienceEditor';
import EducationEditor from './editors/EducationEditor';
import SkillsEditor from './editors/SkillsEditor';
import './AdminDashboard.css';

const AdminDesktop = () => {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [openApps, setOpenApps] = useState(['settings']); // Settings open by default
  const [activeAppId, setActiveAppId] = useState('settings');
  const [minimizedApps, setMinimizedApps] = useState([]);
  
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      } else {
        navigate('/admin/login');
      }
      setAuthChecked(true);
    });
    return () => unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/admin/login');
  };

  const apps = [
    { id: 'settings', name: 'System Settings', icon: 'ri-settings-3-fill', color: '#8e8e93', gradient: 'linear-gradient(135deg, #a0a0a5 0%, #636366 100%)' },
    { id: 'experience', name: 'Experience', icon: 'ri-briefcase-4-fill', color: '#ff9500', gradient: 'linear-gradient(135deg, #ffb340 0%, #ff9500 100%)' },
    { id: 'skills', name: 'Skills', icon: 'ri-code-s-slash-fill', color: '#34c759', gradient: 'linear-gradient(135deg, #5bd97f 0%, #30b855 100%)' },
    { id: 'profile', name: 'Profile', icon: 'ri-user-3-fill', color: '#007aff', gradient: 'linear-gradient(135deg, #5ac8fa 0%, #007aff 100%)' },
    { id: 'education', name: 'Education', icon: 'ri-graduation-cap-fill', color: '#af52de', gradient: 'linear-gradient(135deg, #da8fff 0%, #af52de 100%)' },
  ];

  const handleAppClick = (id) => {
    if (!openApps.includes(id)) {
      setOpenApps([...openApps, id]);
    }
    if (minimizedApps.includes(id)) {
      setMinimizedApps(minimizedApps.filter(appId => appId !== id));
    }
    setActiveAppId(id);
  };

  const handleCloseWindow = (id) => {
    setOpenApps(openApps.filter(appId => appId !== id));
    setMinimizedApps(minimizedApps.filter(appId => appId !== id));
    if (activeAppId === id) {
      const remaining = openApps.filter(appId => appId !== id);
      setActiveAppId(remaining.length > 0 ? remaining[remaining.length - 1] : null);
    }
  };

  const handleMinimizeWindow = (id) => {
    if (!minimizedApps.includes(id)) {
      setMinimizedApps([...minimizedApps, id]);
    }
  };

  const getActiveAppName = () => {
    if (!activeAppId) return 'Finder';
    const app = apps.find(a => a.id === activeAppId);
    return app ? app.name : 'Finder';
  };

  const renderEditor = (id) => {
    switch (id) {
      case 'settings': return <SettingsEditor />;
      case 'profile': return <ProfileEditor />;
      case 'experience': return <ExperienceEditor />;
      case 'education': return <EducationEditor />;
      case 'skills': return <SkillsEditor />;
      default: return <div className="mac-app-content"><p>Unknown app</p></div>;
    }
  };

  if (!authChecked) {
    return (
      <div className="mac-loading">
        <div className="mac-spinner"></div>
      </div>
    );
  }
  if (!user) return null;

  return (
    <div className="mac-desktop-root">
      <MacMenuBar activeApp={getActiveAppName()} onLogout={handleLogout} />

      <div className="mac-desktop-area">
        {openApps.map((id, index) => {
          const app = apps.find(a => a.id === id);
          if (!app) return null;

          return (
            <MacWindow
              key={id}
              id={id}
              title={app.name}
              icon={app.icon}
              isActive={activeAppId === id}
              isMinimized={minimizedApps.includes(id)}
              onFocus={(appId) => setActiveAppId(appId)}
              onClose={handleCloseWindow}
              onMinimize={handleMinimizeWindow}
              defaultX={80 + index * 40}
              defaultY={40 + index * 30}
              defaultWidth={720}
              defaultHeight={480}
            >
              {renderEditor(id)}
            </MacWindow>
          );
        })}
      </div>

      <MacDock 
        apps={apps} 
        openApps={openApps} 
        activeAppId={activeAppId} 
        onAppClick={handleAppClick} 
      />
    </div>
  );
};

export default AdminDesktop;
