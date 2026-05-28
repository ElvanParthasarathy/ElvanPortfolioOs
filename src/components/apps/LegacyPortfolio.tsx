import React, { useEffect, useRef, useState } from "react";

export default function LegacyPortfolio() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width } = entry.contentRect;
        
        if (width < 768) {
          // 1. Mobile range: let native mobile responsive CSS take over
          setIsMobile(true);
          setScale(1);
        } else if (width >= 1200) {
          // 2. Widescreen/Fullscreen range: display at native 100% scale (no zoom-in distortion!)
          setIsMobile(false);
          setScale(1);
        } else {
          // 3. Medium window range: scale down from 1200px to fit without wrapping
          setIsMobile(false);
          setScale(width / 1200);
        }
      }
    });

    resizeObserver.observe(containerRef.current);
    
    // Listen for external link clicks from the legacy iframe
    const handleMessage = (e: MessageEvent) => {
      if (e.data?.type === "OPEN_CHROME" && e.data.url) {
        // Dispatch event for Desktop.tsx to open Chrome app and navigate
        window.dispatchEvent(new CustomEvent("OPEN_IN_CHROME", { detail: { url: e.data.url } }));
      }
      if (e.data?.type === "OPEN_APP" && e.data.appId) {
        window.dispatchEvent(new CustomEvent("OPEN_APP", { detail: { id: e.data.appId } }));
      }
    };
    window.addEventListener("message", handleMessage);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("message", handleMessage);
    };
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full overflow-hidden bg-white dark:bg-[#121212] relative">
      <style>{`
        @keyframes neram-spin {
          to { transform: rotate(360deg); }
        }
        .neram-spinner {
          width: 28px;
          height: 28px;
          border: 3px solid rgba(0, 122, 255, 0.15);
          border-top-color: #007AFF;
          border-radius: 50%;
          animation: neram-spin 1s linear infinite;
        }
      `}</style>
      
      {/* Premium Glassmorphic Splash Screen */}
      <div 
        className={`absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#F5F5F7] dark:bg-[#121212] transition-all duration-150 ease-in-out ${
          loading ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex flex-col items-center animate-pulse duration-1000">
          <img 
            src="img/icons/portfolio_legacy.svg" 
            alt="Portfolio Legacy" 
            className="w-20 h-20 rounded-full shadow-lg shadow-black/10 dark:shadow-black/30 object-contain mb-6 border border-white/10"
          />
          <div className="neram-spinner" />
          <span className="mt-4 text-xs font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
            Loading Portfolio Legacy
          </span>
        </div>
      </div>

      <iframe
        title="Legacy Portfolio"
        src="/legacy/index.html"
        onLoad={() => setLoading(false)}
        style={{
          width: isMobile || scale === 1 ? "100%" : `${100 / scale}%`,
          height: isMobile || scale === 1 ? "100%" : `${100 / scale}%`,
          transform: isMobile || scale === 1 ? "none" : `scale(${scale})`,
          transformOrigin: "top left",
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
