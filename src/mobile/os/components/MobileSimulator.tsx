import React, { useEffect, useState } from "react";
import { OSProvider, useOS } from "../OSContext";
import { Launcher } from "../launcher/Launcher";
import { getActiveAppId } from "../taskUtils";
import { renderAppContent, getAppManifest } from "../data/appRegistry";
import { motion, AnimatePresence } from "framer-motion";

import * as TimeService from "../TimeService";

// Shade components
import SystemShade from "./SystemShade";
import TopEdgeShadeGestureCatcher from "./TopEdgeShadeGestureCatcher";
import HeadsUpNotification from "./HeadsUpNotification";
import MobileBoot from "./MobileBoot";

import { useLocation, useNavigate } from "react-router-dom";

import desktopApps from "~/shared/configs/apps";
import wallpapers from "~/shared/configs/wallpapers";

import { useSyncExternalStore } from "react";
import { useTheme } from "../ThemeContext";
import StatusBarService from "../StatusBarService";
import { QuickSettingsService } from "../QuickSettingsService";
import { BatteryCharging, BatteryMedium } from "lucide-react";
import { useStore } from "~/shared/stores";
import { SvgIcon } from "@mui/material";
import { useBattery } from "~/shared/hooks";
import { BatteryManager } from "../managers/BatteryManager";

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

