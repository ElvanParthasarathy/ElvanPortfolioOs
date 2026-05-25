import React, { useState } from "react";
import { motion, type MotionValue } from "framer-motion";

interface TaskbarItemProps {
  id: string;
  title: string;
  img: string;
  mouseX: MotionValue;
  desktop: boolean;
  openApp: (id: string) => void;
  isOpen: boolean;
  isActive?: boolean;
  link?: string;
  taskbarSize: number;
  taskbarMag: number;
}

export default function TaskbarItem({
  id,
  title,
  img,
  openApp,
  isOpen,
  isActive,
  link
}: TaskbarItemProps) {
  const [clicked, setClicked] = useState(false);

  const isFullBleed = ["bear", "typora", "facetime", "terminal", "github"].includes(id);
  const isCircular = ["safari", "neram", "neram-student", "neram-admin", "neram-legacy-v1"].includes(id);
  const needsClipping = !isCircular;

  const imgClass = `w-full h-full object-contain transition-all duration-200 ${
    !needsClipping ? "scale-100 drop-shadow-md" : (isFullBleed ? "scale-[1.15]" : "scale-[1.3]")
  }`;

  const containerClass = `w-7 h-7 flex items-center justify-center outline-none transition-all duration-200 group-active:scale-[0.90] ${
    needsClipping ? "rounded-full overflow-hidden shadow-[0_2px_5px_rgba(0,0,0,0.2)] border border-black/5 dark:border-white/10" : ""
  }`;

  return (
    <li
      id={`dock-${id}`}
      onClick={() => {
        setClicked(true);
        console.log("TaskbarItem element clicked! ID:", id);
        openApp(id);
      }}
      onMouseLeave={() => setClicked(false)}
      className="relative flex flex-col items-center justify-center h-[40px] w-[44px] mx-0.5 rounded-md cursor-pointer group select-none pointer-events-auto z-10 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
    >

      {/* Render the icon directly on the taskbar with smooth hover effects, no nested background container! */}
      {link ? (
        <a
          href={link}
          target="_blank"
          rel="noreferrer"
          className={containerClass}
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <motion.img
            src={img}
            alt={title}
            draggable={false}
            className={imgClass}
          />
        </a>
      ) : (
        <div className={containerClass}>
          <motion.img
            src={img}
            alt={title}
            draggable={false}
            className={imgClass}
          />
        </div>
      )}

      {/* Active Dot Indicator */}
      <div
        className={`absolute bottom-0 rounded-full bg-slate-800 dark:bg-slate-300 transition-all duration-300 ease-out ${
          isActive ? "w-[16px] h-[3px] opacity-100 scale-100" : isOpen ? "w-[6px] h-[3px] opacity-100 scale-100" : "w-[4px] h-[3px] opacity-0 scale-0"
        }`}
      />

      {/* Tooltip / Preview Card */}
      {isOpen ? (
        <div className={`absolute bottom-[54px] left-1/2 -translate-x-1/2 p-2 bg-slate-100/90 dark:bg-[#202020]/90 backdrop-blur-2xl border border-slate-300/50 dark:border-white/10 rounded-xl shadow-2xl opacity-0 scale-95 ${!clicked ? 'group-hover:opacity-100 group-hover:scale-100' : ''} group-active:opacity-0 group-active:scale-95 transition-all duration-200 pointer-events-none z-[10000] flex flex-col items-center justify-between w-[150px] h-[110px] origin-bottom`}>
          <div className="w-full flex items-center justify-start space-x-2 px-1 mb-1.5 flex-shrink-0">
            <img src={img} className="w-4 h-4 object-contain" alt={title} />
            <span className="text-[12px] font-medium text-slate-800 dark:text-slate-200 truncate">{title}</span>
          </div>
          <div className="w-full flex-1 bg-white/80 dark:bg-[#000]/50 border border-slate-200/50 dark:border-white/5 rounded-md flex items-center justify-center overflow-hidden relative shadow-inner">
            <img src={img} className="w-10 h-10 opacity-40 object-contain drop-shadow-md" alt={title} />
          </div>
        </div>
      ) : (
        <div className={`absolute -top-[42px] left-1/2 -translate-x-1/2 px-3 py-1 bg-white/90 dark:bg-[#1c1c1e]/90 backdrop-blur-md text-slate-800 dark:text-slate-200 border border-slate-200/60 dark:border-white/10 rounded-md text-[12px] font-medium whitespace-nowrap opacity-0 scale-95 ${!clicked ? 'group-hover:opacity-100 group-hover:scale-100' : ''} group-active:opacity-0 group-active:scale-95 transition-all duration-200 pointer-events-none shadow-sm z-[10000] origin-bottom`}>
          {title}
        </div>
      )}
    </li>
  );
}



