import React, { useState, useEffect, useRef, forwardRef } from "react";
import { format } from "date-fns";
import { isFullScreen } from "~/utils";
import { music } from "~/configs";
import type { MacActions } from "~/types";
import { useAudioContext } from "~/context/AudioContext";
import { useWindowSize, useInterval } from "~/hooks";
import { useStore } from "~/stores";
import { MdWifi, MdWifiOff } from "react-icons/md";
import { BiSearch } from "react-icons/bi";
import Battery from "./Battery";
import AppleMenu from "./AppleMenu";
import WifiMenu from "./WifiMenu";
import ControlCenterMenu from "./ControlCenterMenu";
import EditMenu from "./EditMenu";

interface TopBarItemProps {
  hideOnMobile?: boolean;
  forceHover?: boolean;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  onMouseEnter?: () => void;
}

const TopBarItem = forwardRef(
  (props: TopBarItemProps, ref: React.ForwardedRef<HTMLDivElement>) => {
    const hide = props.hideOnMobile ? "hidden sm:inline-flex" : "inline-flex";
    const bg = props.forceHover
      ? "bg-gray-100/30 dark:bg-gray-400/40"
      : "hover:(bg-gray-100/30 dark:bg-gray-400/40)";

    return (
      <div
        ref={ref}
        className={`hstack space-x-1 h-6 px-1 cursor-default rounded ${hide} ${bg} ${props.className || ""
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
      viewBox="0 0 29 29"
      width={size}
      height={size}
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
    >
      <path d="M7.5,13h14a5.5,5.5,0,0,0,0-11H7.5a5.5,5.5,0,0,0,0,11Zm0-9h14a3.5,3.5,0,0,1,0,7H7.5a3.5,3.5,0,0,1,0-7Zm0,6A2.5,2.5,0,1,0,5,7.5,2.5,2.5,0,0,0,7.5,10Zm14,6H7.5a5.5,5.5,0,0,0,0,11h14a5.5,5.5,0,0,0,0-11Zm1.43439,8a2.5,2.5,0,1,1,2.5-2.5A2.5,2.5,0,0,1,22.93439,24Z" />
    </svg>
  );
};

interface TopBarProps extends MacActions {
  title: string;
  setSpotlightBtnRef: (value: React.RefObject<HTMLDivElement>) => void;
  hide: boolean;
  toggleSpotlight: () => void;
}

interface TopBarState {
  date: Date;
  showControlCenter: boolean;
  showWifiMenu: boolean;
  showAppleMenu: boolean;
}

const TopBar = (props: TopBarProps) => {
  const appleBtnRef = useRef<HTMLDivElement>(null);
  const controlCenterBtnRef = useRef<HTMLDivElement>(null);
  const wifiBtnRef = useRef<HTMLDivElement>(null);
  const spotlightBtnRef = useRef<HTMLDivElement>(null);

  const [state, setState] = useState<TopBarState>({
    date: new Date(),
    showControlCenter: false,
    showWifiMenu: false,
    showAppleMenu: false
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
        console.log("[TopBar.tsx] Received SYNC_ACADEMIC_DATA:", event.data);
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
    props.setSpotlightBtnRef(spotlightBtnRef);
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

  const toggleControlCenter = (): void => {
    setState({
      ...state,
      showControlCenter: !state.showControlCenter,
      showAppleMenu: false,
      showWifiMenu: false
    });
    setShowEditMenu(false);
  };

  const toggleAppleMenu = (): void => {
    setState({
      ...state,
      showAppleMenu: !state.showAppleMenu,
      showControlCenter: false,
      showWifiMenu: false
    });
    setShowEditMenu(false);
  };

  const toggleWifiMenu = (): void => {
    setState({
      ...state,
      showWifiMenu: !state.showWifiMenu,
      showAppleMenu: false,
      showControlCenter: false
    });
    setShowEditMenu(false);
  };

  const toggleEditMenu = (): void => {
    const nextShow = !showEditMenu;
    setShowEditMenu(nextShow);
    setState({
      ...state,
      showAppleMenu: false,
      showControlCenter: false,
      showWifiMenu: false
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
    <div
      className={`w-full h-8 px-2 fixed top-0 hstack justify-between ${
        props.hide ? "z-0 opacity-0 pointer-events-none" : "z-20 opacity-100"
      } text-sm text-black dark:text-white ${
        fullscreen 
          ? "bg-slate-200/50 dark:bg-[#12131a]/70 border-b border-slate-300/30 dark:border-white/5" 
          : "bg-gray-700/10"
      } backdrop-blur-2xl shadow transition-all duration-300`}
    >
      <div className="hstack space-x-1 h-full items-center">
        <div
          ref={appleBtnRef}
          onClick={toggleAppleMenu}
          className={`hstack px-2.5 h-8 cursor-default rounded hover:bg-gray-100/30 dark:hover:bg-gray-400/40 transition-colors flex items-center justify-center ${
            state.showAppleMenu ? "bg-gray-100/30 dark:bg-gray-400/40" : ""
          }`}
        >
          <img src="/assets/icons/jai.svg" alt="Jai Logo" className="h-[28px] w-auto object-contain filter dark:invert" />
        </div>
        <TopBarItem
          className="font-semibold px-2"
          onMouseEnter={() => {
            if (state.showAppleMenu) toggleAppleMenu();
          }}
        >
          {props.title}
        </TopBarItem>
        {(props.title === "Neram Legacy V2" || props.title === "Neram Student") && (
          <TopBarItem
            className="px-2 text-sm font-medium"
            ref={editBtnRef}
            forceHover={showEditMenu}
            onClick={toggleEditMenu}
          >
            Edit
          </TopBarItem>
        )}
      </div>

      {state.showAppleMenu && (
        <AppleMenu
          logout={logout}
          shut={shut}
          restart={restart}
          sleep={sleep}
          toggleAppleMenu={toggleAppleMenu}
          btnRef={appleBtnRef}
        />
      )}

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

      <div className="hstack flex-row justify-end space-x-2">
        <TopBarItem hideOnMobile={true}>
          <Battery />
        </TopBarItem>
        <TopBarItem
          hideOnMobile={true}
          forceHover={state.showWifiMenu}
          onClick={toggleWifiMenu}
          ref={wifiBtnRef}
        >
          {wifi ? (
            <MdWifi size={18} />
          ) : (
            <MdWifiOff size={18} />
          )}
        </TopBarItem>
        <TopBarItem ref={spotlightBtnRef} onClick={props.toggleSpotlight}>
          <BiSearch size={17} />
        </TopBarItem>
        <TopBarItem
          forceHover={state.showControlCenter}
          onClick={toggleControlCenter}
          ref={controlCenterBtnRef}
        >
          <CCMIcon size={16} />
        </TopBarItem>

        {state.showWifiMenu && (
          <WifiMenu toggleWifiMenu={toggleWifiMenu} btnRef={wifiBtnRef} />
        )}

        {state.showControlCenter && (
          <ControlCenterMenu
            playing={audioState.playing}
            toggleAudio={controls.toggle}
            setVolume={setAudioVolume}
            setBrightness={setSiteBrightness}
            toggleControlCenter={toggleControlCenter}
            btnRef={controlCenterBtnRef}
          />
        )}

        <TopBarItem>
          <span>{format(state.date, "eee MMM d")}</span>
          <span>{format(state.date, "h:mm aa")}</span>
        </TopBarItem>
      </div>
    </div>
  );
};

export default TopBar;
