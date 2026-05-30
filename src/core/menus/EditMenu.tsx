import React, { useRef } from "react";
import { useClickOutside } from "~/shared/hooks";

interface EditMenuProps {
  appId: string;
  hierarchy: any;
  selection: {
    batch: string;
    dept: string;
    sec: string;
  };
  setSelection: React.Dispatch<React.SetStateAction<{
    batch: string;
    dept: string;
    sec: string;
  }>>;
  toggleEditMenu: () => void;
  btnRef: React.RefObject<HTMLDivElement>;
}

export default function EditMenu({
  appId,
  hierarchy,
  selection,
  setSelection,
  toggleEditMenu,
  btnRef
}: EditMenuProps) {
  const ref = useRef<HTMLDivElement>(null);

  useClickOutside(ref, toggleEditMenu, [btnRef]);

  // Default the batch year to "2023-2027" instantly when the menu opens
  React.useEffect(() => {
    setSelection(prev => ({ ...prev, batch: "2023-2027" }));
  }, [setSelection]);

  const applySwitch = () => {
    if (!selection.dept || !selection.sec) return;
    const iframeSelector = appId === "neram-student" ? "#window-neram-student iframe" : "#window-neram iframe";
    const iframe = document.querySelector(iframeSelector) as HTMLIFrameElement;
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage({
        type: "APPLY_ACADEMIC_SWITCH",
        profile: {
          batch: "2023-2027",
          department: selection.dept,
          section: selection.sec
        }
      }, "*");
    }
    toggleEditMenu();
  };

  return (
    <div 
      className="menu-box left-[142px] w-64 p-3.5 flex flex-col space-y-3 font-sans text-xs bg-slate-100/90 dark:bg-gray-800/90 border border-slate-200/35 dark:border-white/5 shadow-2xl rounded-lg backdrop-blur-2xl text-slate-800 dark:text-slate-200 select-none z-30"
      ref={ref}
      style={{ top: "34px" }}
    >
      <div className="flex flex-col space-y-1">
        <span className="font-bold text-[13px] text-slate-900 dark:text-slate-100">Academic Switcher</span>
        <span className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal">
          Change preview department/section in Neram
        </span>
      </div>

      <div className="flex flex-col space-y-2.5">
        {/* Department Select */}
        <div className="flex flex-col space-y-1">
          <label className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Department</label>
          <select 
            value={selection.dept} 
            onChange={(e) => setSelection({ ...selection, dept: e.target.value, sec: "" })}
            className="w-full h-7 px-2 rounded border border-slate-300/40 dark:border-white/10 bg-white dark:bg-gray-700/50 text-slate-800 dark:text-slate-100 outline-none text-xs"
          >
            <option value="">Select Dept</option>
            {hierarchy["2023-2027"] && Object.keys(hierarchy["2023-2027"])
              .filter(k => k !== 'initialized')
              .map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        {/* Section Select */}
        {selection.dept && (
          <div className="flex flex-col space-y-1">
            <label className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Section</label>
            <select 
              value={selection.sec} 
              onChange={(e) => setSelection({ ...selection, sec: e.target.value })}
              className="w-full h-7 px-2 rounded border border-slate-300/40 dark:border-white/10 bg-white dark:bg-gray-700/50 text-slate-800 dark:text-slate-100 outline-none text-xs"
            >
              <option value="">Select Section</option>
              {hierarchy["2023-2027"]?.[selection.dept]?.map((s: string) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="flex flex-row space-x-2 pt-1">
        <button 
          onClick={toggleEditMenu}
          className="flex-1 h-7 rounded border border-slate-300/50 dark:border-white/10 hover:bg-slate-200/50 dark:hover:bg-white/10 transition-colors font-medium active:opacity-75"
        >
          Cancel
        </button>
        <button 
          onClick={applySwitch}
          disabled={!selection.sec}
          className={`flex-1 h-7 rounded text-white font-medium transition-colors active:opacity-75 ${
            selection.sec 
              ? "bg-blue-500 hover:bg-blue-600 cursor-pointer" 
              : "bg-blue-500/40 cursor-not-allowed"
          }`}
        >
          Apply
        </button>
      </div>
    </div>
  );
}
