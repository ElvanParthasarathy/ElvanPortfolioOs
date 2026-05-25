import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '~/firebase';
import StatusBar from '~/components/menus/StatusBar';
import Taskbar from '~/components/dock/Taskbar';
import AppWindow from '~/components/AppWindow';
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
  const [maxApps, setMaxApps] = useState({});
  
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
    { id: 'settings', name: 'System Settings', icon: 'ri-settings-3-fill', img: '/img/icons/settings.png', color: '#8e8e93', gradient: 'linear-gradient(135deg, #a0a0a5 0%, #636366 100%)' },
    { id: 'experience', name: 'Experience', icon: 'ri-briefcase-4-fill', img: '/img/icons/experience.png', color: '#ff9500', gradient: 'linear-gradient(135deg, #ffb340 0%, #ff9500 100%)' },
    { id: 'skills', name: 'Skills', icon: 'ri-code-s-slash-fill', img: '/img/icons/skills.png', color: '#34c759', gradient: 'linear-gradient(135deg, #5bd97f 0%, #30b855 100%)' },
    { id: 'profile', name: 'Profile', icon: 'ri-user-3-fill', img: '/img/icons/profile.png', color: '#007aff', gradient: 'linear-gradient(135deg, #5ac8fa 0%, #007aff 100%)' },
    { id: 'education', name: 'Education', icon: 'ri-graduation-cap-fill', img: '/img/icons/education.png', color: '#af52de', gradient: 'linear-gradient(135deg, #da8fff 0%, #af52de 100%)' },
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

  const handleMinimizeWindowClick = (id) => {
    if (!minimizedApps.includes(id)) {
      setMinimizedApps([...minimizedApps, id]);
      const remaining = openApps.filter(appId => appId !== id && !minimizedApps.includes(appId));
      setActiveAppId(remaining.length > 0 ? remaining[remaining.length - 1] : null);
    }
  };

  const handleMaximizeWindow = (id) => {
    setMaxApps(prev => ({ ...prev, [id]: !prev[id] }));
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
      <StatusBar 
        title={getActiveAppName() || "Finder"}
        setLogin={(val) => { if (!val) handleLogout(); }}
        shutMac={handleLogout}
        restartMac={handleLogout}
        sleepMac={handleLogout}
        setSearchBtnRef={() => {}}
        toggleSearch={() => {}}
        hide={false}
      />

      <div className="mac-desktop-area">
        <div className="window-bound z-10 absolute" style={{ top: 8 }}>
          {openApps.map((id, index) => {
            const app = apps.find(a => a.id === id);
            if (!app) return null;

            return (
              <AppWindow
                key={id}
                id={id}
                title={app.name}
                min={minimizedApps.includes(id)}
                max={!!maxApps[id]}
                width={720}
                height={480}
                x={80 + index * 40}
                y={40 + index * 30}
                z={activeAppId === id ? 100 : 10}
                focus={handleAppClick}
                close={handleCloseWindow}
                setMin={handleMinimizeWindow}
                setMax={handleMaximizeWindow}
              >
                {renderEditor(id)}
              </AppWindow>
            );
          })}
        </div>
      </div>

      <Taskbar 
        open={handleAppClick}
        minimize={handleMinimizeWindowClick}
        showApps={apps.reduce((acc, app) => ({ ...acc, [app.id]: openApps.includes(app.id) }), {})}
        customApps={apps}
        onLogout={handleLogout}
        activeAppId={activeAppId}
      />
    </div>
  );
};

export default AdminDesktop;
