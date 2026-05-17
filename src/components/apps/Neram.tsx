import React, { useState, useEffect, useRef } from "react";

export default function Neram() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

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

  return (
    <div ref={containerRef} className="w-full h-full overflow-hidden bg-[#F5F5F7] dark:bg-[#121212] relative">
      <iframe
        src="/neram/index.html"
        title="Neram Legacy V2"
        style={{
          width: scale === 1 ? "100%" : `${100 / scale}%`,
          height: scale === 1 ? "100%" : `${100 / scale}%`,
          transform: scale === 1 ? "none" : `scale(${scale})`,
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
