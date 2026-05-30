import React, { useState, useEffect, useRef, forwardRef } from "react";
import { format } from "date-fns";
import { AnimatePresence } from "framer-motion";
import { isFullScreen } from "~/shared/utils";
import { music } from "~/shared/configs";
import type { MacActions } from "~/shared/types";
import { useAudioContext } from "~/shared/context/AudioContext";
import { useWindowSize, useInterval } from "~/shared/hooks";
import { useStore } from "~/shared/stores";
import { MdWifi, MdWifiOff } from "react-icons/md";
import { BiSearch } from "react-icons/bi";
import Battery from "./Battery";
import WifiMenu from "./WifiMenu";
import QuickPanel from "./QuickPanel";
import EditMenu from "./EditMenu";

import "./StatusBar.css";

interface StatusBarItemProps {
  hideOnMobile?: boolean;
  forceHover?: boolean;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  onMouseEnter?: () => void;
}

const StatusBarItem = forwardRef(
  (props: StatusBarItemProps, ref: React.ForwardedRef<HTMLDivElement>) => {
    const hide = props.hideOnMobile ? "hidden sm:inline-flex" : "inline-flex";
    const forceHoverClass = props.forceHover ? "forceHover" : "";

    return (
      <div
        ref={ref}
        className={`hstack space-x-1 h-8 px-3 cursor-default items-center justify-center ${hide} topbarItem ${forceHoverClass} ${props.className || ""
          }`}
        onClick={props.onClick}
        onMouseEnter={props.onMouseEnter}
      >
        {props.children}
      </div>
    );
  }
);

const CCMIcon = ({ size }: { size: number }) => {
  return (
    <svg
      viewBox="0 -960 960 960"
      width={size}
      height={size}
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
    >
      <path d="m370-80-16-128q-13-5-24.5-12T307-235l-119 50L78-375l103-78q-1-7-1-13.5v-27q0-6.5 1-13.5L78-585l110-190 119 50q11-8 23-15t24-12l16-128h220l16 128q13 5 24.5 12t22.5 15l119-50 110 190-103 78q1 7 1 13.5v27q0 6.5-2 13.5l103 78-110 190-118-50q-11 8-23 15t-24 12L590-80H370Zm70-80h79l14-106q31-8 57.5-23.5T639-327l99 41 39-68-86-65q5-14 7-29.5t2-31.5q0-16-2-31.5t-7-29.5l86-65-39-68-99 42q-22-23-48.5-38.5T533-694l-13-106h-79l-14 106q-31 8-57.5 23.5T321-633l-99-41-39 68 86 64q-5 15-7 30t-2 32q0 16 2 31t7 30l-86 65 39 68 99-42q22 23 48.5 38.5T427-266l13 106Zm42-180q58 0 99-41t41-99q0-58-41-99t-99-41q-59 0-99.5 41T342-480q0 58 40.5 99t99.5 41Zm-2-140Z" />
    </svg>
  );
};

const WifiIcon = ({ size }: { size: number }) => {
  return (
    <svg
      viewBox="0 -960 960 960"
      width={size}
      height={size}
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
    >
      <path d="M409-149q-29-29-29-71t29-71q29-29 71-29t71 29q29 29 29 71t-29 71q-29 29-71 29t-71-29ZM254-346l-84-86q59-59 138.5-93.5T480-560q92 0 171.5 35T790-430l-84 84q-44-44-102-69t-124-25q-66 0-124 25t-102 69ZM84-516 0-600q92-94 215-147t265-53q142 0 265 53t215 147l-84 84q-77-77-178.5-120.5T480-680q-116 0-217.5 43.5T84-516Z" />
    </svg>
  );
};

interface StatusBarProps extends MacActions {
  title: string;
  setSearchBtnRef: (value: React.RefObject<HTMLDivElement>) => void;
  hide: boolean;
  toggleSearch: () => void;
  isMaximized: boolean;
  forceLightMode?: boolean;
  isAdminMode?: boolean;
}

interface StatusBarState {
  date: Date;
  showQuickPanel: boolean;
  showWifiMenu: boolean;
  showControlCenter: boolean;
}

