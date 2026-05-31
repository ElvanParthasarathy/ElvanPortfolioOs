import { useState } from "react";
import { useStore } from "~/shared/stores";
import { wallpapers, apps } from "~/shared/configs";

interface AppDrawerProps {
  show: boolean;
  toggleAppDrawer: (target: boolean) => void;
  openApp?: (id: string) => void;
  apps?: any[];
  setLogin?: (value: boolean) => void;
}

const placeholderText = "செயலியைத் தேடுக";

export default function AppDrawer({ show, toggleAppDrawer, openApp, apps: customApps, setLogin }: AppDrawerProps) {
  const dark = useStore((state) => state.dark);
  const activeApps = customApps || apps;

  const [searchText, setSearchText] = useState("");

  const search = () => {
    let list = activeApps.filter((app) => app.id !== "appdrawer" && !app.hideInDrawer);
    
    // Sort alphabetically by title, but keep 'contact-me' at the end
    list.sort((a, b) => {
      if (a.id === "contact-me") return 1;
      if (b.id === "contact-me") return -1;
      return a.title.localeCompare(b.title);
    });

    if (searchText === "") return list;
    const text = searchText.toLowerCase();
    return list.filter((item) => {
      return (
        item.title.toLowerCase().includes(text) || item.id.toLowerCase().includes(text)
      );
    });
  };

  const handleAppClick = (app: any) => {
    if (app.link) {
      window.open(app.link, "_blank", "noreferrer");
    } else if (openApp) {
      openApp(app.id);
    }
    toggleAppDrawer(false);
  };

  const getAppClasses = (app: any) => {
    const imgClass = "w-full h-full object-contain filter drop-shadow-sm transition-all duration-300 ease-out hover:drop-shadow-md";
    const containerClass = "w-10 h-10 flex items-center justify-center transition-all duration-300 ease-out";

    return { imgClass, containerClass };
  };

  return (
    <div
      id="appdrawer"
      className={`fixed inset-0 z-[100] flex items-center justify-center select-none ${
        show ? "pointer-events-auto" : "pointer-events-none"
      }`}
      onClick={() => toggleAppDrawer(false)}
    >
      <div
        className={`fixed bottom-[52px] left-0 right-0 mx-auto w-[560px] max-w-[92%] h-[620px] max-h-[calc(100vh-52px)] bg-[#2d2d32]/70 dark:bg-[#1a1c24]/70 rounded-t-[28px] rounded-b-none pt-3 pb-0 shadow-[0_-5px_50px_rgba(0,0,0,0.4)] flex flex-col border border-transparent dark:border-white/10 transition-all duration-300 ease-out origin-bottom ${
          show ? "" : "translate-y-[calc(100%+52px)]"
        }`}
        style={{
          backdropFilter: dark ? "blur(64px)" : "blur(64px) saturate(200%)",
          WebkitBackdropFilter: dark ? "blur(64px)" : "blur(64px) saturate(200%)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ChromeOS Drag Indicator Pill */}
        <div className="w-10 h-1 bg-slate-400/30 dark:bg-white/15 rounded-full mx-auto mb-3 flex-shrink-0 cursor-grab active:cursor-grabbing" />
        {/* Modern Google Search Bar style */}
        <div className="w-full px-12 mt-4">
          <div
            className="w-full flex items-center bg-black/20 dark:bg-black/30 rounded-full py-1.5 px-4 transition-colors hover:bg-black/30 dark:hover:bg-black/40"
          >
          {/* Magnifying Glass Icon */}
          <i className="ri-search-line text-[17px] text-white/70 dark:text-slate-400 mr-2.5 select-none flex-shrink-0" />
          <input
            className="flex-1 min-w-0 bg-transparent border-none outline-none px-1 text-[13px] text-white dark:text-slate-100 placeholder-white/60 dark:placeholder-slate-500 font-medium"
            style={{ fontFamily: '"Mukta Malar", sans-serif' }}
            placeholder={placeholderText}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          </div>
        </div>

        {/* All apps label */}
        <div className="w-full text-center mt-5 mb-2 select-none px-6">
          <span className="text-[12px] font-medium text-white/80 dark:text-slate-400 tracking-wide">
            All apps
          </span>
        </div>

        {/* App Drawer Grid */}
        <div className="flex-1 overflow-y-auto w-full mt-2 px-6 app-drawer-scrollbar">
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-y-2 gap-x-2 py-2 justify-items-center">
            {search().map((app) => {
              const { imgClass, containerClass } = getAppClasses(app);

              return (
                <div
                  key={`appdrawer-${app.id}`}
                  onClick={() => handleAppClick(app)}
                  className="flex flex-col items-center justify-start group cursor-pointer w-[84px] h-[92px] pt-2 px-1 rounded-xl hover:bg-white/10 active:scale-90 active:bg-white/20 transition-all duration-200"
                >
                  {/* Clean Free-Floating App Icon */}
                  <div className={containerClass}>
                  {app.iconComponent ? (
                    <div className="w-10 h-10 flex items-center justify-center text-slate-700 dark:text-slate-200">
                      {app.iconComponent}
                    </div>
                  ) : (
                    <img
                      src={app.img}
                      alt={app.title}
                      draggable={false}
                      className={imgClass}
                    />
                  )}
                  </div>
                  <span className="text-[10px] font-medium text-white/90 dark:text-slate-200 mt-2 text-center leading-[1.15] select-none pointer-events-none line-clamp-2 group-hover:text-white transition-colors h-7 w-full overflow-hidden">
                    {app.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="w-full h-[64px] border-t border-white/10 bg-black/10 dark:bg-black/20 flex items-center justify-between px-8 shrink-0 mt-auto">
          <div className="flex items-center gap-3">
            <img src="/img/ui/jaiprofile.webp" alt="Profile" className="w-8 h-8 rounded-full shadow-md object-cover" />
            <span className="text-[13px] font-medium text-white/90 dark:text-slate-200 leading-none mb-[1px]">Elvan Parthasarathy</span>
          </div>
          <div className="flex items-center">
            <div 
              className="w-9 h-9 rounded-md flex items-center justify-center hover:bg-white/10 active:bg-white/20 transition-colors cursor-pointer text-white/90"
              title="Lock"
              onClick={(e) => { 
                e.stopPropagation(); 
                toggleAppDrawer(false);
                if (setLogin) setLogin(false); 
              }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18.36 6.64A9 9 0 1 1 5.64 6.64"></path>
                <line x1="12" y1="2" x2="12" y2="12"></line>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

