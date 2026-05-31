import React, { useState } from "react";
import { websites, user } from "~/shared/configs";
import { checkURL } from "~/shared/utils";
import type { SiteData } from "~/shared/types";

interface ChromeState {
  goURL: string;
  currentURL: string;
}

interface ChromeProps {
  width?: number;
}

interface NavProps {
  width: number;
  setGoURL: (url: string) => void;
}

const NavPage = ({ width, setGoURL }: NavProps) => {
  return (
    <div className="w-full h-full flex flex-col items-center bg-white dark:bg-[#323639] pt-[15vh] overflow-y-auto">
      {/* Google Logo */}
      <div className="mb-8 select-none flex flex-col items-center">
        <span className="text-7xl font-bold tracking-tight" style={{ fontFamily: "Product Sans, sans-serif" }}>
          <span className="text-[#4285F4]">G</span>
          <span className="text-[#EA4335]">o</span>
          <span className="text-[#FBBC05]">o</span>
          <span className="text-[#4285F4]">g</span>
          <span className="text-[#34A853]">l</span>
          <span className="text-[#EA4335]">e</span>
        </span>
      </div>

      {/* Search Bar */}
      <div className="w-[90%] max-w-[580px] bg-white dark:bg-[#202124] flex items-center h-[46px] rounded-full border border-gray-200 dark:border-gray-700/60 px-4 hover:shadow-[0_1px_6px_rgba(32,33,36,0.28)] dark:hover:shadow-[0_1px_6px_rgba(0,0,0,0.5)] transition-shadow">
        <span className="i-mdi:magnify text-xl text-gray-400 mr-3 flex-shrink-0" />
        <input
          type="text"
          className="flex-1 bg-transparent border-none outline-none text-[15px] text-gray-800 dark:text-gray-100"
          placeholder="Search Google or type a URL"
          onKeyPress={(e) => {
            if (e.key === "Enter") setGoURL((e.target as HTMLInputElement).value);
          }}
        />
        <span className="i-mdi:microphone text-xl text-[#4285F4] ml-3 cursor-pointer flex-shrink-0 hover:opacity-80 transition-opacity" title="Search by voice" />
      </div>

      {/* Shortcuts */}
      <div className="mt-8 w-[90%] max-w-[580px] grid grid-cols-4 sm:grid-cols-5 gap-y-6 gap-x-2">
        {websites.favorites.sites.map((site: SiteData) => (
          <div
            key={site.id}
            className="flex flex-col items-center group cursor-pointer"
            onClick={() => setGoURL(site.link)}
          >
            <div className="w-12 h-12 bg-[#f1f3f4] dark:bg-[#292a2d] rounded-full flex items-center justify-center group-hover:bg-[#e8eaed] dark:group-hover:bg-[#3c4043] transition-colors relative">
              {site.img ? (
                <img src={site.img} alt={site.title} className="w-6 h-6 object-contain" />
              ) : (
                <span className="text-gray-600 dark:text-gray-300 text-lg font-semibold">{site.title.charAt(0)}</span>
              )}
              {/* Hover highlight ring */}
              <div className="absolute inset-0 rounded-full bg-black/0 group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors" />
            </div>
            <span className="mt-3 text-[12px] font-medium text-gray-700 dark:text-gray-300 truncate w-16 text-center group-hover:bg-[#f1f3f4] dark:group-hover:bg-[#202124] rounded px-1 transition-colors">
              {site.title}
            </span>
          </div>
        ))}
        

      </div>
    </div>
  );
};

const NoInternetPage = () => {
  return (
    <div className="w-full h-full bg-white dark:bg-[#202124] flex items-center justify-center text-gray-600 dark:text-gray-400">
      <div className="max-w-md text-left px-8">
        <span className="i-mdi:wifi-off text-5xl mb-6 text-gray-500" />
        <h1 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-gray-200">No internet</h1>
        <p className="mb-2 text-sm">Try:</p>
        <ul className="list-disc pl-5 text-sm space-y-1 mb-8">
          <li>Checking the network cables, modem, and router</li>
          <li>Reconnecting to Wi-Fi</li>
        </ul>
        <p className="text-xs text-gray-500 dark:text-gray-500 uppercase tracking-wider">ERR_INTERNET_DISCONNECTED</p>
      </div>
    </div>
  );
};

