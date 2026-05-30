import React, { useState, useEffect, useRef } from "react";
import { useStore } from "~/shared/stores";

const TextFileViewer = () => {
  const textFileViewerData = useStore((state) => state.textFileViewerData);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkMobile = () => {
      setIsZoomed(window.innerWidth <= 768);
    };
    checkMobile(); // Check on mount
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      // Only process the zoom if the mouse is actually inside this window's container
      if (!containerRef.current || !containerRef.current.contains(e.target as Node)) return;
      
      if (e.ctrlKey) {
        e.preventDefault();
        setZoomLevel(prev => {
          const delta = e.deltaY * -0.01;
          return Math.min(Math.max(0.5, prev + delta), 4);
        });
      }
    };

    // Attach to document to guarantee it catches the event regardless of React rendering quirks
    document.addEventListener('wheel', handleWheel, { passive: false });
    return () => document.removeEventListener('wheel', handleWheel);
  }, []);

  return (
    <div 
      ref={containerRef}
      className="w-full h-full bg-white dark:bg-[#1e1e1e] overflow-y-auto custom-scrollbar p-5"
    >
      <div className="w-full max-w-3xl flex flex-col gap-4 pb-4">
        {textFileViewerData && (
          <div 
            className={`richtext-content text-gray-800 dark:text-gray-300 ${isZoomed ? 'text-[16px] leading-[1.7]' : 'text-[13.5px] leading-[1.6]'}`}
            style={zoomLevel !== 1 ? { fontSize: `${(isZoomed ? 16 : 13.5) * zoomLevel}px` } : undefined}
            dangerouslySetInnerHTML={{ __html: textFileViewerData.content || "" }} 
          />
        )}
      </div>
    </div>
  );
};

export default TextFileViewer;