const StatusBar = (props: StatusBarProps) => {
  const appleBtnRef = useRef<HTMLDivElement>(null);
  const controlCenterBtnRef = useRef<HTMLDivElement>(null);
  const wifiBtnRef = useRef<HTMLDivElement>(null);
  const spotlightBtnRef = useRef<HTMLDivElement>(null);

  const [state, setState] = useState<StatusBarState>({
    date: new Date(),
    showQuickPanel: false,
    showWifiMenu: false,
    showControlCenter: false
  });

  const [academicData, setAcademicData] = useState<{
    hierarchy: any;
    activeProfile: any;
  }>({
    hierarchy: {},
    activeProfile: null
  });

  const [selection, setSelection] = useState({
    batch: "",
    dept: "",
    sec: ""
  });

  const [showEditMenu, setShowEditMenu] = useState(false);
  const editBtnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === "SYNC_ACADEMIC_DATA") {
        console.log("[StatusBar.tsx] Received SYNC_ACADEMIC_DATA:", event.data);
        setAcademicData({
          hierarchy: event.data.hierarchy || {},
          activeProfile: event.data.activeProfile || null
        });
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  useEffect(() => {
    if (academicData.activeProfile) {
      setSelection({
        batch: academicData.activeProfile.batch || "",
        dept: academicData.activeProfile.department || "",
        sec: academicData.activeProfile.section || ""
      });
    }
  }, [academicData.activeProfile]);

  const { audioState, controls } = useAudioContext();
  const { winWidth, winHeight } = useWindowSize();

  const { volume, wifi, fullscreen } = useStore((state) => ({
    volume: state.volume,
    wifi: state.wifi,
    fullscreen: state.fullscreen
  }));
  const { toggleFullScreen, setVolume, setBrightness } = useStore((state) => ({
    toggleFullScreen: state.toggleFullScreen,
    setVolume: state.setVolume,
    setBrightness: state.setBrightness
  }));

  useInterval(() => {
    setState({
      ...state,
      date: new Date()
    });
  }, 60 * 1000);

  useEffect(() => {
    props.setSearchBtnRef(spotlightBtnRef);
    controls.volume(volume / 100);
  }, []);

  useEffect(() => {
    const isFull = isFullScreen();
    toggleFullScreen(isFull);
  }, [winWidth, winHeight]);

  const setAudioVolume = (value: number): void => {
    setVolume(value);
    controls.volume(value / 100);
  };

  const setSiteBrightness = (value: number): void => {
    setBrightness(value);
  };

  const toggleQuickPanel = (): void => {
    setState((prev) => ({
      ...prev,
      showQuickPanel: !state.showQuickPanel,
      showWifiMenu: false,
      showControlCenter: false
    }));
    setShowEditMenu(false);
  };

  const toggleWifiMenu = (): void => {
    setState((prev) => ({
      ...prev,
      showWifiMenu: !state.showWifiMenu,
      showQuickPanel: false,
      showControlCenter: false
    }));
    setShowEditMenu(false);
  };

  const toggleControlCenter = (): void => {
    setState((prev) => ({
      ...prev,
      showControlCenter: !state.showControlCenter,
      showWifiMenu: false,
      showQuickPanel: false
    }));
    setShowEditMenu(false);
  };

  const toggleEditMenu = (): void => {
    const nextShow = !showEditMenu;
    setShowEditMenu(nextShow);
    setState({
      ...state,
      showQuickPanel: false,
      showWifiMenu: false,
      showControlCenter: false
    });

    if (nextShow) {
      // Query the active Neram sub-app iframe to return the loaded Firebase hierarchy
      const iframeId = props.title === "Neram Student" ? "#window-neram-student iframe" : "#window-neram iframe";
      const iframe = document.querySelector(iframeId) as HTMLIFrameElement;
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage({ type: "REQUEST_ACADEMIC_SYNC" }, "*");
      }
    }
  };

  const logout = (): void => {
    controls.pause();
    props.setLogin(false);
  };

  const shut = (e: React.MouseEvent<HTMLLIElement>): void => {
    controls.pause();
    props.shutMac(e);
  };

  const restart = (e: React.MouseEvent<HTMLLIElement>): void => {
    controls.pause();
    props.restartMac(e);
  };

  const sleep = (e: React.MouseEvent<HTMLLIElement>): void => {
    controls.pause();
    props.sleepMac(e);
  };

  return (
    <>
      <div
        className={`w-full h-[32px] px-2 fixed top-0 left-0 right-0 hstack justify-between border-b select-none ${
        props.hide ? "z-0 opacity-0 pointer-events-none" : "z-20 opacity-100"
      } text-sm ${props.forceLightMode ? "text-black" : "text-black dark:text-white"} transition-all duration-300 animate-in slide-in-from-top-full duration-1000 ease-out ${
        props.isMaximized 
          ? (props.forceLightMode 
              ? "bg-slate-200/50 border-slate-300/30 backdrop-blur-2xl shadow-[0_4px_30px_rgba(0,0,0,0.06)]" 
              : "bg-slate-200/50 dark:bg-[#12131a]/70 border-slate-300/30 dark:border-white/5 backdrop-blur-2xl shadow-[0_4px_30px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_30px_rgba(0,0,0,0.25)]")
          : "bg-transparent border-transparent shadow-none backdrop-blur-none"
      }`}
    >
      <div className="hstack space-x-1 h-full items-center">
        <StatusBarItem>
          <span className="font-bold text-[15px]">Jaiprakash's Portfolio</span>
        </StatusBarItem>
        
        {!props.isAdminMode && (
          <>
            <StatusBarItem
              className="px-3 text-sm font-medium cursor-pointer flex items-center space-x-1 !ml-2"
              onClick={() => window.dispatchEvent(new CustomEvent("OPEN_APP", { detail: { id: "resume" } }))}
            >
              <span>Resume</span>
            </StatusBarItem>
            <StatusBarItem
              className="px-3 text-sm font-medium cursor-pointer flex items-center space-x-1"
              onClick={() => window.dispatchEvent(new CustomEvent("OPEN_APP", { detail: { id: "about-me" } }))}
            >
              <span>About Me</span>
            </StatusBarItem>
            <StatusBarItem
              className="px-3 text-sm font-medium cursor-pointer flex items-center space-x-1"
              onClick={() => window.dispatchEvent(new CustomEvent("OPEN_APP", { detail: { id: "contact-me" } }))}
            >
              <span>Contact Me</span>
            </StatusBarItem>
          </>
        )}
        {(props.title === "Neram Legacy V2" || props.title === "Neram Student") && (
          <StatusBarItem
            className="px-2 text-sm font-medium"
            ref={editBtnRef}
            forceHover={showEditMenu}
            onClick={toggleEditMenu}
          >
            Edit
          </StatusBarItem>
        )}
      </div>



      {showEditMenu && (
        <EditMenu
          appId={props.title === "Neram Student" ? "neram-student" : "neram"}
          hierarchy={academicData.hierarchy}
          selection={selection}
          setSelection={setSelection}
          toggleEditMenu={() => setShowEditMenu(false)}
          btnRef={editBtnRef}
        />
      )}


      <div className="hstack flex-row justify-end space-x-0.5">
        <StatusBarItem ref={spotlightBtnRef} onClick={props.toggleSearch} className="!px-2">
          <svg xmlns="http://www.w3.org/2000/svg" height="17" viewBox="0 -960 960 960" width="17" fill="currentColor"><path d="M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z"/></svg>
        </StatusBarItem>
        <StatusBarItem
          hideOnMobile={true}
          forceHover={state.showQuickPanel}
          onClick={toggleQuickPanel}
          ref={controlCenterBtnRef}
          className={`space-x-2 batteryStatusItem`}
        >
          {wifi ? (
            <WifiIcon size={18} />
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" height="18" viewBox="0 -960 960 960" width="18" fill="currentColor"><path d="M790-56 414-434q-47 11-87.5 33T254-346l-84-86q32-32 69-56t79-42l-90-90q-41 21-76.5 46.5T84-516L0-602q32-32 66.5-57.5T140-708l-84-84 56-56 736 736-58 56Zm-381-93.5Q380-179 380-220q0-42 29-71t71-29q42 0 71 29t29 71q0 41-29 70.5T480-120q-42 0-71-29.5ZM716-358l-29-29-29-29-144-144q81 8 151.5 41T790-432l-74 74Zm160-158q-77-77-178.5-120.5T480-680q-21 0-40.5 1.5T400-674L298-776q44-12 89.5-18t92.5-6q142 0 265 53t215 145l-84 86Z"/></svg>
          )}
          <Battery />
        </StatusBarItem>
      </div>
    </div>

    {state.showWifiMenu && (
      <WifiMenu toggleWifiMenu={toggleWifiMenu} btnRef={wifiBtnRef} />
    )}

    <AnimatePresence>
      {state.showQuickPanel && (
        <QuickPanel
          playing={audioState.playing}
          toggleAudio={controls.toggle}
          setVolume={setAudioVolume}
          setBrightness={setSiteBrightness}
          toggleQuickPanel={toggleQuickPanel}
          btnRef={controlCenterBtnRef}
          shutMac={props.shutMac}
          sleepMac={props.sleepMac}
          restartMac={props.restartMac}
          setLogin={props.setLogin}
        />
      )}
    </AnimatePresence>
    </>
  );
};

export default StatusBar;
