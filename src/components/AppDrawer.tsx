import { wallpapers, apps } from "~/configs";

interface AppDrawerProps {
  show: boolean;
  toggleAppDrawer: (target: boolean) => void;
  openApp?: (id: string) => void;
}

const placeholderText = "Search apps...";

export default function AppDrawer({ show, toggleAppDrawer, openApp }: AppDrawerProps) {
  const dark = useStore((state) => state.dark);

  const [searchText, setSearchText] = useState("");

  const search = () => {
    const list = apps.filter((app) => app.id !== "appdrawer");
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
    const isFullBleed = ["bear", "typora", "facetime", "terminal", "github"].includes(app.id);
    const isCircular = ["safari", "neram", "neram-student", "neram-admin", "neram-legacy-v1"].includes(app.id);
    const needsClipping = !isCircular;

    const imgClass = `w-full h-full object-contain transition-all duration-300 ease-out ${
      !needsClipping ? "scale-100 filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.12)] dark:drop-shadow-[0_5px_8px_rgba(0,0,0,0.35)]" : (isFullBleed ? "scale-[1.15]" : "scale-[1.3]")
    }`;

    const containerClass = `w-10 h-10 flex items-center justify-center transition-all duration-300 ease-out ${
      needsClipping ? "rounded-full overflow-hidden shadow-[0_4px_8px_rgba(0,0,0,0.15)] dark:shadow-[0_5px_10px_rgba(0,0,0,0.4)] border border-black/5 dark:border-white/10" : ""
    }`;

    return { imgClass, containerClass };
  };

  return (
    <div
      id="appdrawer"
      className={`fixed inset-0 z-40 bg-slate-950/15 dark:bg-black/25 transition-all duration-300 ${
        show ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
      }`}
      onClick={() => toggleAppDrawer(false)}
    >
      <div
        className={`fixed bottom-[52px] left-1/2 -translate-x-1/2 w-[560px] max-w-[92%] h-[620px] max-h-[calc(100vh-52px)] bg-slate-100/65 dark:bg-[#1a1c24]/70 backdrop-blur-3xl rounded-t-[28px] rounded-b-none pt-3 pb-6 shadow-[0_-10px_40px_rgba(0,0,0,0.15)] flex flex-col border border-white/25 dark:border-white/10 transition-all duration-300 ease-out transform origin-bottom ${
          show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-32 pointer-events-none"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ChromeOS Drag Indicator Pill */}
        <div className="w-10 h-1 bg-slate-400/30 dark:bg-white/15 rounded-full mx-auto mb-3 flex-shrink-0 cursor-grab active:cursor-grabbing" />
        {/* Modern Google Search Bar style */}
        <div className="w-full px-12 mt-4">
          <div
            className="w-full flex items-center bg-white/60 dark:bg-black/20 rounded-full py-1.5 px-4 transition-colors hover:bg-white/80 dark:hover:bg-black/30"
          >
          {/* Magnifying Glass Icon */}
          <i className="ri-search-line text-[17px] text-slate-500 dark:text-slate-400 mr-2.5 select-none flex-shrink-0" />
          <input
            className="flex-1 min-w-0 bg-transparent border-none outline-none px-1 text-[13px] text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 font-medium"
            placeholder={placeholderText}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          </div>
        </div>

        {/* All apps label */}
        <div className="w-full text-center mt-5 mb-2 select-none px-6">
          <span className="text-[12px] font-medium text-slate-500 dark:text-slate-400 tracking-wide">
            All apps
          </span>
        </div>

        {/* App Drawer Grid */}
        <div className="flex-1 overflow-y-auto w-full mt-2 px-6 app-drawer-scrollbar">
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-y-6 gap-x-2 py-4 justify-items-center">
            {search().map((app) => {
              const { imgClass, containerClass } = getAppClasses(app);

              return (
                <div
                  key={`appdrawer-${app.id}`}
                  onClick={() => handleAppClick(app)}
                  className="flex flex-col items-center justify-start group cursor-pointer w-[84px] h-[92px] pt-2 px-1 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 active:scale-90 active:bg-black/10 dark:active:bg-white/20 transition-all duration-200 transform-gpu"
                >
                  {/* Clean Free-Floating App Icon */}
                  <div className={containerClass}>
                    <img
                      src={app.img}
                      alt={app.title}
                      draggable={false}
                      className={imgClass}
                    />
                  </div>
                  <span className="text-[10px] font-medium text-slate-700 dark:text-slate-200 mt-2 text-center leading-[1.15] select-none line-clamp-2 group-hover:text-slate-900 dark:group-hover:text-white transition-colors h-7 w-full overflow-hidden">
                    {app.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