function SimulatorBattery() {
  const { themeService, version } = useTheme();
  const sbState = useSyncExternalStore(StatusBarService.subscribe, StatusBarService.getState);
  const qs = useSyncExternalStore(QuickSettingsService.subscribe, QuickSettingsService.getState);
  const isDark = useStore((state) => state.dark);

  const batteryPct = Math.min(Math.max(sbState.batteryPercent, 0), 100);
  const baseSprite = themeService.getStatusBarBatterySprite();
  const lowBattery = !sbState.charging && sbState.batteryPercent < 20;

  let themeRgbaSprite: { url: string; frames: number; frameSide: number } | null = null;
  let rgbaHasBakedBolt = false;
  if (qs.batterySaverEnabled && sbState.charging) {
    themeRgbaSprite = themeService.getStatusBarBatteryVariantSprite('power_save_charge');
    if (themeRgbaSprite) rgbaHasBakedBolt = true;
    if (!themeRgbaSprite) {
      themeRgbaSprite = themeService.getStatusBarBatteryVariantSprite('power_save');
    }
  } else if (sbState.charging) {
    themeRgbaSprite = themeService.getStatusBarBatteryVariantSprite('charge');
    if (themeRgbaSprite) rgbaHasBakedBolt = true;
  } else if (qs.batterySaverEnabled) {
    themeRgbaSprite = themeService.getStatusBarBatteryVariantSprite('power_save');
  }

  const batterySprite = themeRgbaSprite ?? baseSprite;
  const useThemeRgba = themeRgbaSprite !== null;
  const batteryFallback = themeService.getStatusBarIcon('battery');
  const batteryFrames = batterySprite?.frames ?? 0;
  const batteryFrameIdx =
    batterySprite && batteryFrames > 1
      ? Math.min(Math.max(Math.floor(((batteryFrames - 1) * batteryPct) / 100), 0), batteryFrames - 1)
      : 0;

  const systemTintColor = qs.batterySaverEnabled
    ? '#F5C518'
    : sbState.charging
      ? '#22C55E'
      : lowBattery
        ? '#EF4444'
        : isDark
          ? '#FFFFFF'
          : '#000000';
  const needsBoltOverlay = sbState.charging && !rgbaHasBakedBolt;
  const batteryBoltUrl = needsBoltOverlay
    ? themeService.getStatusBarBatteryBoltOverlay()
    : null;
  const batteryBoltCoreColor = sbState.fastCharging ? 'rgba(0,0,0,0.92)' : 'rgba(0,0,0,0.78)';
  const batteryBoltHaloColor = systemTintColor;
  const shadeIconTintFilter = isDark ? 'brightness(0) invert(1)' : 'none';

  return (
    <div className="flex items-center gap-1.5 text-[13px] font-semibold leading-none">
      {qs.bluetoothEnabled && (
        <BluetoothCustomIcon style={{ fontSize: 14, color: 'currentColor' }} />
      )}
      {qs.wifiEnabled && (
        <WifiOnIcon style={{ fontSize: 14, color: 'currentColor' }} />
      )}
      <span className="mt-[1px]">{batteryPct}%</span>
      {batterySprite ? (
        <div
          key={`sim_battery_${batteryPct}_${sbState.charging ? 1 : 0}_${sbState.fastCharging ? 1 : 0}_${qs.batterySaverEnabled ? 1 : 0}_${useThemeRgba ? 'r' : 't'}_${version}`}
          className="relative w-[22px] h-[22px]"
          aria-label="battery"
        >
          {useThemeRgba ? (
            <div
              className="absolute inset-0 bg-no-repeat"
              style={{
                backgroundImage: `url(${batterySprite.url})`,
                backgroundSize: `22px ${batteryFrames * 22}px`,
                backgroundPosition: `0px ${-batteryFrameIdx * 22}px`,
              }}
            />
          ) : (
            <div
              className="absolute inset-0"
              style={{
                backgroundColor: systemTintColor,
                WebkitMaskImage: `url(${batterySprite.url})`,
                maskImage: `url(${batterySprite.url})`,
                WebkitMaskSize: `22px ${batteryFrames * 22}px`,
                maskSize: `22px ${batteryFrames * 22}px`,
                WebkitMaskPosition: `0px ${-batteryFrameIdx * 22}px`,
                maskPosition: `0px ${-batteryFrameIdx * 22}px`,
                WebkitMaskRepeat: 'no-repeat',
                maskRepeat: 'no-repeat',
              }}
            />
          )}
          {batteryBoltUrl ? (
            <>
              <div
                className="absolute inset-0"
                style={{
                  backgroundColor: batteryBoltHaloColor,
                  WebkitMaskImage: `url(${batteryBoltUrl})`,
                  maskImage: `url(${batteryBoltUrl})`,
                  WebkitMaskSize: '24px 24px',
                  maskSize: '24px 24px',
                  WebkitMaskPosition: '-1px -1px',
                  maskPosition: '-1px -1px',
                  WebkitMaskRepeat: 'no-repeat',
                  maskRepeat: 'no-repeat',
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  backgroundColor: batteryBoltCoreColor,
                  WebkitMaskImage: `url(${batteryBoltUrl})`,
                  maskImage: `url(${batteryBoltUrl})`,
                  WebkitMaskSize: '22px 22px',
                  maskSize: '22px 22px',
                  WebkitMaskRepeat: 'no-repeat',
                  maskRepeat: 'no-repeat',
                }}
                aria-label="battery-charging"
              />
            </>
          ) : null}
        </div>
      ) : batteryFallback ? (
        <img
          key={`sim_battery_${version}`}
          src={batteryFallback}
          className="w-[18px] h-[18px] object-contain"
          style={{ filter: shadeIconTintFilter }}
          alt="battery"
        />
      ) : (
        <svg width={16} height={16} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="3" y="7" width="15" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M20 9.5V14.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          {sbState.charging ? (
            <path d="M12 5L7 13H11L10 19L15 11H11L12 5Z" fill="currentColor" />
          ) : (
            <rect x="4" y="8.5" width={13 * (Math.min(Math.max(sbState.batteryPercent, 0), 100) / 100)} height="7" rx="0.5" fill="currentColor" />
          )}
        </svg>
      )}
    </div>
  );
}

