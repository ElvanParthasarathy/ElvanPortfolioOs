import { useMotionValue } from "framer-motion";
import { apps as defaultApps } from "~/configs";
import DockItem from "./DockItem";

interface DockProps {
  open: (id: string) => void;
  showApps: {
    [key: string]: boolean;
  };
  showLaunchpad?: boolean;
  toggleLaunchpad?: (target: boolean) => void;
  hide?: boolean;
  customApps?: any[];
  onLogout?: () => void;
}

export default function Dock({
  open,
  showApps,
  showLaunchpad = false,
  toggleLaunchpad,
  hide = false,
  customApps,
  onLogout
}: DockProps) {
  const { dockSize, dockMag } = useStore((state) => ({
    dockSize: state.dockSize,
    dockMag: state.dockMag
  }));

  const openApp = (id: string) => {
    console.log("Dock openApp received for app ID:", id);
    if (id === "launchpad") {
      console.log("Dock triggering launchpad toggle:", !showLaunchpad);
      if (toggleLaunchpad) toggleLaunchpad(!showLaunchpad);
    } else {
      console.log("Dock opening desktop app, hiding launchpad");
      if (toggleLaunchpad) toggleLaunchpad(false);
      open(id);
    }
  };

  const mouseX = useMotionValue<number | null>(null);

  // Use customApps if provided (e.g. inside Admin Dashboard), otherwise fallback to configs apps
  const activeApps = customApps || defaultApps;
  const launcherApp = activeApps.find((app) => app.id === "launchpad");
  const otherApps = activeApps.filter((app) => app.id !== "launchpad" && app.id !== "music" && app.id !== "siri");

  return (
    <div
      className={`dock fixed bottom-0 left-0 right-0 w-full h-[56px] flex items-center justify-center transition-all duration-300 ${
        hide ? "translate-y-full opacity-0 pointer-events-none z-0" : "translate-y-0 opacity-100 pointer-events-auto z-[9999]"
      } bg-slate-200/50 dark:bg-[#12131a]/70 border-t border-slate-300/30 dark:border-white/5 backdrop-blur-2xl shadow-[0_-4px_30px_rgba(0,0,0,0.06)] dark:shadow-[0_-4px_30px_rgba(0,0,0,0.25)]`}
    >
      <div className="flex items-center gap-3 px-4 h-full w-full justify-center pointer-events-auto">
        {/* Android/ChromeOS App Drawer Launcher Icon */}
        {launcherApp && (
          <>
            <button
              id="dock-launchpad"
              onClick={() => toggleLaunchpad && toggleLaunchpad(!showLaunchpad)}
              className="w-10 h-10 rounded-full bg-white/90 dark:bg-white/10 hover:bg-white dark:hover:bg-white/15 flex items-center justify-center shadow-sm transition-all duration-200 hover:scale-105 active:scale-95 group relative cursor-pointer border-none outline-none pointer-events-auto z-10"
              title="App Launcher"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current text-slate-800 dark:text-slate-100">
                <circle cx="6" cy="6" r="2" />
                <circle cx="12" cy="6" r="2" />
                <circle cx="18" cy="6" r="2" />
                <circle cx="6" cy="12" r="2" />
                <circle cx="12" cy="12" r="2" />
                <circle cx="18" cy="12" r="2" />
                <circle cx="6" cy="18" r="2" />
                <circle cx="12" cy="18" r="2" />
                <circle cx="18" cy="18" r="2" />
              </svg>
              <span className="opacity-0 group-hover:opacity-100 absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900/90 text-white text-xs px-2.5 py-1 rounded shadow-md pointer-events-none transition-all duration-200 whitespace-nowrap">
                App Launcher
              </span>
            </button>

            {/* Vertical Divider */}
            <div className="w-[1px] h-6 bg-slate-400/30 dark:bg-white/15 mx-1" />
          </>
        )}

        {/* Other Apps */}
        <ul
          className="flex items-center gap-3 m-0 p-0 list-none h-full pointer-events-auto"
          onMouseMove={(e) => mouseX.set(e.nativeEvent.x)}
          onMouseLeave={() => mouseX.set(null)}
        >
          {otherApps.map((app) => (
            <DockItem
              key={`dock-${app.id}`}
              id={app.id}
              title={app.title || app.name}
              img={app.img}
              mouseX={mouseX}
              desktop={app.desktop !== undefined ? app.desktop : true}
              openApp={openApp}
              isOpen={app.desktop !== undefined ? app.desktop && showApps[app.id] : showApps[app.id]}
              link={app.link}
              dockSize={dockSize}
              dockMag={dockMag}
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
