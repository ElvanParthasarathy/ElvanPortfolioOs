import React, { useState } from 'react';
import { Rnd } from 'react-rnd';

const MacWindow = ({ 
  id, 
  title, 
  icon, 
  isActive,
  isMinimized,
  onFocus, 
  onClose, 
  onMinimize,
  defaultWidth = 700,
  defaultHeight = 460,
  defaultX = 120,
  defaultY = 60,
  children 
}) => {
  const [maximized, setMaximized] = useState(false);
  const [closing, setClosing] = useState(false);
  const [pos, setPos] = useState({ x: defaultX, y: defaultY });
  const [size, setSize] = useState({ width: defaultWidth, height: defaultHeight });

  const handleMaximize = () => setMaximized(prev => !prev);

  const handleClose = (e) => {
    e.stopPropagation();
    setClosing(true);
    setTimeout(() => onClose(id), 180);
  };

  const handleMinimize = (e) => {
    e.stopPropagation();
    onMinimize(id);
  };

  if (isMinimized) return null;

  return (
    <Rnd
      size={maximized ? { width: '100%', height: '100%' } : size}
      position={maximized ? { x: 0, y: 0 } : pos}
      onDragStop={(e, d) => {
        if (!maximized) setPos({ x: d.x, y: d.y });
      }}
      onResize={(e, direction, ref, delta, position) => {
        setSize({ width: ref.offsetWidth, height: ref.offsetHeight });
        setPos(position);
      }}
      disableDragging={maximized}
      enableResizing={!maximized ? {
        top: true, right: true, bottom: true, left: true,
        topRight: true, bottomRight: true, bottomLeft: true, topLeft: true,
      } : false}
      minWidth={380}
      minHeight={260}
      bounds="parent"
      dragHandleClassName="drag-region"
      style={{ zIndex: isActive ? 100 : 10 }}
    >
      {/* Animation wrapper — this gets the transform animation so it doesn't fight react-rnd */}
      <div 
        className={`mac-win-outer ${isActive ? 'mac-win-active' : 'mac-win-inactive'} ${closing ? 'mac-win-closing' : 'mac-win-opening'}`}
        onMouseDown={() => onFocus(id)}
      >
        <div className="mac-win-frame">
          {/* Title bar — "drag-region" class makes this the drag handle */}
          <div className="mac-win-titlebar drag-region" onDoubleClick={handleMaximize}>
            {/* Stop propagation on dots so clicking them doesn't start a drag */}
            <div className="mac-win-dots" onMouseDown={(e) => e.stopPropagation()}>
              <button className="mac-wd mac-wd-close" onClick={handleClose}><svg viewBox="0 0 6 6"><path d="M0 0L6 6M6 0L0 6" stroke="currentColor" strokeWidth="1.2"/></svg></button>
              <button className="mac-wd mac-wd-min" onClick={handleMinimize}><svg viewBox="0 0 8 2"><path d="M0 1H8" stroke="currentColor" strokeWidth="1.2"/></svg></button>
              <button className="mac-wd mac-wd-max" onClick={(e) => { e.stopPropagation(); handleMaximize(); }}><svg viewBox="0 0 6 6"><path d="M0 1V0H5M1 6V5H6" stroke="currentColor" strokeWidth="1.2" fill="none"/></svg></button>
            </div>
            <span className="mac-win-title">
              {icon && <i className={icon}></i>}
              {title}
            </span>
          </div>
          
          {/* Content */}
          <div className="mac-win-body">
            {children}
          </div>
        </div>
      </div>
    </Rnd>
  );
};

export default MacWindow;
