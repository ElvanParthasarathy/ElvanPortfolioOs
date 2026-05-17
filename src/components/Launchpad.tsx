import { wallpapers, apps } from "~/configs";

interface LaunchpadProps {
  show: boolean;
  toggleLaunchpad: (target: boolean) => void;
  openApp?: (id: string) => void;
}

const placeholderText = "Search apps...";

export default function Launchpad({ show, toggleLaunchpad, openApp }: LaunchpadProps) {
  const dark = useStore((state) => state.dark);

  const [searchText, setSearchText] = useState("");

  const search = () => {
    const list = apps.filter((app) => app.id !== "launchpad");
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
    toggleLaunchpad(false);
  };

  return (
    <div
      id="launchpad"
      className={`fixed inset-0 z-40 flex items-center justify-center bg-slate-950/20 dark:bg-black/45 backdrop-blur-[2px] transition-all duration-300 ${
        show ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
      }`}
      onClick={() => toggleLaunchpad(false)}
    >
      <div
        className={`w-[540px] max-w-[92%] h-[560px] bg-slate-100/90 dark:bg-[#1a1c24]/90 backdrop-blur-3xl rounded-[32px] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.25)] flex flex-col border border-white/30 dark:border-white/10 transition-all duration-350 ease-out transform ${
          show ? "scale-100 translate-y-0" : "scale-95 translate-y-8"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modern Google Search Bar style */}
        <div
          className="w-full flex items-center bg-white dark:bg-slate-800/80 rounded-full py-2.5 px-4 shadow-[0_2px_12px_rgba(0,0,0,0.06)] border border-slate-200/30 dark:border-slate-700/50"
        >
          {/* Colorful Google "G" SVG */}
          <svg viewBox="0 0 24 24" className="w-5 h-5 mr-3 select-none flex-shrink-0">
            <path fill="#EA4335" d="M12.2 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.5 1.8 15 1 12.2 1 7.6 1 3.7 3.6 1.8 7.5l3.8 3C6.5 7.6 9 5 12.2 5z" />
            <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12.2v4.5h6.3c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z" />
            <path fill="#FBBC05" d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.8 7.2C1 8.8.5 10.6.5 12.5s.5 3.7 1.3 5.3l3.8-3z" />
            <path fill="#34A853" d="M12.2 19c-3.2 0-5.7-2.6-6.6-5.5l-3.8 3c1.9 3.9 5.8 6.5 10.4 6.5 2.8 0 5.4-1 7.3-2.7l-3.7-2.9c-1 .6-2.2 1.6-3.6 1.6z" />
          </svg>
          <input
            className="flex-1 min-w-0 bg-transparent border-none outline-none px-1 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 font-medium"
            placeholder={placeholderText}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          {/* Voice Search (Mic Icon) */}
          <i className="ri-mic-line text-lg text-slate-500 dark:text-slate-400 ml-2 select-none flex-shrink-0 cursor-pointer hover:text-slate-700 dark:hover:text-slate-200 transition-colors" />
        </div>

        {/* All apps label */}
        <div className="w-full text-center mt-5 mb-2 select-none">
          <span className="text-[11px] font-bold text-indigo-650/70 dark:text-indigo-400/75 tracking-widest uppercase">
            All Apps
          </span>
        </div>

        {/* App Drawer Grid */}
        <div className="flex-1 overflow-y-auto w-full mt-2 pr-1 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-750">
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-y-6 gap-x-2 py-4 justify-items-center">
            {search().map((app) => (
              <div
                key={`launchpad-${app.id}`}
                onClick={() => handleAppClick(app)}
                className="flex flex-col items-center group cursor-pointer w-20"
              >
                {/* Circular App Drawer Icon */}
                <div className="w-14 h-14 rounded-full bg-white dark:bg-slate-800 shadow-[0_3px_10px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.15)] border border-slate-200/10 dark:border-slate-700/30 p-2.5 flex items-center justify-center transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-106 active:scale-95">
                  <img
                    src={app.img}
                    alt={app.title}
                    draggable={false}
                    className="w-full h-full object-contain rounded-full"
                  />
                </div>
                <span className="text-[11.5px] font-semibold text-slate-700 dark:text-slate-200 mt-2.5 text-center leading-tight select-none line-clamp-1 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                  {app.title}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

