import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Slider as MuiSlider, Box, ButtonBase, SvgIcon } from "@mui/material";
import { useStore } from "~/shared/stores";
import { useClickOutside } from "~/shared/hooks";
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
  NightsStay as NightsStayIcon,
  RestartAlt as RestartAltIcon,
  Close as CloseIcon,
  MusicNote as MusicIcon,
  MusicOff as MusicOffIcon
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
import { music } from "~/shared/configs";
import "./QuickPanel.css";

const WifiOnIcon = (props: any) => (
  <SvgIcon viewBox="0 -960 960 960" {...props}>
    <path d="M409-149q-29-29-29-71t29-71q29-29 71-29t71 29q29 29 29 71t-29 71q-29 29-71 29t-71-29ZM254-346l-84-86q59-59 138.5-93.5T480-560q92 0 171.5 35T790-430l-84 84q-44-44-102-69t-124-25q-66 0-124 25t-102 69ZM84-516 0-600q92-94 215-147t265-53q142 0 265 53t215 147l-84 84q-77-77-178.5-120.5T480-680q-116 0-217.5 43.5T84-516Z" />
  </SvgIcon>
);

const BluetoothCustomIcon = (props: any) => (
  <SvgIcon viewBox="0 0 512.089 512.089" {...props}>
    <g transform="translate(0 -1)">
      <path d="M398.943,355.53l-118.182-98.485l118.182-98.485c11.165-9.304,11.165-26.453,0-35.757L259.307,6.439 c-15.158-12.632-38.172-1.853-38.172,17.879v176.542l-76.635-76.635c-9.089-9.089-23.824-9.089-32.913,0s-9.089,23.824,0,32.913 l99.907,99.907l-99.907,99.907c-9.089,9.089-9.089,23.824,0,32.913s23.824,9.089,32.913,0l76.635-76.635v176.542 c0,19.732,23.013,30.51,38.172,17.879l139.636-116.364C410.109,381.982,410.109,364.834,398.943,355.53z M267.681,74.005 l80.01,66.675l-80.01,66.675V74.005z M267.681,440.083V306.733l80.01,66.675L267.681,440.083z" />
    </g>
  </SvgIcon>
);

interface SliderProps {
  Icon: React.ElementType;
  value: number;
  setValue: (value: number) => void;
  muted?: boolean;
}

