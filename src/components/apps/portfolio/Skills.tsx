import { MdOutlineErrorOutline } from "react-icons/md";
import React, { useState, useEffect, useRef } from "react";
import { getPortfolioSection } from "~/services/firestoreService";

export default function SkillsApp() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isZoomed, setIsZoomed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getPortfolioSection('skills').then(res => {
      if (res && res.categories) {
        setData(res);
      }
      setLoading(false);
    }).catch(err => {
      console.error("Failed to fetch skills data:", err);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setIsZoomed(entry.contentRect.width > 700);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [loading, data]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-white dark:bg-[#1e1e1e] text-gray-800 dark:text-gray-200">
        <p className="text-sm font-medium text-gray-500 animate-pulse">Loading skills...</p>
      </div>
    );
  }

  if (!data || !data.categories) {
    return (
      <div className="flex items-center justify-center h-full bg-white dark:bg-[#1e1e1e] text-gray-800 dark:text-gray-200">
        <div className="text-center p-6">
          <MdOutlineErrorOutline className="text-5xl text-gray-400 mb-4 inline-block" />
          <h2 className="text-xl font-medium mb-2">No Skills Data</h2>
          <p className="text-sm text-gray-500 max-w-sm mx-auto">
            Skills database is empty or not configured.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="w-full h-full bg-white dark:bg-[#1e1e1e] overflow-y-auto custom-scrollbar p-5"
    >
      <div className={`${isZoomed ? 'max-w-2xl' : 'max-w-xl'} mx-auto flex flex-col ${isZoomed ? 'gap-6 pb-6' : 'gap-4 pb-4'} transition-all duration-300`}>
        <div className="space-y-6">
          {data.categories.map((category: any, i: number) => (
            <div key={i} className="mb-6 last:mb-0">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-2">
                {category.title}
              </h3>
              <div className="text-[13.5px] leading-[1.6] text-gray-600 dark:text-gray-300">
                {category.tags && Array.isArray(category.tags) ? category.tags.join(', ') : category.tags}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

