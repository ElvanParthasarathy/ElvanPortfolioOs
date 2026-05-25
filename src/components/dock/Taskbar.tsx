import { useMotionValue } from "framer-motion";
import { apps as defaultApps } from "~/configs";
import TaskbarItem from "./TaskbarItem";

interface TaskbarProps {
  open: (id: string) => void;
  minimize?: (id: string) => void;
  showApps: {
    [key: string]: boolean;
  };
  showAppDrawer?: boolean;
  toggleAppDrawer?: (target: boolean) => void;
  hide?: boolean;
  customApps?: any[];
  onLogout?: () => void;
  activeAppId?: string | null;
}

export default function Taskbar({
  open,
  minimize,
  showApps,
  showAppDrawer = false,
  toggleAppDrawer,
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

  // Use customApps if provided (e.g. inside Admin Dashboard), otherwise fallback to configs apps
  const activeApps = customApps || defaultApps;
  const launcherApp = activeApps.find((app) => app.id === "appdrawer");
  const otherApps = activeApps.filter((app) => app.id !== "appdrawer" && app.id !== "music" && app.id !== "siri");

  return (
    <div
      className={`dock fixed bottom-0 left-0 right-0 w-full h-[52px] flex items-center justify-center transition-all duration-300 animate-in slide-in-from-bottom-full duration-1000 ease-out ${
        hide ? "translate-y-full opacity-0 pointer-events-none z-0" : "translate-y-0 opacity-100 pointer-events-auto z-[9999]"
      } bg-slate-200/50 dark:bg-[#12131a]/70 border-t border-slate-300/30 dark:border-white/5 backdrop-blur-2xl shadow-[0_-4px_30px_rgba(0,0,0,0.06)] dark:shadow-[0_-4px_30px_rgba(0,0,0,0.25)]`}
    >
      <div className="flex items-center gap-3 px-4 h-full w-full justify-center pointer-events-auto">
        {/* Android/ChromeOS App Drawer Launcher Icon */}
        {launcherApp && (
          <>
            <button
              id="dock-appdrawer"
              onClick={() => toggleAppDrawer && toggleAppDrawer(!showAppDrawer)}
              className="w-10 h-10 rounded-md flex items-center justify-center transition-all duration-200 hover:bg-black/5 dark:hover:bg-white/10 group relative cursor-pointer border-none outline-none pointer-events-auto z-10 bg-transparent"
              title="App Launcher"
            >
              <svg viewBox="0 -960 960 960" className="w-[22px] h-[22px] fill-current text-slate-800/75 dark:text-white/60 transition-transform duration-200 group-active:scale-[0.88]">
                <path d="M864-40 741-162q-18 11-38.5 16.5T660-140q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 23-6 43.5T797-218L920-96l-56 56ZM220-140q-66 0-113-47T60-300q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47Zm0-80q33 0 56.5-23.5T300-300q0-33-23.5-56.5T220-380q-33 0-56.5 23.5T140-300q0 33 23.5 56.5T220-220Zm440 0q33 0 56.5-23.5T740-300q0-33-23.5-56.5T660-380q-33 0-56.5 23.5T580-300q0 33 23.5 56.5T660-220ZM220-580q-66 0-113-47T60-740q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47Zm440 0q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47Zm-440-80q33 0 56.5-23.5T300-740q0-33-23.5-56.5T220-820q-33 0-56.5 23.5T140-740q0 33 23.5 56.5T220-660Zm440 0q33 0 56.5-23.5T740-740q0-33-23.5-56.5T660-820q-33 0-56.5 23.5T580-740q0 33 23.5 56.5T660-660ZM220-300Zm0-440Zm440 0Z"/>
                <circle cx="660" cy="-740" r="160" />
                <circle cx="220" cy="-740" r="160" />
                <circle cx="220" cy="-300" r="160" />
              </svg>

            </button>

            {/* Vertical Divider */}
            <div className="w-[2px] h-[18px] bg-slate-900/80 dark:bg-white/70 mx-3 rounded-full" />
          </>
        )}

        {/* Other Apps */}
        <ul
          className="flex items-center gap-3 m-0 p-0 list-none h-full pointer-events-auto"
          onMouseMove={(e) => mouseX.set(e.nativeEvent.x)}
          onMouseLeave={() => mouseX.set(null)}
        >
          {otherApps.map((app) => (
            <TaskbarItem
              key={`dock-${app.id}`}
              id={app.id}
              title={app.title || app.name}
              img={app.img}
              mouseX={mouseX}
              desktop={app.desktop !== undefined ? app.desktop : true}
              openApp={openApp}
              isOpen={app.desktop !== undefined ? app.desktop && showApps[app.id] : showApps[app.id]}
              isActive={app.id === activeAppId}
              link={app.link}
              taskbarSize={taskbarSize}
              taskbarMag={taskbarMag}
            />
          ))}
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
    </div>
  );
}
