import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import Slider from "react-rangeslider";
import "react-rangeslider/lib/index.css";
import { useStore } from "~/stores";
import { useClickOutside } from "~/hooks";
import { 
  MdWifi, 
  MdBluetooth,
  MdOutlineScreenShare,
  MdMoreVert
} from "react-icons/md";
import { 
  IoMoon, 
  IoSunny, 
  IoVolumeHigh,
  IoVolumeMute
} from "react-icons/io5";
import { 
  BsBrightnessAltHigh, 
  BsFullscreen,
  BsFullscreenExit,
  BsBatteryHalf,
  BsMicFill,
  BsCameraVideoFill,
  BsChatSquareText,
  BsPlayFill,
  BsPauseFill
} from "react-icons/bs";
import { FiEdit2, FiSettings, FiPower, FiChevronDown, FiMinus, FiLock } from "react-icons/fi";
import { TbCastOff } from "react-icons/tb";
import { music } from "~/configs";
import styles from "./QuickPanel.module.scss";

interface SliderProps {
  Icon: React.ElementType;
  value: number;
  setValue: (value: number) => void;
  muted?: boolean;
}

const SliderComponent = ({ Icon, value, setValue, muted }: SliderProps) => (
  <div className={styles.sliderWrapper}>
    <Slider
      min={1}
      max={100}
      value={value}
      tooltip={false}
      orientation="horizontal"
      onChange={(v: number) => setValue(v)}
    />
    <Icon className={styles.sliderIconRight} size={18} />
  </div>
);

interface QPProps {
  toggleQuickPanel: () => void;
  toggleAudio: (target: boolean) => void;
  setBrightness: (value: number) => void;
  setVolume: (value: number) => void;
  playing: boolean;
  btnRef: React.RefObject<HTMLDivElement>;
  shutMac?: (e: React.MouseEvent) => void;
  sleepMac?: (e: React.MouseEvent) => void;
  restartMac?: (e: React.MouseEvent) => void;
  setLogin?: (value: boolean | ((prevVar: boolean) => boolean)) => void;
}

