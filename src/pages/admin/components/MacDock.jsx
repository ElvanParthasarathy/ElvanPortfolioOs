import React from 'react';
import { Dock, DockIcon } from './Dock';

const MacDock = ({ apps, openApps, activeAppId, onAppClick }) => {
  return (
    <div className="dock-outer">
      <Dock
        iconSize={48}
        iconMagnification={80}
        iconDistance={150}
        direction="bottom"
      >
        {apps.map((app) => (
          <DockIcon key={app.id}>
            <div
              className="dock-app-wrapper"
              onClick={() => onAppClick(app.id)}
            >
              <div className="dock-tooltip-label">{app.name}</div>
              <div
                className="dock-app-icon"
                style={{ background: app.gradient || app.color }}
              >
                <i className={app.icon}></i>
              </div>
              {openApps.includes(app.id) && (
                <div className="dock-running-dot"></div>
              )}
            </div>
          </DockIcon>
        ))}

        <div className="dock-separator"></div>

        <DockIcon>
          <div className="dock-app-wrapper">
            <div className="dock-tooltip-label">Trash</div>
            <div
              className="dock-app-icon"
              style={{ background: 'linear-gradient(135deg, #8e8e93, #636366)' }}
            >
              <i className="ri-delete-bin-line"></i>
            </div>
          </div>
        </DockIcon>
      </Dock>
    </div>
  );
};

export default MacDock;