function PhoneContent() {
  const { state, goHome, showRecents, launchApp } = useOS();
  const [time, setTime] = useState(TimeService.formatTime12());
  const [showSplash, setShowSplash] = useState(false);
  const realBattery = useBattery();

  useEffect(() => {
    if (realBattery.fetched) {
      const pct = Math.round(realBattery.level * 100);
      BatteryManager.setBatteryPercent(pct);
      BatteryManager.setChargingStatus(realBattery.charging, false);
    }
  }, [realBattery.level, realBattery.charging, realBattery.fetched]);

  const activeAppId = getActiveAppId(state);
  const location = useLocation();
  const navigate = useNavigate();

  const activeApp = desktopApps.find(a => a.id === activeAppId);
  const activeManifest = activeAppId ? getAppManifest(activeAppId as any) : undefined;
  const rawBgClass = activeApp?.bgClassName || "bg-white dark:bg-black";
  const bgClass = rawBgClass.replace(/dark:bg-\[#.*?\]/g, 'dark:bg-black');

  let splashIconUrl: string | undefined = undefined;
  if (activeApp?.img) {
    splashIconUrl = activeApp.img.startsWith('/') ? activeApp.img : `/${activeApp.img}`;
  } else if (activeManifest && typeof activeManifest.icon === 'string') {
    splashIconUrl = activeManifest.icon.startsWith('/') ? activeManifest.icon : `/${activeManifest.icon}`;
  }

  // OS to URL Sync
  useEffect(() => {
    const parts = location.pathname.split("/").filter(Boolean);
    const urlAppId = parts.length > 1 ? parts[1] : null;

    if (activeAppId && activeAppId !== urlAppId) {
      navigate(`/mobile/${activeAppId}`);
    } else if (!activeAppId && urlAppId) {
      navigate("/mobile");
    }
  }, [activeAppId]);

  // URL to OS Sync
  useEffect(() => {
    const parts = location.pathname.split("/").filter(Boolean);
    const urlAppId = parts.length > 1 ? parts[1] : null;

    if (urlAppId && urlAppId !== activeAppId) {
      launchApp(urlAppId);
    } else if (!urlAppId && activeAppId) {
      goHome();
    }
  }, [location.pathname]);

  useEffect(() => {
    if (activeAppId) {
      setShowSplash(true);
      const t = setTimeout(() => setShowSplash(false), 800);
      return () => clearTimeout(t);
    } else {
      setShowSplash(false);
    }
  }, [activeAppId]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(TimeService.formatTime12());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleBack = () => {
    if (typeof window !== "undefined" && (window as any).__OS__?.handleBack) {
      (window as any).__OS__.handleBack();
    }
  };

  const isDark = useStore((state) => state.dark);
  
  // If the active app forces light mode, keep status bar text black even in dark mode
  // If the active app forces dark mode, keep status bar text white even in light mode
  const isForceLightMode = activeAppId ? !!activeApp?.forceLightMode : false;
  const isForceDarkMode = activeAppId ? !!activeApp?.forceDarkMode : false;
  
  const statusBarTextClass = (isForceDarkMode || (isDark && !isForceLightMode)) ? 'text-white' : 'text-black';
  
  const renderTamilTime = (timeStr: string) => {
    const parts = timeStr.split(' ');
    if (parts.length !== 2) return <span className="tracking-tight">{timeStr}</span>;
    const [timePart, ampm] = parts;
    const tamilAmPm = ampm.toUpperCase() === 'AM' ? 'முற்பகல்' : 'பிற்பகல்';
    return (
      <span className="flex items-center gap-1.5">
        <span style={{ fontFamily: '"ElvanSans", sans-serif', fontSize: '12px', paddingBottom: '1px', letterSpacing: '0.5px' }}>{tamilAmPm}</span>
        <span className="tracking-tight">{timePart}</span>
      </span>
    );
  };

  return (
    <div data-mobile-viewport="true" className="flex-1 flex flex-col h-full overflow-hidden select-none relative">
      {/* Status Bar */}
      <div className={`absolute top-0 inset-x-0 h-9 px-6 pt-2 flex items-center justify-between text-[13px] font-semibold z-[90] select-none pointer-events-none ${statusBarTextClass}`}>
        {renderTamilTime(time)}
        <div className="flex items-center gap-1.5 transform scale-[0.85] origin-right">
          <div className="flex items-center">
            <SimulatorBattery />
          </div>
        </div>
      </div>

      {/* Main Screen Content */}
      <div className="flex-1 relative overflow-hidden">
        <div className="absolute inset-0" aria-hidden={!!activeAppId}>
          <Launcher />
        </div>
        <AnimatePresence>
          {activeAppId && (
            <motion.div 
              key="app"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1, transition: { duration: 0.25, ease: [0.2, 0, 0, 1] } }}
              exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }}
              style={{ willChange: 'auto' }}
              className={`absolute inset-0 overflow-auto pt-9 z-10 ${bgClass}`}
            >
              {renderAppContent(activeAppId)}
              
              <AnimatePresence>
                {showSplash && (
                  <motion.div 
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.3, ease: 'easeOut' } }}
                    className={`absolute inset-0 z-[100] flex flex-col items-center justify-center pt-9 ${bgClass}`}
                  >
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.4, ease: [0.2, 0, 0, 1] }}
                      className="flex flex-col items-center"
                    >
                      {splashIconUrl && (
                        <img 
                          src={splashIconUrl} 
                          className="w-20 h-20 object-contain drop-shadow-md" 
                          alt="" 
                        />
                      )}
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>



      <TopEdgeShadeGestureCatcher />
      <SystemShade />
      <HeadsUpNotification />

      {/* Screen Brightness Overlay */}
      <div 
        className="absolute inset-0 pointer-events-none z-[9999]" 
        style={{ 
          backgroundColor: 'black', 
          opacity: (1 - (useOsStateStore(s => s.settings.system.brightness) / 100)) * 0.7 
        }} 
      />
    </div>
  );
}

