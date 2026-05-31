import React, { useState, useRef } from "react";
import { motion, type MotionValue } from "framer-motion";
import { useClickOutside } from "~/shared/hooks";

interface TaskbarItemProps {
  id: string;
  title: string;
  img: string;
  iconComponent?: JSX.Element;
  mouseX: MotionValue;
  desktop: boolean;
  openApp: (id: string) => void;
  closeApp?: (id: string) => void;
  isOpen: boolean;
  isActive?: boolean;
  link?: string;
  taskbarSize: number;
  taskbarMag: number;
  activePreviewId?: string | null;
  requestPreview?: (id: string) => void;
  cancelPreview?: () => void;
}

export default function TaskbarItem({
  id,
  title,
  img,
  iconComponent,
  openApp,
  closeApp,
  isOpen,
  isActive,
  link,
  activePreviewId,
  requestPreview,
  cancelPreview
}: TaskbarItemProps) {
  const [clicked, setClicked] = useState(false);
  const [showContextMenu, setShowContextMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useClickOutside(menuRef, () => setShowContextMenu(false));

  const showPreview = activePreviewId === id && !clicked;

  const handleMouseEnter = () => {
    if (!showContextMenu && requestPreview) requestPreview(id);
  };

  const handleMouseLeave = () => {
    if (cancelPreview) cancelPreview();
    setClicked(false);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    if (cancelPreview) cancelPreview();
    setShowContextMenu(true);
  };

  const imgClass = `w-full h-full object-contain transition-all duration-200 scale-100`;

  const containerClass = `w-7 h-7 flex items-center justify-center outline-none transition-all duration-200 group-active:scale-[0.90]`;

  return (
    <motion.li
      id={`dock-${id}`}
      initial={{ y: 30, opacity: 0, scale: 0.8, width: 0, margin: 0 }}
      animate={{ y: 0, opacity: 1, scale: 1, width: 44, margin: 2 }}
      exit={{ y: 30, opacity: 0, scale: 0.8, width: 0, margin: 0 }}
      transition={{ 
        y: { type: "spring", stiffness: 400, damping: 25, mass: 1 },
        scale: { type: "spring", stiffness: 400, damping: 25, mass: 1 },
        opacity: { duration: 0.2 },
        width: { type: "tween", duration: 0.25, ease: "easeOut" },
        margin: { type: "tween", duration: 0.25, ease: "easeOut" }
      }}
      onClick={() => {
        setClicked(true);
        if (cancelPreview) cancelPreview();
        console.log("TaskbarItem element clicked! ID:", id);
        openApp(id);
      }}
      onContextMenu={handleContextMenu}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative flex flex-col items-center justify-center h-[40px] rounded-md cursor-pointer group select-none pointer-events-auto z-10 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
    >

      {/* Render the icon directly on the taskbar with smooth hover effects, no nested background container! */}
      {link ? (
        <a href={link} target="_blank" rel="noreferrer" className={containerClass}>
          {iconComponent ? (
            <div className={`flex items-center justify-center ${imgClass} text-slate-700 dark:text-slate-200`}>
              {iconComponent}
            </div>
          ) : (
            <img
              src={img}
              alt={title}
              draggable={false}
              className={imgClass}
            />
          )}
        </a>
      ) : (
        <div className={containerClass}>
          {iconComponent ? (
            <div className={`flex items-center justify-center ${imgClass} text-slate-700 dark:text-slate-200`}>
              {iconComponent}
            </div>
          ) : (
            <img
              src={img}
              alt={title}
              draggable={false}
              className={imgClass}
            />
          )}
        </div>
      )}

      {/* Active Dot Indicator */}
      <div
        className={`absolute bottom-0 rounded-full bg-white/80 transition-all duration-300 ease-out ${
          isActive ? "w-[16px] h-[3px] opacity-100 scale-100" : isOpen ? "w-[6px] h-[3px] opacity-100 scale-100" : "w-[4px] h-[3px] opacity-0 scale-0"
        }`}
      />

      {/* Tooltip / Preview Card */}
      {isOpen ? (
        <div 
          onClick={(e) => {
            e.stopPropagation();
            setClicked(true);
            if (cancelPreview) cancelPreview();
            openApp(id);
          }}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className={`absolute bottom-[54px] left-1/2 -translate-x-1/2 p-1.5 bg-slate-100/90 dark:bg-[#202020]/90 backdrop-blur-2xl border border-slate-300/50 dark:border-white/5 rounded-lg shadow-2xl transition-all duration-200 pointer-events-auto z-[10000] flex flex-col items-center justify-between w-[160px] h-[120px] origin-bottom after:content-[''] after:absolute after:-bottom-[14px] after:left-0 after:w-full after:h-[14px] cursor-pointer ${
            showPreview && !showContextMenu ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'
          }`}>
          <div className="w-full flex items-center justify-start space-x-2 px-1 mb-1 flex-shrink-0">
            {iconComponent ? (
              <div className="w-4 h-4 flex items-center justify-center text-slate-700 dark:text-slate-200">
                {iconComponent}
              </div>
            ) : (
              <img src={img} className="w-4 h-4 object-contain" alt={title} />
            )}
            <span className="text-[13px] font-medium text-slate-800 dark:text-slate-200 truncate flex-1">{title}</span>
            {closeApp && (
              <button
                onClick={(e) => { e.stopPropagation(); closeApp(id); }}
                className="w-6 h-6 rounded flex items-center justify-center hover:bg-red-500/90 hover:text-white text-slate-500 dark:text-slate-400 transition-colors duration-150 cursor-pointer"
                title="Close"
              >
                <svg viewBox="0 0 12 12" className="w-3.5 h-3.5 fill-current">
                  <path d="M1.5 1.5L10.5 10.5M10.5 1.5L1.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                </svg>
              </button>
            )}
          </div>
          <div className="w-full flex-1 bg-white/80 dark:bg-[#000]/50 border border-slate-200/50 dark:border-white/5 rounded-md flex items-center justify-center overflow-hidden relative shadow-inner">
            <img src={img} className="w-10 h-10 opacity-40 object-contain drop-shadow-md" alt={title} />
          </div>
        </div>
      ) : (
        <div className={`absolute -top-[42px] left-1/2 -translate-x-1/2 px-3 py-1 bg-white/90 dark:bg-[#1c1c1e]/90 backdrop-blur-md text-slate-800 dark:text-slate-200 border border-slate-200/60 dark:border-white/10 rounded-md text-[12px] font-medium whitespace-nowrap transition-all duration-200 pointer-events-none shadow-sm z-[10000] origin-bottom ${
          showPreview && !showContextMenu ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
        }`}>
          {title}
        </div>
      )}

      {/* Right Click Context Menu */}
      {showContextMenu && (
        <div 
          ref={menuRef}
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-[54px] left-1/2 -translate-x-1/2 min-w-[160px] py-1.5 bg-white/95 dark:bg-[#1a1c24]/95 backdrop-blur-3xl border border-slate-200/60 dark:border-white/10 rounded-lg shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] z-[10000] flex flex-col origin-bottom animate-in fade-in zoom-in-95 duration-150 text-[#1a1a1a] dark:text-[#f3f3f3] text-[13px]"
        >
          <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-white/5 mb-1 mx-1.5 select-none">
            {title}
          </div>
          {isOpen && closeApp ? (
            <div
              onClick={(e) => { 
                e.stopPropagation(); 
                closeApp(id);
                setShowContextMenu(false);
              }}
              className="px-3 mx-1.5 py-1.5 flex items-center rounded-md transition-colors cursor-default hover:bg-slate-100 dark:hover:bg-white/10"
            >
              Quit App
            </div>
          ) : (
            <div
              onClick={(e) => { 
                e.stopPropagation(); 
                openApp(id);
                setShowContextMenu(false);
              }}
              className="px-3 mx-1.5 py-1.5 flex items-center rounded-md transition-colors cursor-default hover:bg-slate-100 dark:hover:bg-white/10"
            >
              Open
            </div>
          )}
        </div>
      )}
    </motion.li>
  );
}
