import React, { useRef, useState } from "react";
import { createPortal } from "react-dom";

import { Slider as MuiSlider, Box, ButtonBase } from "@mui/material";
import { useStore } from "~/stores";
import { useClickOutside } from "~/hooks";
import { 
  Wifi as WifiIcon, 
  Bluetooth as BluetoothIcon, 
  Lock as LockIcon, 
  Fullscreen as FullscreenIcon, 
  FullscreenExit as FullscreenExitIcon, 
  PowerSettingsNew as PowerSettingsNewIcon, 
  ExpandMore as ExpandMoreIcon, 
  DarkMode as DarkModeIcon, 
  LightMode as LightModeIcon,
  BrightnessHigh as BrightnessHighIcon,
  VolumeUp as VolumeUpIcon,
  VolumeOff as VolumeOffIcon
} from '@mui/icons-material';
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
import { FiEdit2, FiPower, FiChevronDown, FiMinus, FiLock } from "react-icons/fi";
import SettingsIcon from "@mui/icons-material/Settings";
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
  <Box 
    className={styles.sliderWrapper}
    sx={{ 
      position: 'relative', 
      display: 'flex', 
      alignItems: 'center', 
      flexGrow: 1, 
      height: '28px', // Fixed layout height to prevent shifting
      margin: '4px 0', 
      cursor: 'pointer',
      '&:active .slider-bg, &:has(.Mui-active) .slider-bg': {
        height: '34px',
      }
    }}
  >
    <MuiSlider
      className="slider-bg"
      min={1}
      max={100}
      value={value}
      onChange={(_, v) => setValue(v as number)}
      sx={{
        position: 'absolute',
        top: '50%',
        left: 0,
        right: 0,
        transform: 'translateY(-50%)',
        padding: 0,
        margin: 0,
        height: '28px',
        width: '100%',
        color: 'var(--slider-track)', 
        transition: 'height 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        borderRadius: '9999px',
        overflow: 'hidden', // Forces pill shape on everything inside
        '& .MuiSlider-thumb': {
          display: 'none !important',
        },
        '& .MuiSlider-track': {
          border: 'none',
          boxShadow: 'none',
          borderRadius: '9999px !important',
          height: '100%',
          width: `${value}% !important`, // Fix gap on right edge at 100%
        },
        '& .MuiSlider-rail': {
          opacity: 1,
          backgroundColor: 'var(--slider-rail) !important', 
          borderRadius: '9999px !important',
          height: '100%',
        },
      }}
    />
    {/* Base Icon */}
    <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, right: 0, pointerEvents: 'none', display: 'flex', alignItems: 'center', paddingLeft: '12px', color: 'var(--slider-icon-base)' }}>
      <Icon sx={{ fontSize: 16 }} />
    </div>

    {/* Active Icon */}
    <div style={{ 
      position: 'absolute', left: 0, top: 0, bottom: 0, right: 0, pointerEvents: 'none', 
      display: 'flex', alignItems: 'center', paddingLeft: '12px',
      clipPath: `inset(0 ${100 - value}% 0 0)`,
      color: 'var(--slider-icon-active)'
    }}>
      <Icon sx={{ fontSize: 16 }} />
    </div>
  </Box>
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
    <ButtonBase 
      className={`${styles.quickBtn} ${active ? styles.quickBtnActive : ''} ${disabled ? styles.disabled : ''}`} 
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      sx={{ 
        borderRadius: '9999px', 
        fontFamily: 'inherit', 
        justifyContent: 'flex-start',
        padding: '8px 16px 8px 8px'
      }}
    >
      <div className={`${styles.quickIconContainer} ${iconHasBg ? styles.hasBg : ''}`}>
        <Icon sx={{ fontSize: iconHasBg ? 14 : 18 }} />
      </div>
      <div className={styles.quickTextContainer} style={{ textAlign: 'left' }}>
        <span className={styles.quickTitle}>{title}</span>
        {subtitle && <span className={styles.quickSubtitle}>{subtitle}</span>}
      </div>
    </ButtonBase>
  );

  return createPortal(
    <div
      className={styles.quickPanelWrapper}
      ref={quickPanelRef}
    >
      {/* Blur layer — no transforms, so backdrop-filter works */}
      <div 
        className={`shadow-2xl ${styles.quickPanel}`}
        style={{
          position: 'absolute',
          inset: 0,
          backdropFilter: 'blur(8px) saturate(150%)',
          WebkitBackdropFilter: 'blur(8px) saturate(150%)',
          pointerEvents: 'none'
        }}
      />
      {/* Content layer — sits above the blur */}
      <div 
        className="relative z-10 text-slate-800 dark:text-white"
        style={{ padding: '1rem' }}
      >

      {/* Sliders */}
      <div className={styles.sliderRow}>
        <SliderComponent 
          Icon={BrightnessHighIcon} 
          value={brightness} 
          setValue={setBrightness} 
        />
      </div>
      <div className={styles.sliderRow}>
        <SliderComponent 
          Icon={volume === 0 ? VolumeOffIcon : VolumeUpIcon} 
          value={volume} 
          setValue={setVolume} 
        />
      </div>

      {/* Quick Settings Grid */}
      <div className={styles.gridContainer}>
        <QuickBtn 
          active={wifi} 
          onClick={toggleWIFI} 
          Icon={WifiIcon} 
          title="Wi-Fi" 
          subtitle={wifi ? "On" : "Off"} 
        />
        <QuickBtn 
          active={bluetooth} 
          onClick={toggleBluetooth} 
          Icon={BluetoothIcon} 
          title="Bluetooth" 
          subtitle={bluetooth ? "On" : "Off"} 
        />
        <QuickBtn 
          active={false} 
          onClick={() => {
            if (setLogin) setLogin(false);
            toggleQuickPanel();
          }} 
          Icon={LockIcon} 
          title="Lock Screen" 
        />
        <QuickBtn 
          active={fullscreen} 
          onClick={() => toggleFullScreen(!fullscreen)} 
          Icon={fullscreen ? FullscreenExitIcon : FullscreenIcon} 
          title="Full Screen" 
          subtitle={fullscreen ? "Exit" : "Enter"} 
        />
      </div>

      {/* Bottom circular toggles */}
      <div className={styles.bottomRow}>
        <div className="flex space-x-1">
          <div className={styles.bottomIconLeft} onClick={toggleDark}>
            {dark ? <DarkModeIcon sx={{ fontSize: 18 }} /> : <LightModeIcon sx={{ fontSize: 18 }} />}
          </div>
          <div className={styles.bottomIconLeft}><SettingsIcon sx={{ fontSize: 18 }} /></div>
        </div>
        
        <div className="flex items-center space-x-2">
          {/* Power Menu Button */}
          <div className="relative">
            <div 
              className="flex space-x-1 items-center cursor-pointer hover:opacity-70 transition-opacity p-1 rounded-md"
              onClick={(e) => {
                e.stopPropagation();
                setShowPowerMenu(!showPowerMenu);
              }}
            >
              <PowerSettingsNewIcon sx={{ fontSize: 18 }} />
              <ExpandMoreIcon sx={{ fontSize: 18 }} />
            </div>

            {/* Power Menu Popup (opens upwards from bottom row) */}
            {showPowerMenu && (
              <div className="absolute right-0 bottom-full mb-2 w-44 bg-white/95 dark:bg-[#1a1c24]/95 backdrop-blur-3xl border border-slate-200/60 dark:border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] rounded-lg py-1.5 flex flex-col z-[100] transform origin-bottom animate-in slide-in-from-bottom-2 fade-in duration-200">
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
      </div>
    </div>,
    document.body
  );
}
