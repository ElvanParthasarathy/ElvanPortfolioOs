import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useIsMobileOS } from '~/shared/contexts/MobileOSContext';
import { useStore } from '~/shared/stores';

export default function ElvanLegacy() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const isMobileOS = useIsMobileOS();
  const [loading, setLoading] = useState(!isMobileOS);
  const isDark = useStore(state => state.dark);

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
              src="/img/icons/navil.png"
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
          transition: "opacity 0.6s ease-in-out",
          colorScheme: isDark ? 'dark' : 'light'
        }}
      />
    </div>
  );
}