const SliderComponent = ({ Icon, value, setValue, muted }: SliderProps) => (
  <Box 
    sx={{ 
      position: 'relative', 
      display: 'flex', 
      alignItems: 'center', 
      flexGrow: 1, 
      height: '36px',
      cursor: 'pointer',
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
        top: '0',
        left: 0,
        right: 0,
        bottom: 0,
        padding: 0,
        margin: 0,
        height: '36px',
        width: '100%',
        color: 'white', // Solid white fill
        borderRadius: '18px',
        overflow: 'hidden',
        transition: 'transform 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:active': {
          transform: 'scale(1.02)',
        },
        '& .MuiSlider-thumb': { 
          opacity: 0, 
          width: '40px', 
          height: '100%', 
          cursor: 'pointer',
          '&:hover, &.Mui-focusVisible, &.Mui-active': {
            boxShadow: 'none',
          }
        },
        '& .MuiSlider-track': {
          border: 'none',
          boxShadow: 'none',
          borderRadius: '18px !important',
          height: '100%',
        },
        '& .MuiSlider-rail': {
          opacity: 1,
          backgroundColor: 'rgba(0, 0, 0, 0.15) !important', // Dark translucent track
          borderRadius: '18px !important',
          height: '100%',
        },
      }}
    />
    {/* Base Left Icon (White, visible on the grey frosted background) */}
    <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, pointerEvents: 'none', display: 'flex', alignItems: 'center', paddingLeft: '12px' }}>
      <Icon style={{ fontSize: 16, color: 'white' }} />
    </div>

    {/* Active Left Icon (Black, visible when the white fill covers it) */}
    <div style={{ 
      position: 'absolute', left: 0, top: 0, bottom: 0, right: 0, pointerEvents: 'none', 
      display: 'flex', alignItems: 'center', paddingLeft: '12px',
      clipPath: `inset(0 ${100 - value}% 0 0)`
    }}>
      <Icon style={{ fontSize: 16, color: 'black' }} />
    </div>

  </Box>
);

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
  onClick: (e?: any) => void, 
  Icon: React.ElementType,
  title: React.ReactNode, 
  subtitle?: string,
  disabled?: boolean,
  iconHasBg?: boolean
}) => (
  <ButtonBase 
    className={`quickBtn ${active ? 'quickBtnActive' : ''} ${disabled ? 'disabled' : ''}`} 
    onClick={disabled ? undefined : onClick}
    disabled={disabled}
    sx={{ 
      borderRadius: '9999px', 
      fontFamily: 'inherit', 
      justifyContent: 'flex-start',
      padding: '8px 8px 8px 8px'
    }}
  >
    <div className={`quickIconContainer ${iconHasBg ? 'hasBg' : ''}`}>
      <Icon sx={{ fontSize: iconHasBg ? 14 : 18 }} />
    </div>
    <div className="quickTextContainer" style={{ textAlign: 'left' }}>
      <span className="quickTitle">{title}</span>
      {subtitle && <span className="quickSubtitle">{subtitle}</span>}
    </div>
  </ButtonBase>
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
  const { dark, wifi, brightness, bluetooth, fullscreen, volume, muted } = useStore(
    (state) => ({
      dark: state.dark,
      wifi: state.wifi,
      brightness: state.brightness,
      bluetooth: state.bluetooth,
      fullscreen: state.fullscreen,
      volume: state.volume,
      muted: state.muted
    })
  );
  
  const { toggleWIFI, toggleBluetooth, toggleDark, toggleFullScreen, toggleMute } =
    useStore((state) => ({
      toggleWIFI: state.toggleWIFI,
      toggleBluetooth: state.toggleBluetooth,
      toggleDark: state.toggleDark,
      toggleFullScreen: state.toggleFullScreen,
      toggleMute: state.toggleMute
    }));

  useClickOutside(quickPanelRef, toggleQuickPanel, [btnRef]);


  return (
    <div
      className="text-slate-800 dark:text-white quickPanel"
      style={{ 
        position: 'fixed', 
        top: '2.5rem', 
        right: '0.5rem',
        zIndex: 9999
      }}
      ref={quickPanelRef}
    >
      {showPowerMenu ? (
        /* Power Menu Active State: individual pill buttons */
        <>
          <QuickBtn 
            active={false} 
            onClick={() => {
              if (setLogin) setLogin(false);
              toggleQuickPanel();
              setShowPowerMenu(false);
            }} 
            Icon={LockIcon} 
            title="Lock Screen" 
            subtitle="Lock the screen"
          />
          <QuickBtn 
            active={false} 
            onClick={(e) => { setShowPowerMenu(false); if (sleepMac) sleepMac(e); }} 
            Icon={NightsStayIcon} 
            title="Sleep" 
            subtitle="Put the system to sleep"
          />

          <QuickBtn 
            active={false} 
            onClick={(e) => { setShowPowerMenu(false); if (restartMac) restartMac(e); }} 
            Icon={RestartAltIcon} 
            title="Restart" 
            subtitle="Reboot the system"
          />
          <QuickBtn 
            active={false} 
            onClick={() => setShowPowerMenu(false)} 
            Icon={CloseIcon} 
            title="Cancel" 
            subtitle="Go back"
          />
        </>
      ) : (
        <>
          {/* Top Connectivity Grid */}
          <div className="gridContainer">
            <QuickBtn 
              active={wifi} 
              onClick={toggleWIFI} 
              Icon={WifiOnIcon} 
              title="Wi-Fi" 
              subtitle={wifi ? "Elvan" : "Off"} 
            />
            <QuickBtn 
              active={bluetooth} 
              onClick={toggleBluetooth} 
              Icon={BluetoothCustomIcon} 
              title="Bluetooth" 
              subtitle={bluetooth ? "On" : "Off"} 
            />
          </div>

          {/* Sliders Group */}
          <div className="sliderGroupWrapper">
            {/* Brightness Row */}
            <div className="sliderRowInner">
              <div className="sliderTrackWrapper">
                <SliderComponent Icon={IoSunny} value={brightness} setValue={setBrightness} />
              </div>
              <div 
                className={`sliderActionBtn ${dark ? 'darkActive' : 'lightActive'}`} 
                onClick={toggleDark}
              >
                <IoMoon className="text-lg" />
              </div>
            </div>
            
            {/* Volume Row */}
            <div className="sliderRowInner">
              <div className="sliderTrackWrapper">
                <SliderComponent Icon={muted || volume === 0 ? MusicOffIcon : MusicIcon} value={volume} setValue={setVolume} />
              </div>
              <div 
                className={`sliderActionBtn ${muted || volume === 0 ? 'darkActive' : 'lightActive'}`} 
                onClick={toggleMute}
              >
                {muted || volume === 0 ? <IoVolumeMute className="text-lg" /> : <IoVolumeHigh className="text-lg" />}
              </div>
            </div>
          </div>

          {/* System Controls Grid */}
          <div className="gridContainer">
            <QuickBtn 
              active={fullscreen} 
              onClick={() => toggleFullScreen(!fullscreen)} 
              Icon={fullscreen ? FullscreenExitIcon : FullscreenIcon} 
              title={<>Full<br/>Screen</>}
            />
            <div className="relative">
              <ButtonBase 
                className="quickBtn" 
                onClick={(e) => {
                  e.stopPropagation();
                  setShowPowerMenu(!showPowerMenu);
                }}
                sx={{ 
                  borderRadius: '9999px', 
                  fontFamily: 'inherit', 
                  justifyContent: 'flex-start',
                  padding: '8px 8px 8px 8px',
                  width: '100%'
                }}
              >
                <div className="quickIconContainer">
                  <PowerSettingsNewIcon sx={{ fontSize: 18 }} />
                </div>
                <div className="quickTextContainer" style={{ textAlign: 'left' }}>
                  <span className="quickTitle">Power</span>
                </div>
              </ButtonBase>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
