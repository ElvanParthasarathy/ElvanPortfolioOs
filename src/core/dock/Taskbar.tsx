import { useState, useRef, useCallback, useEffect } from "react";
import { useMotionValue, AnimatePresence, motion } from "framer-motion";
import { format } from "date-fns";
import { apps as defaultApps } from "~/shared/configs";
import TaskbarItem from "./TaskbarItem";
import "./Taskbar.css";

const TaskbarClock = () => {
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setDate(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timePart = format(date, "hh:mm");
  const ampm = format(date, "a");
  const tamilAmPm = ampm.toUpperCase() === 'AM' ? 'முற்பகல்' : 'பிற்பகல்';

  return (
    <div className="absolute right-4 h-full flex flex-col items-end pt-[11px] text-white text-[12px] antialiased pointer-events-auto cursor-default select-none px-2 rounded">
      <div className="font-semibold leading-[16px] m-0 p-0 flex items-center gap-1">
        <span style={{ fontFamily: '"ElvanSans", sans-serif', fontSize: '13px', transform: 'translateY(-1px)' }}>{tamilAmPm}</span>
        <span>{timePart}</span>
      </div>
      <div className="font-medium opacity-90 leading-[14px] text-[11px] m-0 p-0">{format(date, "dd/MM/yyyy")}</div>
    </div>
  );
};

interface TaskbarProps {
  open: (id: string) => void;
  minimize?: (id: string) => void;
  close?: (id: string) => void;
  showApps: {
    [key: string]: boolean;
  };
  showAppDrawer?: boolean;
  toggleAppDrawer?: (target: boolean) => void;
  toggleShowDesktop?: () => void;
  hide?: boolean;
  customApps?: any[];
  onLogout?: () => void;
  activeAppId?: string | null;
}

export default function Taskbar({
  open,
  minimize,
  close,
  showApps,
  showAppDrawer = false,
  toggleAppDrawer,
  toggleShowDesktop,
  hide = false,
  customApps,
  onLogout,
  activeAppId
}: TaskbarProps) {
  const { taskbarSize, taskbarMag } = useStore((state) => ({
    taskbarSize: state.taskbarSize,
    taskbarMag: state.taskbarMag
  }));

  const openApp = (id: string) => {
    console.log("Taskbar openApp received for app ID:", id);
    if (id === "appdrawer") {
      console.log("Taskbar triggering appdrawer toggle:", !showAppDrawer);
      if (toggleAppDrawer) toggleAppDrawer(!showAppDrawer);
    } else {
      console.log("Taskbar opening desktop app, hiding appdrawer");
      if (toggleAppDrawer) toggleAppDrawer(false);
      
      if (activeAppId === id && minimize) {
        minimize(id);
      } else {
        open(id);
      }
    }
  };

  const mouseX = useMotionValue<number | null>(null);
  const [activePreviewId, setActivePreviewId] = useState<string | null>(null);
  const previewTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const requestPreview = useCallback((id: string) => {
    if (previewTimeout.current) clearTimeout(previewTimeout.current);
    previewTimeout.current = setTimeout(() => {
      setActivePreviewId(id);
    }, 400);
  }, []);

  const cancelPreview = useCallback(() => {
    if (previewTimeout.current) {
      clearTimeout(previewTimeout.current);
      previewTimeout.current = null;
    }
    setActivePreviewId(null);
  }, []);

  const activeApps = customApps || defaultApps;
  const launcherApp = activeApps.find((app) => app.id === "appdrawer");
  
  const openedAppsRef = useRef<any[]>([]);
  
  const visibleApps = customApps 
    ? customApps.filter(app => app.id !== "appdrawer")
    : activeApps.filter(
        (app) => app.id !== "appdrawer" && app.id !== "settings" && showApps[app.id]
      );

  // 1. Remove apps that are no longer visible
  openedAppsRef.current = openedAppsRef.current.filter(app => 
    visibleApps.some(v => v.id === app.id)
  );
  
  // 2. Add newly opened apps at the end
  const newApps = visibleApps.filter(v => 
    !openedAppsRef.current.some(app => app.id === v.id)
  );
  openedAppsRef.current = [...openedAppsRef.current, ...newApps];

  const otherApps = openedAppsRef.current;

  return (
    <div
      className={`dock fixed bottom-0 left-0 right-0 w-full h-[52px] flex items-center justify-center transition-all duration-300 ${
        hide ? "translate-y-full opacity-0 pointer-events-none z-0" : "opacity-100 pointer-events-auto z-[9999]"
      }`}
    >
      {/* Left Edge Profile */}
      <div className="absolute left-0 pl-4 pr-3 h-full flex items-center pointer-events-auto z-50 cursor-default" title="Profile">
        <img src="/img/ui/jaiprofile.webp" alt="Profile" className="w-[30px] h-[30px] rounded-full shadow-sm object-cover opacity-90" />
      </div>

      <div className="flex items-center gap-1.5 px-4 h-full w-full justify-center pointer-events-auto">
        {/* Android/ChromeOS App Drawer Launcher Icon */}
        {launcherApp && (
          <>
            <button
              id="dock-appdrawer"
              onClick={() => toggleAppDrawer && toggleAppDrawer(!showAppDrawer)}
              className="w-10 h-10 rounded-md flex items-center justify-center transition-all duration-200 hover:bg-black/5 dark:hover:bg-white/10 group relative cursor-pointer border-none outline-none pointer-events-auto z-10 bg-transparent"
              title="App Launcher"
            >
              <svg viewBox="0 -960 960 960" className="w-[22px] h-[22px] fill-current text-white/80 transition-transform duration-200 group-active:scale-[0.88]">
                <path d="M864-40 741-162q-18 11-38.5 16.5T660-140q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 23-6 43.5T797-218L920-96l-56 56ZM220-140q-66 0-113-47T60-300q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47Zm0-80q33 0 56.5-23.5T300-300q0-33-23.5-56.5T220-380q-33 0-56.5 23.5T140-300q0 33 23.5 56.5T220-220Zm440 0q33 0 56.5-23.5T740-300q0-33-23.5-56.5T660-380q-33 0-56.5 23.5T580-300q0 33 23.5 56.5T660-220ZM220-580q-66 0-113-47T60-740q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47Zm440 0q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47Zm-440-80q33 0 56.5-23.5T300-740q0-33-23.5-56.5T220-820q-33 0-56.5 23.5T140-740q0 33 23.5 56.5T220-660Zm440 0q33 0 56.5-23.5T740-740q0-33-23.5-56.5T660-820q-33 0-56.5 23.5T580-740q0 33 23.5 56.5T660-660ZM220-300Zm0-440Zm440 0Z"/>
                <circle cx="660" cy="-740" r="160" />
                <circle cx="220" cy="-740" r="160" />
                <circle cx="220" cy="-300" r="160" />
              </svg>

            </button>

            {/* Vertical Divider - only show if there are open apps */}
            <AnimatePresence>
              {otherApps.length > 0 && (
                <motion.div
                  initial={{ width: 0, opacity: 0, margin: 0 }}
                  animate={{ width: 2, opacity: 1, margin: 6 }}
                  exit={{ width: 0, opacity: 0, margin: 0 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="h-[18px] bg-white/30 rounded-full" 
                />
              )}
            </AnimatePresence>
          </>
        )}

        {/* Other Apps */}
        <ul
          className="flex items-center m-0 p-0 list-none h-full pointer-events-auto"
          onMouseMove={(e) => mouseX.set(e.nativeEvent.x)}
          onMouseLeave={() => mouseX.set(null)}
        >
          <AnimatePresence>
            {otherApps.map((app) => (
              <TaskbarItem
                key={`dock-${app.id}`}
                id={app.id}
                title={app.title || app.name}
                img={app.img}
                iconComponent={app.iconComponent}
                mouseX={mouseX}
                desktop={app.desktop !== undefined ? app.desktop : true}
                openApp={openApp}
                isOpen={showApps[app.id]}
                isActive={app.id === activeAppId}
                link={app.link}
                taskbarSize={taskbarSize}
                taskbarMag={taskbarMag}
                closeApp={close}
                activePreviewId={activePreviewId}
                requestPreview={requestPreview}
                cancelPreview={cancelPreview}
              />
            ))}
          </AnimatePresence>
        </ul>

        {/* Logout Button (For Admin Panel integration) */}
        {onLogout && (
          <>
            {/* Vertical Divider */}
            <div className="w-[1px] h-6 bg-slate-400/30 dark:bg-white/15 mx-1" />

            <button
              onClick={onLogout}
              className="w-10 h-10 rounded-full bg-red-500/10 hover:bg-red-500/20 text-red-500 flex items-center justify-center shadow-sm transition-all duration-200 hover:scale-105 active:scale-95 group relative cursor-pointer border-none outline-none pointer-events-auto z-10"
              title="Logout"
            >
              <i className="ri-logout-box-r-line text-lg"></i>
              <span className="opacity-0 group-hover:opacity-100 absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900/90 text-white text-xs px-2.5 py-1 rounded shadow-md pointer-events-none transition-all duration-200 whitespace-nowrap">
                Logout
              </span>
            </button>
          </>
        )}
      </div>
      
      {/* Show Desktop Button (Windows Style) */}
      <div 
        className="absolute right-0 top-0 bottom-0 w-[6px] border-l border-white/10 hover:bg-white/10 cursor-pointer pointer-events-auto z-50 transition-colors duration-200"
        onClick={() => toggleShowDesktop && toggleShowDesktop()}
        title="Show Desktop"
      />
      <TaskbarClock />
    </div>
  );
}
