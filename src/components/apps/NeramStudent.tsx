import React, { useState, useEffect, useRef } from "react";

export default function NeramStudent() {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [scale, setScale] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width } = entry.contentRect;
        
        // Define mobile layout size thresholds
        if (width < 600) {
          // Calculate scale to render as if on a 480px viewport
          // Capping scale between 0.65 and 0.95
          const calculatedScale = Math.min(0.95, Math.max(0.65, width / 480));
          setScale(calculatedScale);
        } else {
          setScale(1);
        }
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Watch iframe's <html> for dark class changes and notify parent AppWindow
  const handleIframeLoad = () => {
    setLoading(false);
    try {
      const iframe = iframeRef.current;
      if (!iframe?.contentDocument) return;
      const iframeRoot = iframe.contentDocument.documentElement;
      
      // Send initial state
      const isDark = iframeRoot.classList.contains('dark');
      window.postMessage({ type: 'IFRAME_THEME_CHANGE', appId: 'neram-student', isDark }, '*');

      // Watch for changes
      const observer = new MutationObserver(() => {
        const nowDark = iframeRoot.classList.contains('dark');
        window.postMessage({ type: 'IFRAME_THEME_CHANGE', appId: 'neram-student', isDark: nowDark }, '*');
      });
      observer.observe(iframeRoot, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {
      // Cross-origin: can't observe
    }
  };

  return (
    <div ref={containerRef} className="w-full h-full overflow-hidden bg-[#F5F5F7] dark:bg-[#121212] relative">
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
            src="img/icons/neram-student.png" 
            alt="Neram Student" 
            className="w-20 h-20 rounded-full shadow-lg shadow-black/10 dark:shadow-black/30 object-contain mb-6 border border-white/10"
          />
          <div className="neram-spinner" />
          <span className="mt-4 text-xs font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
            Loading Neram Student
          </span>
        </div>
      </div>

      <iframe
        ref={iframeRef}
        src="/neram-v3/index.html"
        title="Neram Student V3"
        onLoad={handleIframeLoad}
        style={{
          width: scale === 1 ? "100%" : `${100 / scale}%`,
          height: scale === 1 ? "100%" : `${100 / scale}%`,
          transform: scale === 1 ? "none" : `scale(${scale})`,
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