export default function QuickPanel({
  toggleQuickPanel,
  toggleAudio,
  setBrightness,
  setVolume,
  playing,
  btnRef,
  shutMac,
  sleepMac,
  restartMac,
  setLogin
}: QPProps) {
  const [showPowerMenu, setShowPowerMenu] = useState(false);
  const [showLockMenu, setShowLockMenu] = useState(false);
  const quickPanelRef = useRef<HTMLDivElement>(null);
  const { dark, wifi, brightness, bluetooth, fullscreen, volume } = useStore(
    (state) => ({
      dark: state.dark,
      wifi: state.wifi,
      brightness: state.brightness,
      bluetooth: state.bluetooth,
      fullscreen: state.fullscreen,
      volume: state.volume
    })
  );
  
  const { toggleWIFI, toggleBluetooth, toggleDark, toggleFullScreen } =
    useStore((state) => ({
      toggleWIFI: state.toggleWIFI,
      toggleBluetooth: state.toggleBluetooth,
      toggleDark: state.toggleDark,
      toggleFullScreen: state.toggleFullScreen
    }));

  useClickOutside(quickPanelRef, toggleQuickPanel, [btnRef]);

  const QuickBtn = ({ 
    active, 
    onClick, 
    Icon, 
    title, 
    subtitle,
    disabled = false,
    iconHasBg = false
  }: { 
    active: boolean, 
    onClick: () => void, 
    Icon: React.ElementType, 
    title: string, 
    subtitle?: string,
    disabled?: boolean,
    iconHasBg?: boolean
  }) => (
    <div 
      className={`${styles.quickBtn} ${active ? styles.quickBtnActive : ''} ${disabled ? styles.disabled : ''}`} 
      onClick={disabled ? undefined : onClick}
    >
      <div className={`${styles.quickIconContainer} ${iconHasBg ? styles.hasBg : ''}`}>
        <Icon size={iconHasBg ? 14 : 18} />
      </div>
      <div className={styles.quickTextContainer}>
        <span className={styles.quickTitle}>{title}</span>
        {subtitle && <span className={styles.quickSubtitle}>{subtitle}</span>}
      </div>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.98 }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
      className={`shadow-2xl text-slate-800 dark:text-white ${styles.quickPanel}`}
      style={{ position: 'fixed', top: '2.5rem', right: '0.5rem' }}
      ref={quickPanelRef}
    >
      {/* Header Tools */}
      <div className={styles.header}>
        <div className="flex space-x-1">
          <div className={styles.headerIconBtn}><FiEdit2 size={16} /></div>
          <div className={styles.headerIconBtn}><FiSettings size={18} /></div>
        </div>
        
        <div className="flex items-center space-x-2">
          {/* Lock Menu Button */}
          <div className="relative">
            <div 
              className="flex space-x-1 items-center cursor-pointer hover:opacity-70 transition-opacity p-1 rounded-md"
              onClick={(e) => {
                e.stopPropagation();
                setShowPowerMenu(false);
                setShowLockMenu(!showLockMenu);
              }}
            >
              <FiLock size={16} />
            </div>

            {/* Lock Menu Popup */}
            {showLockMenu && (
              <div className="absolute right-0 top-full mt-2 w-44 bg-white/95 dark:bg-[#1a1c24]/95 backdrop-blur-3xl border border-slate-200/60 dark:border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] rounded-lg py-1.5 flex flex-col z-[100] transform origin-top animate-in slide-in-from-top-2 fade-in duration-200">
                <button 
                  className="text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/5 transition-colors flex items-center gap-3 w-full" 
                  onClick={() => { setShowLockMenu(false); if (setLogin) setLogin(false); }}
                >
                  <i className="ri-lock-line text-lg" /> Lock screen
                </button>
                <button 
                  className="text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/5 transition-colors flex items-center gap-3 w-full" 
                  onClick={() => { setShowLockMenu(false); if (setLogin) setLogin(false); }}
                >
                  <i className="ri-logout-circle-line text-lg" /> Sign out
                </button>
              </div>
            )}
          </div>

          {/* Power Menu Button */}
          <div className="relative">
            <div 
              className="flex space-x-1 items-center cursor-pointer hover:opacity-70 transition-opacity p-1 rounded-md"
              onClick={(e) => {
                e.stopPropagation();
                setShowLockMenu(false);
                setShowPowerMenu(!showPowerMenu);
              }}
            >
            <FiPower size={18} />
            <FiChevronDown size={14} />
          </div>

          {/* Power Menu Popup */}
          {showPowerMenu && (
            <div className="absolute right-0 top-full mt-2 w-44 bg-white/95 dark:bg-[#1a1c24]/95 backdrop-blur-3xl border border-slate-200/60 dark:border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] rounded-lg py-1.5 flex flex-col z-[100] transform origin-top animate-in slide-in-from-top-2 fade-in duration-200">
              <button 
                className="text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/5 transition-colors flex items-center gap-3 w-full" 
                onClick={(e) => { setShowPowerMenu(false); if (sleepMac) sleepMac(e); }}
              >
                <i className="ri-moon-line text-lg" /> Sleep
              </button>
              <button 
                className="text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/5 transition-colors flex items-center gap-3 w-full" 
                onClick={(e) => { setShowPowerMenu(false); if (shutMac) shutMac(e); }}
              >
                <i className="ri-shut-down-line text-lg" /> Shut down
              </button>
              <button 
                className="text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/5 transition-colors flex items-center gap-3 w-full" 
                onClick={(e) => { setShowPowerMenu(false); if (restartMac) restartMac(e); }}
              >
                <i className="ri-restart-line text-lg" /> Restart
              </button>
            </div>
          )}
        </div>
      </div>
    </div>

      {/* Sliders */}
      <div className={styles.sliderRow}>
        <SliderComponent Icon={BsBrightnessAltHigh} value={brightness} setValue={setBrightness} />
      </div>
      <div className={styles.sliderRow}>
        <SliderComponent 
          Icon={volume === 0 ? IoVolumeMute : IoVolumeHigh} 
          value={volume} 
          setValue={setVolume} 
        />
        <div className={styles.optionsBtn}>
          <MdMoreVert size={20} />
        </div>
      </div>

      {/* Quick Settings Grid */}
      <div className={styles.gridContainer}>
        <QuickBtn 
          active={wifi} 
          onClick={toggleWIFI} 
          Icon={MdWifi} 
          title="Wi-Fi" 
          subtitle={wifi ? "Networks available" : "Off"} 
        />
        <QuickBtn 
          active={bluetooth} 
          onClick={toggleBluetooth} 
          Icon={MdBluetooth} 
          title="Bluetooth" 
          subtitle={bluetooth ? "On" : "Off"} 
        />
        <QuickBtn 
          active={false} 
          onClick={() => {}} 
          Icon={TbCastOff} 
          title="Cast" 
          subtitle="No Wi-Fi or Eth..." 
          disabled={true}
        />
        <QuickBtn 
          active={fullscreen} 
          onClick={() => toggleFullScreen(!fullscreen)} 
          Icon={fullscreen ? BsFullscreenExit : BsFullscreen} 
          title="Full Screen" 
          subtitle={fullscreen ? "Exit" : "Enter"} 
        />

        <QuickBtn 
          active={false} 
          onClick={() => {}} 
          Icon={MdOutlineScreenShare} 
          title="Quick Share" 
        />
      </div>

      {/* Music Player */}
      <div className={styles.musicPlayer}>
        <img className={styles.musicCover} src={music.cover} alt="cover art" />
        <div className={styles.musicInfo}>
          <div className={styles.musicTitle}>{music.title}</div>
          <div className={styles.musicArtist}>{music.artist}</div>
        </div>
        <div className={styles.musicControls}>
          {playing ? (
            <BsPauseFill className={styles.musicBtn} onClick={() => toggleAudio(false)} />
          ) : (
            <BsPlayFill className={styles.musicBtn} onClick={() => toggleAudio(true)} />
          )}
        </div>
      </div>

      {/* Bottom circular toggles */}
      <div className={styles.bottomRow}>
        <div className={styles.bottomIconLeft} onClick={toggleDark}>
          {dark ? <IoMoon size={18} /> : <IoSunny size={18} />}
        </div>
        <div className={styles.bottomCenterGroup}>
          <BsBatteryHalf className={styles.bottomBattery} size={18} />
          <div className={styles.bottomPillActive}>
            <BsMicFill size={16} />
          </div>
          <div className={styles.bottomPillActive}>
            <BsCameraVideoFill size={16} />
          </div>
          <div className={styles.bottomPillRight}>
            <BsChatSquareText size={16} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
