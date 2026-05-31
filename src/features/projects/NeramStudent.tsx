import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useIsMobileOS } from '~/shared/contexts/MobileOSContext';

export default function NeramStudent() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const isMobileOS = useIsMobileOS();
  const [loading, setLoading] = useState(!isMobileOS);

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
    <div className="w-full h-full overflow-hidden bg-[#F5F5F7] dark:bg-[#121212] relative">
      <AnimatePresence>
        {loading && (
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-[#F5F5F7] dark:bg-[#121212]"
          >
            <motion.img
              src="/img/icons/neram-student.png"
              alt=""
              className="w-20 h-20 object-contain drop-shadow-md"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4, ease: [0.2, 0, 0, 1] }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <iframe
        ref={iframeRef}
        src="/neram-v3/index.html"
        title="Neram Student V3"
        onLoad={handleIframeLoad}
        style={{
          width: "100%",
          height: "100%",
          border: "none",
          position: "absolute",
          top: 0,
          left: 0,
          contain: "strict",
          opacity: loading ? 0 : 1,
          transition: "opacity 0.6s ease-in-out"
        }}
      />
    </div>
  );
}