const Chrome = ({ width }: ChromeProps) => {
  const wifi = useStore((state) => state.wifi);
  const [state, setState] = useState<ChromeState>({
    goURL: "",
    currentURL: ""
  });
  const [loading, setLoading] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  React.useEffect(() => {
    const handleOpenUrl = (e: CustomEvent<{ url: string }>) => {
      setGoURL(e.detail.url);
    };
    window.addEventListener("CHROME_OPEN_URL", handleOpenUrl as EventListener);
    return () => window.removeEventListener("CHROME_OPEN_URL", handleOpenUrl as EventListener);
  }, []);

  const setGoURL = (url: string) => {
    let finalUrl = url;
    
    if (url === "") {
      finalUrl = "";
    } else {
      const isValid = checkURL(url);

      if (isValid) {
        if (url.substring(0, 7) !== "http://" && url.substring(0, 8) !== "https://")
          finalUrl = `https://${url}`;
      } else if (url !== "") {
        finalUrl = `https://www.google.com/search?q=${encodeURIComponent(url)}&igu=1`;
      }
    }

    const blockedDomains = ['github.com', 'linkedin.com', 'x.com', 'twitter.com', 'facebook.com', 'instagram.com', 'reddit.com', 'apple.com', 'microsoft.com'];
    const isBlocked = blockedDomains.some(d => finalUrl.includes(d));

    if (isBlocked) {
      window.open(finalUrl, "_blank");
      return; // Do not update state so the fake browser stays on its current page
    }

    if (finalUrl === "") {
      setLoading(false);
    } else {
      setLoading(true);
      if (finalUrl === state.goURL) {
        setIframeKey(prev => prev + 1);
      }
    }

    setState({
      goURL: finalUrl,
      currentURL: finalUrl
    });
  };

  const pressURL = (e: React.KeyboardEvent) => {
    const keyCode = e.key;
    if (keyCode === "Enter") setGoURL((e.target as HTMLInputElement).value);
  };

  const buttonClass = "w-[28px] h-[28px] rounded-full flex items-center justify-center hover:bg-gray-200 dark:hover:bg-[#4a4d51] transition-colors";
  const iconClass = "text-xl text-gray-700 dark:text-gray-300";

  const renderContent = () => {
    if (!wifi) return <NoInternetPage />;

    if (state.goURL === "") {
      return <NavPage setGoURL={setGoURL} width={width as number} />;
    }

    return (
      <div className="w-full h-full relative group">
        <iframe
          key={iframeKey}
          title={"Google Chrome"}
          src={state.goURL}
          className="w-full h-full bg-white border-none"
          onLoad={() => setLoading(false)}
        />

      </div>
    );
  };

  return (
    <div className="w-full h-full flex flex-col bg-white dark:bg-[#323639] overflow-hidden rounded-lg">
      
      {/* Tab Bar */}
      <div className="window-bar h-[34px] shrink-0 bg-[#dee1e6] dark:bg-[#202124] flex items-center px-3 gap-2 select-none pr-[140px]">
        <img src="img/icons/chrome.svg" alt="Chrome" className="w-4 h-4 object-contain" />
        <span className="text-xs font-medium text-gray-800 dark:text-gray-200">Google Chrome</span>
      </div>

      {/* Toolbar */}
      <div className="h-[38px] shrink-0 flex items-center px-2 bg-white dark:bg-[#323639] border-b border-gray-300 dark:border-gray-700/50 gap-1.5">
        <button className={buttonClass} onClick={() => setGoURL("")} title="Click to go back">
          <span className={`i-mdi:arrow-left ${iconClass} ${state.goURL === "" ? "opacity-40" : ""}`} />
        </button>
        <button className={buttonClass} title="Click to go forward">
          <span className={`i-mdi:arrow-right ${iconClass} opacity-40`} />
        </button>
        <button className={buttonClass} onClick={() => { if (state.goURL) { setLoading(true); setIframeKey(prev => prev + 1); } }} title="Reload this page">
          {loading ? (
            <svg className="animate-spin h-5 w-5 text-gray-700 dark:text-gray-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          ) : (
            <span className={`i-mdi:refresh ${iconClass}`} />
          )}
        </button>
        <button className={buttonClass} onClick={() => setGoURL("")} title="Open the home page">
          <span className={`i-mdi:home-outline ${iconClass}`} />
        </button>


        {/* Omnibox */}
        <div className="flex-1 px-1 h-full py-1">
          <div className="flex items-center bg-[#e9ebee] dark:bg-[#202124] rounded-full h-full px-3 w-full border border-transparent hover:border-gray-300 dark:hover:border-gray-600 focus-within:bg-white dark:focus-within:bg-[#202124] focus-within:border-[#8ab4f8] dark:focus-within:border-[#8ab4f8] transition-colors">
            <span className="i-mdi:lock text-[14px] text-gray-600 dark:text-gray-400 mr-2" />
            <input
              type="text"
              value={state.currentURL}
              onChange={(e) => setState({ ...state, currentURL: e.target.value })}
              onKeyPress={pressURL}
              className="flex-1 bg-transparent border-none outline-none text-[13px] text-gray-900 dark:text-gray-200 placeholder-gray-500"
              placeholder="Search Google or type a URL"
            />
          </div>
        </div>

        {/* Right Icons */}
        <button className={buttonClass} title="Profile">
          <img src="/img/ui/jaiprofile.webp" className="w-6 h-6 rounded-full object-cover shadow-sm" alt="Profile" draggable={false} />
        </button>
      </div>

      {/* Browser Content */}
      <div className="flex-1 w-full relative">
        {renderContent()}
      </div>
    </div>
  );
};

export default Chrome;
