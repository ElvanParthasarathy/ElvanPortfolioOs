import React from "react";
import { motion, type MotionValue } from "framer-motion";

interface DockItemProps {
  id: string;
  title: string;
  img: string;
  mouseX: MotionValue;
  desktop: boolean;
  openApp: (id: string) => void;
  isOpen: boolean;
  link?: string;
  dockSize: number;
  dockMag: number;
}

export default function DockItem({
  id,
  title,
  img,
  openApp,
  isOpen,
  link
}: DockItemProps) {
  const isFullBleed = ["bear", "typora", "facetime", "terminal", "github"].includes(id);
  const imgClass = `w-full h-full object-contain transition-all duration-200 ${
    isFullBleed ? "scale-[0.84]" : "scale-100"
  }`;

  return (
    <li
      id={`dock-${id}`}
      onClick={() => {
        console.log("DockItem element clicked! ID:", id);
        openApp(id);
      }}
      className="relative flex flex-col items-center justify-center h-full w-[44px] cursor-pointer group select-none pointer-events-auto z-10"
    >
      {/* Premium glassmorphic tooltip */}
      <span
        className="tooltip absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900/90 dark:bg-slate-800/95 text-white text-xs font-medium px-2.5 py-1.5 rounded-lg shadow-[0_4px_12px_rgba(0,0,0,0.15)] pointer-events-none transition-all duration-200 whitespace-nowrap z-[60] hidden group-hover:block"
      >
        {title}
      </span>

      {/* Render the icon directly on the taskbar with smooth hover effects, no nested background container! */}
      {link ? (
        <a
          href={link}
          target="_blank"
          rel="noreferrer"
          className="w-9 h-9 flex items-center justify-center outline-none transition-all duration-200 hover:-translate-y-1 hover:scale-110 active:scale-90"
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
        <div className="w-9 h-9 flex items-center justify-center transition-all duration-200 hover:-translate-y-1 hover:scale-110 active:scale-90">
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
        className={`w-1.2 h-1.2 absolute bottom-1 rounded-full bg-slate-800 dark:bg-white transition-all duration-350 ease-out ${
          isOpen ? "opacity-100 scale-100" : "opacity-0 scale-0"
        }`}
      />
    </li>
  );
}



