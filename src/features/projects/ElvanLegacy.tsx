import React, { useState, useRef } from "react";

export default function ElvanLegacy() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data?.type === "OPEN_CHROME" && e.data.url) {
        window.dispatchEvent(new CustomEvent("OPEN_IN_CHROME", { detail: { url: e.data.url } }));
      }
      if (e.data?.type === "OPEN_APP" && e.data.appId) {
        window.dispatchEvent(new CustomEvent("OPEN_APP", { detail: { id: e.data.appId } }));
      }
      if (e.data?.type === "GO_BACK") {
        window.dispatchEvent(new CustomEvent("MOBILE_FILE_MANAGER_GO_BACK"));
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return (
    <div className="w-full h-full overflow-hidden bg-[#F5F5F7] dark:bg-[#121212] relative">
      <style>{`
        @keyframes elvan-spin {
          to { transform: rotate(360deg); }
        }
        .elvan-spinner {
          width: 28px;
          height: 28px;
          border: 3px solid rgba(0, 122, 255, 0.15);
          border-top-color: #007AFF;
          border-radius: 50%;
          animation: elvan-spin 1s linear infinite;
        }
      `}</style>
      
      {/* Premium Glassmorphic Splash Screen */}
      <div 
        className={`absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#F5F5F7] dark:bg-[#121212] transition-opacity duration-150 ease-in-out ${
          loading ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex flex-col items-center animate-pulse duration-1000">
          <img 
            src="img/icons/navil.png" 
            alt="Navil Legacy" 
            className="w-20 h-20 rounded-full shadow-lg shadow-black/10 dark:shadow-black/30 object-contain mb-6 border border-white/10"
          />
          <div className="elvan-spinner" />
          <span className="mt-4 text-xs font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
            Loading Navil Legacy
          </span>
        </div>
      </div>

      <iframe
        src="/elvan-legacy/index.html"
        title="Elvan Legacy"
        onLoad={() => setLoading(false)}
        style={{
          width: "100%",
          height: "100%",
          border: "none",
          position: "absolute",
          top: 0,
          left: 0,
          opacity: loading ? 0 : 1,
          transition: "opacity 0.6s ease-in-out"
        }}
      />
    </div>
  );
}
