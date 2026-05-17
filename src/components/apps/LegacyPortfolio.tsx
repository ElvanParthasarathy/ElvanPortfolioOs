import React, { useEffect, useRef, useState } from "react";

export default function LegacyPortfolio() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [isMobile, setIsMobile] = useState(false);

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
    return () => resizeObserver.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full overflow-hidden bg-white relative">
      <iframe
        title="Legacy Portfolio"
        src="/legacy/index.html"
        style={{
          width: isMobile || scale === 1 ? "100%" : `${100 / scale}%`,
          height: isMobile || scale === 1 ? "100%" : `${100 / scale}%`,
          transform: isMobile || scale === 1 ? "none" : `scale(${scale})`,
          transformOrigin: "top left",
          border: "none",
          position: "absolute",
          top: 0,
          left: 0
        }}
      />
    </div>
  );
}
