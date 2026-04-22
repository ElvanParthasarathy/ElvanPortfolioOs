import React, { useState, useEffect } from 'react';

const MacMenuBar = ({ activeApp, onLogout }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 10000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <div className="mac-menu">
      <div className="mac-menu-left">
        <button className="mac-menu-item mac-menu-apple">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="17" viewBox="0 0 814 1000" fill="currentColor">
            <path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76.5 0-103.7 40.8-165.9 40.8s-105.6-57.4-155.5-127.4c-58.8-82.2-106.3-211.6-106.3-334.8 0-196.6 127.7-300.9 253.3-300.9 66.7 0 122.3 43.8 164 43.8 39.6 0 101.4-46.5 177.3-46.5 28.6 0 131.6 2.5 199.3 97.8zM554.1 159.4c31.1-36.9 53.1-88.1 53.1-139.3 0-7.1-.6-14.3-1.9-20.1-50.6 1.9-110.8 33.7-147.1 75.8-28.7 32.4-55.7 83.6-55.7 135.5 0 7.8.7 15.6 1.3 18.1 2.5.3 6.5 1.3 10.5 1.3 45.3 0 102.5-30.4 139.8-71.3z"/>
          </svg>
        </button>
        <button className="mac-menu-item mac-menu-appname">{activeApp || 'Finder'}</button>
        <button className="mac-menu-item">File</button>
        <button className="mac-menu-item">Edit</button>
        <button className="mac-menu-item">View</button>
        <button className="mac-menu-item">Window</button>
        <button className="mac-menu-item">Help</button>
      </div>
      <div className="mac-menu-right">
        <button className="mac-menu-icon"><i className="ri-wifi-line"></i></button>
        <button className="mac-menu-icon"><i className="ri-battery-charge-line"></i></button>
        <button className="mac-menu-icon" onClick={onLogout} title="Log Out"><i className="ri-shut-down-line"></i></button>
        <button className="mac-menu-item mac-menu-clock">{formatTime(time)}</button>
      </div>
    </div>
  );
};

export default MacMenuBar;