import { useOsStateStore } from "../OsStateStore";

export default function MobileSimulator() {
  const isDark = useOsStateStore(s => s.settings.global.darkModeEnabled);
  const [bootState, setBootState] = useState({ booting: true, sleep: false, restart: false });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    (window as any).__SIM_POWER__ = {
      sleep: () => setBootState({ booting: true, sleep: true, restart: false }),
      restart: () => setBootState({ booting: true, sleep: false, restart: true }),
      lock: () => setBootState({ booting: true, sleep: true, restart: false }),
    };
  }, []);

  const mounted = useRef(false);

  useEffect(() => {
    const globalDark = useStore.getState().dark;
    
    if (!mounted.current) {
      mounted.current = true;
      // On initial boot, make the Android OS match the system/desktop theme
      if (globalDark !== isDark) {
        useOsStateStore.setState((state) => {
          state.settings.global.darkModeEnabled = globalDark;
        });
      }
      
      if (globalDark) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      return;
    }

    if (globalDark !== isDark) {
      useStore.getState().toggleDark();
    } else {
      if (isDark) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }
  }, [isDark]);

  useEffect(() => {
    const img = new Image();
    img.src = isDark ? wallpapers.night : wallpapers.day;
    const checkReady = () => {
      if (document.fonts) {
        document.fonts.ready.then(() => setIsLoaded(true));
      } else {
        setIsLoaded(true);
      }
    };
    img.onload = checkReady;
    img.onerror = checkReady;
  }, [isDark]);

  return (
    <OSProvider>
      <div className={`w-screen h-[100dvh] flex flex-col bg-black overflow-hidden relative ${isDark ? 'dark' : ''}`} style={{ fontFamily: '"ElvanSans", sans-serif' }}>
        <PhoneContent />
        {bootState.booting && (
          <MobileBoot 
            restart={bootState.restart} 
            sleep={bootState.sleep} 
            setBooting={(b) => setBootState(prev => ({ ...prev, booting: typeof b === 'function' ? b(prev.booting) : b }))}
            isLoaded={isLoaded} 
          />
        )}
      </div>
    </OSProvider>
  );
}
