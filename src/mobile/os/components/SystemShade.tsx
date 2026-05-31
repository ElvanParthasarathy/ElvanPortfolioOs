import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { SIMULATOR_CONFIG } from '../data';
const { statusBarHeight, zIndexSystemShade, transitionDuration } = SIMULATOR_CONFIG.framework;
import { useOS } from '../OSContext';
import { useOsStateStore } from '../OsStateStore';
import { useTheme } from '../ThemeContext';
import * as TimeService from '../TimeService';
import { SystemShadeService } from '../SystemShadeService';
import { NotificationService } from '../NotificationService';
import { QuickSettingsService } from '../QuickSettingsService';
import StatusBarService from '../StatusBarService';
import type {
  OSNotification,
  OSNotificationSnapshot,
  QuickSettingsState,
  ShadePanelKind,
  SystemShadeSnapshot,
} from '../types';
import { getAppManifest } from '../data/appRegistry';
import { AppIcon } from './AppIcon';
import { PendingIntent } from '../PendingIntent';
import { useLocale, type Locale } from '../locale';
import {
  getShadeDragOffset,
  getShadeSwipeTarget,
  getShadeWheelOffset,
  getShadeWheelTarget,
  SHADE_SWITCH_DOMINANCE,
  shouldIgnoreShadePanelGestureStart,
} from './systemShadeGestures';
import {
  Bell,
  BellOff,
  BatteryCharging,
  Bluetooth,
  Cast,
  Eye,
  Image as ImageIcon,
  Lock,
  MapPin,
  Moon,
  Plane,
  Play,
  Scissors,
  Settings,
  Signal,
  SkipBack,
  SkipForward,
  Sun,
  Ticket,
  Volume2,
  Wifi,
  BatteryMedium,
  Zap,
  RefreshCcw,
  Flashlight,
  Smartphone,
  LayoutDashboard,
  Home,
  Power,
  Pen,
  VolumeX,
} from 'lucide-react';
import { Slider as MuiSlider, Box, ButtonBase, SvgIcon } from "@mui/material";
import { 
  Fullscreen as FullscreenIcon, 
  FullscreenExit as FullscreenExitIcon, 
  PowerSettingsNew as PowerSettingsNewIcon,
  MusicNote as MusicIcon,
  MusicOff as MusicOffIcon,
  Lock as MuiLockIcon,
  NightsStay as NightsStayIcon,
  RestartAlt as RestartAltIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import { 
  IoMoon, 
  IoSunny, 
  IoVolumeHigh,
  IoVolumeMute
} from "react-icons/io5";
import "./SystemShade.css";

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

const QuickBtn = ({ 
  active, 
  onClick, 
  Icon, 
  title, 
  subtitle,
  disabled = false,
  iconHasBg = false,
  size = 'normal'
}: { 
  active: boolean, 
  onClick: (e?: any) => void, 
  Icon: React.ElementType,
  title: React.ReactNode, 
  subtitle?: string,
  disabled?: boolean,
  iconHasBg?: boolean,
  size?: 'normal' | 'large'
}) => (
  <ButtonBase 
    className={`mobile-quickBtn ${active ? 'mobile-quickBtnActive' : ''} ${disabled ? 'disabled' : ''} ${size === 'large' ? 'mobile-quickBtnLarge' : ''}`} 
    onClick={disabled ? undefined : onClick}
    disabled={disabled}
    sx={{ 
      borderRadius: '9999px', 
      fontFamily: 'inherit', 
      justifyContent: 'flex-start',
      padding: size === 'large' ? '12px' : '8px',
      width: '100%'
    }}
  >
    <div className={`mobile-quickIconContainer ${iconHasBg ? 'hasBg' : ''}`}>
      <Icon sx={{ fontSize: iconHasBg ? 14 : (size === 'large' ? 24 : 18) }} />
    </div>
    <div className="mobile-quickTextContainer" style={{ textAlign: 'left' }}>
      <span className="mobile-quickTitle">{title}</span>
      {subtitle && <span className="mobile-quickSubtitle">{subtitle}</span>}
    </div>
  </ButtonBase>
);

function formatShadeDate(d: Date, locale: Locale): string {
  if (locale === 'en') {
    return TimeService.formatDateTimeForLocale(d, {
      month: 'short',
      day: 'numeric',
      weekday: 'short',
    });
  }
  const m = d.getMonth() + 1;
  const day = d.getDate();
  const week = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()];
  return `${m}月${day}日 ${week}`;
}

function formatHM(ts: number, locale: Locale): string {
  try {
    const d = TimeService.fromTimestamp(ts);
    return d.toLocaleTimeString(locale === 'en' ? 'en-US' : 'zh-CN', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function BackgroundBlur() {
  // Match system control-center: blurred wallpaper + dark veil.
  return {
    backdropFilter: 'blur(22px)',
    background:
      'radial-gradient(1200px 700px at 20% 15%, rgba(255,255,255,0.10), rgba(255,255,255,0.00) 55%), linear-gradient(180deg, rgba(40,50,70,0.62), rgba(35,45,65,0.62))',
  } as React.CSSProperties;
}

const connectivityTileBaseClassName =
  'h-[72px] rounded-[22px] px-5 flex items-center justify-between shadow-sm active:scale-[0.99] transition-transform';
const connectivityTileActiveClassName = `${connectivityTileBaseClassName} bg-white/95`;
const connectivityTileInactiveClassName =
  `${connectivityTileBaseClassName} bg-black/25 backdrop-blur-2xl border border-white/10`;
const connectivityIconSlotClassName = 'w-[26px] h-[26px] shrink-0 flex items-center justify-center';

type ConnectivityTileVisual = {
  tileClassName: string;
  iconSlotClassName: string;
  title: string;
  subtitle: string;
  iconClassName: string;
  titleClassName: string;
  subtitleClassName: string;
};

function shadeText(locale: Locale, zh: string, en: string): string {
  return locale === 'en' ? en : zh;
}

function cleanTileLabel(value: string | undefined): string {
  return typeof value === 'string' ? value.trim() : '';
}

function getWifiTileVisual(enabled: boolean, ssid: string | undefined, locale: Locale): ConnectivityTileVisual {
  if (!enabled) {
    return {
      tileClassName: connectivityTileInactiveClassName,
      iconSlotClassName: connectivityIconSlotClassName,
      title: shadeText(locale, 'WLAN', 'WLAN'),
      subtitle: shadeText(locale, '已关闭', 'Off'),
      iconClassName: 'text-white/85',
      titleClassName: 'text-white/85',
      subtitleClassName: 'text-white/50',
    };
  }

  return {
    tileClassName: connectivityTileActiveClassName,
    iconSlotClassName: connectivityIconSlotClassName,
    title: cleanTileLabel(ssid) || shadeText(locale, 'WLAN', 'WLAN'),
    subtitle: shadeText(locale, '已连接', 'Connected'),
    iconClassName: 'text-blue-500',
    titleClassName: 'text-black/90',
    subtitleClassName: 'text-black/45',
  };
}
function getBluetoothTileVisual(enabled: boolean, locale: Locale): ConnectivityTileVisual {
  if (!enabled) {
    return {
      tileClassName: connectivityTileInactiveClassName,
      iconSlotClassName: connectivityIconSlotClassName,
      title: shadeText(locale, '蓝牙', 'Bluetooth'),
      subtitle: shadeText(locale, '已关闭', 'Off'),
      iconClassName: 'text-white/85',
      titleClassName: 'text-white/85',
      subtitleClassName: 'text-white/50',
    };
  }

  return {
    tileClassName: connectivityTileActiveClassName,
    iconSlotClassName: connectivityIconSlotClassName,
    title: shadeText(locale, '蓝牙', 'Bluetooth'),
    subtitle: shadeText(locale, '已开启', 'On'),
    iconClassName: 'text-blue-500',
    titleClassName: 'text-black/90',
    subtitleClassName: 'text-black/45',
  };
}

const ScrollingTileText: React.FC<{
  text: string;
  className: string;
}> = ({ text, className }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [scrollDistance, setScrollDistance] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    const textEl = textRef.current;
    if (!container || !textEl) return;

    const measure = () => {
      const distance = textEl.scrollWidth - container.clientWidth;
      setScrollDistance(distance > 1 ? textEl.scrollWidth + 24 : 0);
    };

    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }

    const ro = new ResizeObserver(measure);
    ro.observe(container);
    ro.observe(textEl);
    return () => ro.disconnect();
  }, [text]);

  const isScrolling = scrollDistance > 0;
  const animationDuration = `${Math.max(7, Math.min(14, scrollDistance / 14))}s`;
  const marqueeStyle = isScrolling
    ? ({
      '--system-shade-title-scroll': `-${scrollDistance}px`,
      animation: `system-shade-title-marquee ${animationDuration} linear infinite`,
    } as React.CSSProperties)
    : undefined;

  return (
    <div
      ref={containerRef}
      className={`relative min-w-0 max-w-full overflow-hidden whitespace-nowrap text-left text-[16px] font-medium ${className}`}
      aria-label={text}
    >
      <span className={isScrolling ? 'inline-flex w-max' : 'block'} style={marqueeStyle}>
        <span ref={textRef} className="block">{text}</span>
        {isScrolling ? <span className="block pl-6">{text}</span> : null}
      </span>
      <style>{`
        @keyframes system-shade-title-marquee {
          0%, 12% { transform: translateX(0); }
          88%, 100% { transform: translateX(var(--system-shade-title-scroll)); }
        }
      `}</style>
    </div>
  );
};

const NotificationCenterPanel: React.FC<{
  snapshot: OSNotificationSnapshot;
  onClose: () => void;
  onOpenNotification: (it: OSNotification) => void;
  withBackground?: boolean;
}> = ({ snapshot, onClose, onOpenNotification, withBackground = true }) => {
  const locale = useLocale();
  const now = useMemo(() => TimeService.getDate(), [snapshot.items.length, snapshot.unreadCount]);
  const timeText = useMemo(() => `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`, [now]);
  const dateText = useMemo(() => formatShadeDate(now, locale), [locale, now]);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Dynamically toggle touch-action on the scroll container so that
  // swipe-up-to-close works in touch mode when the list is at the top.
  // When scrollTop===0, set touch-action:none so the browser won't steal
  // the upward swipe for native scrolling; otherwise allow pan-y for normal scroll.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const sync = () => {
      el.style.touchAction = el.scrollTop <= 1 ? 'none' : 'pan-y';
    };
    sync();
    el.addEventListener('scroll', sync, { passive: true });
    return () => el.removeEventListener('scroll', sync);
  }, [snapshot.items.length]);

  return (
    <div
      className="h-full w-full text-white flex flex-col"
      data-status-bar-foreground="light"
      style={withBackground ? BackgroundBlur() : undefined}
    >
      <div className="shrink-0 px-6" style={{ paddingTop: statusBarHeight + 18 }}>
        <div className="flex items-start justify-between">
          <div>
            <div className="text-[64px] leading-none font-light text-white">{timeText}</div>
            <div className="mt-1 text-[15px] text-white/75">{dateText}</div>
          </div>
          <div className="relative w-10 h-10 rounded-full bg-white/10 backdrop-blur-xl flex items-center justify-center">
            <Bell size={20} className="text-white/85" />
            {snapshot.unreadCount > 0 && (
              <div className="absolute right-[10px] top-[10px] w-1.5 h-1.5 rounded-full bg-white/85" />
            )}
          </div>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="mt-10 px-6 pb-10 min-h-0 flex-1 overflow-y-auto no-scrollbar"
        data-shade-scroll="true"
      >
        {snapshot.items.length === 0 ? (
          <div className="h-full w-full flex items-center justify-center text-white/35 text-[16px]">
            {locale === 'en' ? 'No notifications' : '暂无通知消息'}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-3">
              <div className="text-[13px] text-white/55">{locale === 'en' ? `Unread ${snapshot.unreadCount}` : `未读 ${snapshot.unreadCount}`}</div>
              <button
                type="button"
                className="text-[13px] text-white/70 active:text-white/90"
                onClick={() => {
                  NotificationService.clearAll();
                  // If clearing leaves empty, match system by staying on the empty page.
                }}
              >
                {locale === 'en' ? 'Clear all' : '清除全部'}
              </button>
            </div>
            <div className="flex flex-col gap-3">
              {snapshot.items.map(it => (
                <div
                  key={it.id}
                  className="bg-black/25 backdrop-blur-2xl border border-white/10 rounded-2xl px-4 py-3 shadow-sm active:scale-[0.99] transition-transform"
                  onClick={() => onOpenNotification(it)}
                  role="button"
                  tabIndex={0}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {it.appId ? (() => {
                        const manifest = getAppManifest(it.appId);
                        return manifest ? (
                          <AppIcon manifest={manifest} size={40} radius={12} showShadow={false} />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                            <Bell size={18} className="text-white/75" />
                          </div>
                        );
                      })() : (
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                          <Bell size={18} className="text-white/75" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          {!it.read && <div className="w-2 h-2 rounded-full bg-blue-400" />}
                          <div className="text-[14px] font-medium text-white/90 truncate">
                            {it.title}
                          </div>
                        </div>
                        {it.body && (
                          <div className="mt-0.5 text-[13px] text-white/60 truncate">
                            {it.body}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-[12px] text-white/45 shrink-0">
                      {formatHM(it.timestamp, locale)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const NfcGlyph: React.FC<{ active: boolean }> = ({ active }) => (
  <span className={`text-[18px] font-semibold ${active ? 'text-blue-500' : 'text-blue-300'}`}>N</span>
);



interface SliderProps {
  Icon: React.ElementType;
  value: number;
  setValue: (value: number) => void;
  muted?: boolean;
}

const SliderComponent = ({ Icon, value, setValue, muted }: SliderProps) => {
  const percent = ((value - 1) / 99) * 100;
  
  return (
    <Box 
      sx={{ 
        position: 'relative', 
        display: 'flex', 
        alignItems: 'center', 
        flexGrow: 1, 
        height: '60px',
        cursor: 'pointer',
        borderRadius: '30px',
        transform: 'translateZ(0)',
        padding: '6px',
      }}
    >
      {/* Inner Track Container */}
      <div style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        borderRadius: '24px',
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 2,
        backgroundColor: 'rgba(0, 0, 0, 0.15)',
      }}>
        {/* Background Icon (Grey/Dark) */}
        <div style={{ 
          position: 'absolute', left: 0, top: 0, bottom: 0, 
          display: 'flex', alignItems: 'center', paddingLeft: '14px', zIndex: 1 
        }}>
          <Icon style={{ fontSize: 20, color: 'rgba(255,255,255,0.7)' }} />
        </div>

        {/* The Filled Track */}
        <div style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 0,
          width: `${percent}%`,
          backgroundColor: 'white',
          zIndex: 2,
        }} />

        {/* The Custom Thumb */}
        <div style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: `calc(${percent}% - 24px)`,
          width: '48px',
          height: '48px',
          backgroundColor: 'white',
          borderRadius: '50%',
          zIndex: 3,
        }} />

        {/* Foreground Icon (Black, only visible over the white track) */}
        <div style={{ 
          position: 'absolute', left: 0, top: 0, bottom: 0, right: 0, 
          display: 'flex', alignItems: 'center', paddingLeft: '14px',
          clipPath: `inset(0 ${100 - percent}% 0 0)`,
          zIndex: 4
        }}>
          <Icon style={{ fontSize: 20, color: 'black' }} />
        </div>
      </div>

      {/* Invisible MUI Slider for interaction */}
      <MuiSlider
        min={1}
        max={100}
        value={value}
        onChange={(_, v) => setValue(v as number)}
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          padding: 0,
          margin: 0,
          height: '60px',
          width: '100%',
          opacity: 0,
          zIndex: 5,
        }}
      />
    </Box>
  );
};

const ControlCenterPanel: React.FC<{
  qs: QuickSettingsState;
  wifiSsid?: string;
  brightness: number;
  volume: number;
  onClose: () => void;
  onToggle: (key: keyof QuickSettingsState) => void;
  onSetBrightness: (v: number) => void;
  onSetVolume: (v: number) => void;
  withBackground?: boolean;
}> = ({ qs, wifiSsid, brightness, volume, onClose, onToggle, onSetBrightness, onSetVolume, withBackground = true }) => {
  const locale = useLocale();
  const get12HrTime = () => {
    const d = TimeService.getDate();
    let hours = d.getHours();
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours.toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  };

  const [timeStr, setTimeStr] = useState(get12HrTime());
  const [dateStr, setDateStr] = useState(`${TimeService.getDayOfWeek()}, ${TimeService.formatDate()}`);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeStr(get12HrTime());
      setDateStr(`${TimeService.getDayOfWeek()}, ${TimeService.formatDate()}`);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showPowerMenu, setShowPowerMenu] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  const { themeService, version } = useTheme();
  const sbState = useSyncExternalStore(StatusBarService.subscribe, StatusBarService.getState);
  const batteryPct = Math.min(Math.max(sbState.batteryPercent, 0), 100);
  const shadeIconTintFilter = 'brightness(0) invert(1)';
  const shadeStatusIconClassName = 'w-[14px] h-[14px] object-contain';
  const wifiVisible = qs.wifiEnabled;
  const btVisible = qs.bluetoothEnabled;
  const airplaneMode = qs.airplaneModeEnabled;
  const noSim = sbState.noSim;
  const signalVisible = !airplaneMode && !noSim;
  const nfcUrl = qs.nfcEnabled ? themeService.getStatusBarIcon('nfc') : null;
  const btUrl = btVisible ? themeService.getStatusBarIcon('bluetooth') : null;
  const airplaneUrl = airplaneMode ? themeService.getStatusBarIcon('airplane') : null;
  const noSimUrl = !airplaneMode && noSim
    ? themeService.getStatusBarIcon('no_sim') || themeService.getStatusBarIcon('signal_null')
    : null;
  const signalUrl = signalVisible ? themeService.getStatusBarSignalIcon(sbState.signalLevel) : null;
  const dataTypeVisible =
    signalVisible && qs.mobileDataEnabled && sbState.mobileDataType !== 'none';
  const dataTypeUrl = dataTypeVisible ? themeService.getStatusBarDataTypeIcon(sbState.mobileDataType) : null;
  const wifiUrl = wifiVisible ? themeService.getStatusBarWifiIcon(sbState.wifiLevel) : null;
  // Theme-first / system-fallback (mirrors SystemShell logic):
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
  // System-tint color used when no theme variant matches.
  const systemTintColor = qs.batterySaverEnabled
    ? '#F5C518'
    : sbState.charging
      ? '#22C55E'
      : lowBattery
        ? '#EF4444'
        : '#FFFFFF';
  const needsBoltOverlay = sbState.charging && !rgbaHasBakedBolt;
  const batteryBoltUrl = needsBoltOverlay
    ? themeService.getStatusBarBatteryBoltOverlay()
    : null;
  const batteryBoltCoreColor = sbState.fastCharging ? 'rgba(0,0,0,0.92)' : 'rgba(0,0,0,0.78)';
  const batteryBoltHaloColor = systemTintColor;
  const now = useMemo(() => TimeService.getDate(), [qs]);
  const dateText = useMemo(() => formatShadeDate(now, locale), [locale, now]);
  const shadeText = useMemo(() => ({
    connected: locale === 'en' ? 'Connected' : '已连接',
    off: locale === 'en' ? 'Off' : '已关闭',
    on: locale === 'en' ? 'On' : '已开启',
    mobileData: locale === 'en' ? 'Mobile data' : '移动数据',
    bluetooth: locale === 'en' ? 'Bluetooth' : '蓝牙',
    airplane: locale === 'en' ? 'Airplane mode' : '飞行模式',
    silent: locale === 'en' ? 'Silent' : '静音',
    flashlight: locale === 'en' ? 'Flashlight' : '手电筒',
    screenshot: locale === 'en' ? 'Screenshot' : '截屏',
    screenshotDone: locale === 'en' ? 'Screenshot simulated' : '已模拟截屏',
    screenshotHint: locale === 'en' ? '(Control Center demo)' : '（控制中心示意）',
    batterySaver: locale === 'en' ? 'Battery saver' : '省电模式',
    cast: locale === 'en' ? 'Cast' : '投屏',
    rotationLock: locale === 'en' ? 'Rotation lock' : '旋转锁定',
    gallery: locale === 'en' ? 'Gallery' : '相册',
    settings: locale === 'en' ? 'Settings' : '设置',
    display: locale === 'en' ? 'Display' : '显示',
    pass: locale === 'en' ? 'Cards' : '票证',
    passHint: locale === 'en' ? '(Placeholder)' : '（占位）',
    eyeComfort: locale === 'en' ? 'Eye comfort' : '护眼',
    location: locale === 'en' ? 'Location' : '定位',
    darkMode: locale === 'en' ? 'Dark mode' : '深色',
    noMedia: locale === 'en' ? 'Nothing playing' : '暂无播放',
    edit: locale === 'en' ? 'Edit' : '编辑',
    carrier: locale === 'en' ? 'China Unicom' : '中国联通',
    carrierHd: locale === 'en' ? 'China Telecom HD | China Unicom HD' : '中国电信HD | 中国联通HD',
    mediaTitle: locale === 'en' ? 'Last played song...' : 'கடைசி பாட...',
    mediaOutput: locale === 'en' ? 'Media output' : 'ஊடக வெளியீடு',
    nearbyShare: locale === 'en' ? 'Nearby Share' : 'அருகாமையில்',
    deviceControl: locale === 'en' ? 'Device control' : 'சாதன கட்டுப்பாடு',
    smartView: locale === 'en' ? 'Smart View' : 'Smart View',
    home: locale === 'en' ? 'Home' : 'இல்லம்',
  }), [locale]);

  const getTileStyle = (active: boolean, className: string): { className: string; style?: React.CSSProperties } => {
    const bg = themeService.getShadeTileBackground(active ? 'active' : 'inactive');
    if (!bg) return { className };
    return {
      className: className
        .replace('bg-white/95', 'bg-transparent')
        .replace('bg-black/25', 'bg-transparent'),
      style: { backgroundImage: `url(${bg})`, backgroundSize: '100% 100%', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' },
    };
  };





  return (
    <div className={`flex flex-col h-full w-full text-white ${qs.darkModeEnabled ? 'dark' : ''}`} data-status-bar-foreground="light" style={withBackground ? BackgroundBlur() : undefined}>
      <div className="px-6" style={{ paddingTop: statusBarHeight + 4 }}>
        <div className="flex justify-between items-end mb-6">
          <div className="text-[13px] text-white/90 font-medium tracking-wide">
            Jaiprakash's Portfolio
          </div>
          <div className="flex items-center gap-1.5 text-white/85 text-[12px] leading-none">
            {nfcUrl ? (
              <img
                key={`shade_nfc_${version}`}
                src={nfcUrl}
                className={shadeStatusIconClassName}
                style={{ filter: shadeIconTintFilter }}
                alt="nfc"
              />
            ) : null}
            {btVisible ? (
              <BluetoothCustomIcon style={{ fontSize: 13, color: 'currentColor' }} />
            ) : null}
            {airplaneMode ? (
              airplaneUrl ? (
                <img
                  key={`shade_airplane_${version}`}
                  src={airplaneUrl}
                  className={shadeStatusIconClassName}
                  style={{ filter: shadeIconTintFilter }}
                  alt="airplane"
                />
              ) : (
                <Plane size={14} />
              )
            ) : null}

            {wifiVisible ? (
              <WifiOnIcon style={{ fontSize: 13, color: 'currentColor' }} />
            ) : null}
            <div className="flex items-center gap-1 text-white/90">
              <span className="text-[11px] leading-none font-medium">{batteryPct}</span>
              {batterySprite ? (
                <div
                  key={`shade_battery_${batteryPct}_${sbState.charging ? 1 : 0}_${sbState.fastCharging ? 1 : 0}_${qs.batterySaverEnabled ? 1 : 0}_${useThemeRgba ? 'r' : 't'}_${version}`}
                  className="relative w-[18px] h-[18px]"
                  aria-label="battery"
                >
                  {useThemeRgba ? (
                    <div
                      className="absolute inset-0 bg-no-repeat"
                      style={{
                        backgroundImage: `url(${batterySprite.url})`,
                        backgroundSize: `18px ${batteryFrames * 18}px`,
                        backgroundPosition: `0px ${-batteryFrameIdx * 18}px`,
                      }}
                    />
                  ) : (
                    <div
                      className="absolute inset-0"
                      style={{
                        backgroundColor: systemTintColor,
                        WebkitMaskImage: `url(${batterySprite.url})`,
                        maskImage: `url(${batterySprite.url})`,
                        WebkitMaskSize: `18px ${batteryFrames * 18}px`,
                        maskSize: `18px ${batteryFrames * 18}px`,
                        WebkitMaskPosition: `0px ${-batteryFrameIdx * 18}px`,
                        maskPosition: `0px ${-batteryFrameIdx * 18}px`,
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
                          WebkitMaskSize: '20px 20px',
                          maskSize: '20px 20px',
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
                          WebkitMaskSize: '18px 18px',
                          maskSize: '18px 18px',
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
                  key={`shade_battery_${version}`}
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
          </div>
        </div>
      </div>

      <div className="mt-auto px-6 pb-28">
        
        {showPowerMenu ? (
          <div 
            className="absolute inset-0 flex flex-col items-center justify-center z-50"
            style={{ animation: 'fadeInSlide 0.25s cubic-bezier(0.4, 0, 0.2, 1)' }}
          >
            <div className="flex justify-center gap-6 w-full px-4">
              <div className="flex flex-col items-center gap-3 w-20">
                <button 
                  onClick={() => {
                    setShowPowerMenu(false);
                    onClose();
                    if ((window as any).__SIM_POWER__) (window as any).__SIM_POWER__.sleep();
                  }}
                  className="w-[72px] h-[72px] rounded-full flex items-center justify-center bg-[rgba(0,0,0,0.35)] hover:bg-[rgba(0,0,0,0.45)] active:bg-[rgba(0,0,0,0.55)] active:scale-95 text-white transition-all duration-150 shadow-lg"
                >
                  <NightsStayIcon sx={{ fontSize: 32 }} />
                </button>
                <span className="text-white/95 text-[14px] font-semibold tracking-wide">Sleep</span>
              </div>
              <div className="flex flex-col items-center gap-3 w-20">
                <button 
                  onClick={() => {
                    setShowPowerMenu(false);
                    onClose();
                    if ((window as any).__SIM_POWER__) (window as any).__SIM_POWER__.restart();
                  }}
                  className="w-[72px] h-[72px] rounded-full flex items-center justify-center bg-[rgba(0,0,0,0.35)] hover:bg-[rgba(0,0,0,0.45)] active:bg-[rgba(0,0,0,0.55)] active:scale-95 text-white transition-all duration-150 shadow-lg"
                >
                  <RestartAltIcon sx={{ fontSize: 32 }} />
                </button>
                <span className="text-white/95 text-[14px] font-semibold tracking-wide">Restart</span>
              </div>
              <div className="flex flex-col items-center gap-3 w-20">
                <button 
                  onClick={() => setShowPowerMenu(false)}
                  className="w-[72px] h-[72px] rounded-full flex items-center justify-center bg-[rgba(0,0,0,0.35)] hover:bg-[rgba(0,0,0,0.45)] active:bg-[rgba(0,0,0,0.55)] active:scale-95 text-white transition-all duration-150 shadow-lg"
                >
                  <CloseIcon sx={{ fontSize: 32 }} />
                </button>
                <span className="text-white/95 text-[14px] font-semibold tracking-wide">Cancel</span>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Clock & Date Header */}
            <div className="flex flex-col items-center justify-center px-1 mb-8 text-center">
              <span className="text-[54px] font-light tracking-tight text-white/95 leading-none">
                {timeStr}
              </span>
              <span className="text-[12px] font-semibold text-white/50 mt-3 tracking-wider">
                {dateStr}
              </span>
            </div>

            {/* Music Player Pill Widget */}
            <ButtonBase className="mobile-quickBtn !w-full !rounded-full !flex !items-center !justify-between !px-3 !py-2.5 mb-4 !h-auto">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white ${qs.darkModeEnabled ? 'bg-[rgba(0,0,0,0.45)]' : 'bg-[rgba(0,0,0,0.35)]'}`}>
                  <MusicIcon sx={{ fontSize: 20 }} />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[14px] font-medium text-white leading-tight">Not Playing</span>
                </div>
              </div>
              <div className="flex items-center gap-2 pr-2">
                <div className="rounded-full p-2 opacity-50 cursor-not-allowed">
                  <Play className="w-5 h-5 text-white fill-current" />
                </div>
              </div>
            </ButtonBase>

            {/* Connectivity Tiles */}
            <div className="mobile-gridContainer mt-3">
              <QuickBtn 
                size="large"
                active={qs.wifiEnabled} 
                onClick={() => onToggle('wifiEnabled')} 
                Icon={WifiOnIcon} 
                title="Wi-Fi" 
                subtitle={qs.wifiEnabled ? cleanTileLabel(wifiSsid) || 'WLAN' : shadeText.off} 
              />
              <QuickBtn 
                size="large"
                active={qs.bluetoothEnabled} 
                onClick={() => onToggle('bluetoothEnabled')} 
                Icon={BluetoothCustomIcon} 
                title={shadeText.bluetooth} 
                subtitle={qs.bluetoothEnabled ? 'On' : shadeText.off} 
              />
            </div>

            {/* Sliders */}
            <div className="mobile-sliderGroupWrapper mt-3">
              <div className="mobile-sliderRowInner">
                <div className="mobile-sliderTrackWrapper">
                  <SliderComponent
                    value={brightness}
                    setValue={onSetBrightness}
                    Icon={IoSunny}
                  />
                </div>
                <div 
                  className={`mobile-sliderActionBtn ${qs.darkModeEnabled ? 'darkActive' : 'lightActive'}`} 
                  onClick={() => onToggle('darkModeEnabled')}
                >
                  <IoMoon className="text-[22px]" />
                </div>
              </div>
              
              <div className="mobile-sliderRowInner">
                <div className="mobile-sliderTrackWrapper">
                  <SliderComponent
                    value={volume}
                    setValue={onSetVolume}
                    Icon={qs.doNotDisturbEnabled || volume === 0 ? MusicOffIcon : MusicIcon}
                  />
                </div>
                <div 
                  className={`mobile-sliderActionBtn ${qs.doNotDisturbEnabled || volume === 0 ? 'darkActive' : 'lightActive'}`} 
                  onClick={() => onToggle('doNotDisturbEnabled')}
                >
                  {qs.doNotDisturbEnabled || volume === 0 ? <IoVolumeMute className="text-[22px]" /> : <IoVolumeHigh className="text-[22px]" />}
                </div>
              </div>
            </div>

            {/* Bottom Action Tiles Row 1 */}
            <div className="mobile-gridContainer mt-3">
              <QuickBtn 
                size="large"
                active={isFullscreen}
                onClick={toggleFullScreen}
                Icon={isFullscreen ? FullscreenExitIcon : FullscreenIcon}
                title={shadeText.connected ? "Full Screen" : "Full Screen"}
                subtitle={isFullscreen ? (locale === 'en' ? 'Exit' : '退出') : (locale === 'en' ? 'Enter' : '进入')}
              />
              <QuickBtn 
                size="large"
                active={false}
                onClick={() => setShowPowerMenu(true)}
                Icon={PowerSettingsNewIcon}
                title="Power"
              />
            </div>
          </>
        )}

      </div>
    </div>
  );
};

export const SystemShade: React.FC = () => {
  const { launchApp, setBrightness, setVolume } = useOS();
  const brightness = useOsStateStore(s => s.settings.system.brightness);
  const volume = useOsStateStore(s => s.settings.system.mediaVolume);
  const wifiSsid = useOsStateStore(s => s.hardware.wifi.connectedSsid);

  const [shade, setShade] = useState<SystemShadeSnapshot>(SystemShadeService.getState());
  const [notif, setNotif] = useState<OSNotificationSnapshot>(NotificationService.getState());
  const [qs, setQs] = useState<QuickSettingsState>(QuickSettingsService.getState());

  useEffect(() => SystemShadeService.subscribe(setShade), []);
  useEffect(() => NotificationService.subscribe(setNotif), []);
  useEffect(() => QuickSettingsService.subscribe(setQs), []);

  // ESC closes shade (desktop convenience)
  useEffect(() => {
    if (!shade.open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') SystemShadeService.close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shade.open]);

  const onClose = () => SystemShadeService.close();

  const panelRef = useRef<HTMLDivElement>(null);
  const [shadeDragOffsetX, setShadeDragOffsetX] = useState(0);
  const [isShadeDragging, setIsShadeDragging] = useState(false);
  const suppressShadeClickRef = useRef(false);
  const wasShadeOpenRef = useRef(false);
  const wheelSwitchRef = useRef<{ dx: number; dy: number; timer: number | null; kind: ShadePanelKind | null }>({
    dx: 0,
    dy: 0,
    timer: null,
    kind: null,
  });

  // 横滑切换 + 上滑关闭。避免和亮度/音量 slider、可滚动通知列表抢手势。
  const shadeGestureRef = useRef<{
    pid: number;
    x: number;
    y: number;
    kind: ShadePanelKind;
    mode: 'pending' | 'horizontal' | 'vertical';
    canVerticalClose: boolean;
  } | null>(null);

  const shouldIgnoreSwipeClose = (target: EventTarget | null): boolean => {
    const el = target instanceof Element ? target : null;
    if (!el) return false;
    if (el.closest?.('[data-shade-slider="true"]')) return true;
    if (el.closest?.('[role="button"], button, a, [data-clickable="true"]')) return true;
    const scrollEl = el.closest?.('[data-shade-scroll="true"]') as HTMLElement | null;
    if (scrollEl) {
      const isScrollable = scrollEl.scrollHeight > scrollEl.clientHeight + 2;
      if (!isScrollable) return false;
      return scrollEl.scrollTop > 1;
    }
    return false;
  };
  const shouldBlockShadeGesture = (target: EventTarget | null): boolean => {
    const el = target instanceof Element ? target : null;
    return shouldIgnoreShadePanelGestureStart(el);
  };
  const getPanelWidth = () => panelRef.current?.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 360);

  useEffect(() => {
    setShadeDragOffsetX(0);
    setIsShadeDragging(false);
    const w = wheelSwitchRef.current;
    w.dx = 0;
    w.dy = 0;
    w.kind = shade.kind;
    if (w.timer) {
      window.clearTimeout(w.timer);
      w.timer = null;
    }
  }, [shade.kind, shade.open]);

  useEffect(() => () => {
    const w = wheelSwitchRef.current;
    if (w.timer) {
      window.clearTimeout(w.timer);
      w.timer = null;
    }
  }, []);

  const onPanelPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!shade.open) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // 上一次横滑若结束在 panel 空白处，浏览器不派发 click，suppressShadeClickRef 会悬挂吞掉下次合法点击。
    suppressShadeClickRef.current = false;
    shadeGestureRef.current = null;
    if (shouldBlockShadeGesture(e.target)) return;
    shadeGestureRef.current = {
      pid: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      kind: shade.kind,
      mode: 'pending',
      canVerticalClose: !shouldIgnoreSwipeClose(e.target),
      _ts: Date.now(),
    };
  };
  const onPanelPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = shadeGestureRef.current;
    if (!s || s.pid !== e.pointerId) return;
    if (e.pointerType === 'mouse' && e.buttons === 0) {
      shadeGestureRef.current = null;
      setShadeDragOffsetX(0);
      setIsShadeDragging(false);
      return;
    }
    const dy = e.clientY - s.y;
    const dx = e.clientX - s.x;

    if (s.mode === 'pending') {
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      if (absX > 10 && absX >= absY * SHADE_SWITCH_DOMINANCE && getShadeDragOffset(s.kind, dx, getPanelWidth()) !== 0) {
        s.mode = 'horizontal';
        setIsShadeDragging(true);
        try {
          (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      } else if (absY > 10) {
        s.mode = 'vertical';
        if (s.canVerticalClose) {
          try {
            (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        }
      }
    }

    if (s.mode === 'horizontal') {
      suppressShadeClickRef.current = true;
      e.preventDefault?.();
      e.stopPropagation?.();
      setShadeDragOffsetX(getShadeDragOffset(s.kind, dx, getPanelWidth()));
      return;
    }

    if (s.mode === 'vertical' && s.canVerticalClose && dy < 0 && Math.abs(dx) < 90) {
      // Track finger position for smooth close: dy is negative (upward)
      const containerEl = document.querySelector('[data-mobile-viewport]') as HTMLElement;
      const containerHeight = containerEl?.clientHeight || window.innerHeight;
      // progress: 1 = fully open, 0 = fully closed
      const progress = Math.max(0, Math.min(1, 1 + dy / containerHeight));
      SystemShadeService.setDragProgress(progress, s.kind);
    }
  };
  const onPanelPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = shadeGestureRef.current;
    if (!s || s.pid !== e.pointerId) return;
    const dy = e.clientY - s.y;
    const dx = e.clientX - s.x;
    const dt = Date.now() - (s as any)._ts || 1;
    shadeGestureRef.current = null;

    if (s.mode === 'vertical' && s.canVerticalClose && dy < 0) {
      const containerEl = document.querySelector('[data-mobile-viewport]') as HTMLElement;
      const containerHeight = containerEl?.clientHeight || window.innerHeight;
      const progress = 1 + dy / containerHeight;
      const elapsed = Date.now() - (s._ts || Date.now());
      const velocity = elapsed > 0 ? (Math.abs(dy) / elapsed) : 0; // px/ms

      // Quick flick up (velocity > 0.2) or dragged past 10% of screen → close
      if (progress < 0.85 || velocity > 0.2) {
        onClose();
      } else {
        // Snap back open
        SystemShadeService.open(s.kind);
      }
      setShadeDragOffsetX(0);
      setIsShadeDragging(false);
      return;
    }

    if (s.mode === 'horizontal') {
      const target = getShadeSwipeTarget(s.kind, { dx, dy });
      if (target) SystemShadeService.open(target);
      suppressShadeClickRef.current = true;
    }
    setShadeDragOffsetX(0);
    setIsShadeDragging(false);
  };
  const onPanelPointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = shadeGestureRef.current;
    if (!s || s.pid !== e.pointerId) return;
    shadeGestureRef.current = null;
    // pointercancel 不会有后续 click，绝不能置位 suppressShadeClickRef，否则会吞掉下次合法点击。
    if (s.mode === 'vertical' && shade.dragProgress !== null) {
      // Snap back open on cancel
      SystemShadeService.open(s.kind);
    }
    setShadeDragOffsetX(0);
    setIsShadeDragging(false);
  };
  const onPanelWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!shade.open) return;
    if (shouldBlockShadeGesture(e.target)) return;
    const absX = Math.abs(e.deltaX);
    const absY = Math.abs(e.deltaY);
    if (absX < absY * SHADE_SWITCH_DOMINANCE) return;
    if (e.cancelable) e.preventDefault();

    const w = wheelSwitchRef.current;
    if (w.kind !== shade.kind) {
      w.dx = 0;
      w.dy = 0;
      w.kind = shade.kind;
    }
    w.dx += e.deltaX;
    w.dy += e.deltaY;
    if (w.timer) window.clearTimeout(w.timer);
    setIsShadeDragging(true);
    setShadeDragOffsetX(getShadeWheelOffset(shade.kind, w.dx, getPanelWidth()));
    w.timer = window.setTimeout(() => {
      const target = getShadeWheelTarget(shade.kind, { deltaX: w.dx, deltaY: w.dy });
      if (target) SystemShadeService.open(target);
      setShadeDragOffsetX(0);
      setIsShadeDragging(false);
      w.dx = 0;
      w.dy = 0;
      w.kind = null;
      w.timer = null;
    }, 180);
  };
  const onPanelClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!suppressShadeClickRef.current) return;
    suppressShadeClickRef.current = false;
    e.stopPropagation();
    e.preventDefault();
  };

  const onOpenNotification = (it: OSNotification) => {
    if (it.autoCancel !== false) {
      NotificationService.dismiss(it.id);
    } else {
      NotificationService.markRead(it.id, true);
    }
    onClose();
    if (it.pendingIntent) {
      PendingIntent.send(it.pendingIntent);
      return;
    }
    if (!it.appId) return;
    const os = (window as any).__OS__;
    if (it.route && os && typeof os.openApp === 'function') {
      os.openApp(it.appId, it.route);
      return;
    }
    launchApp(it.appId);
  };

  const open = shade.open;
  const dragProgress = shade.dragProgress;
  const isDragging = dragProgress !== null;

  // Samsung/iOS-style phased animation:
  // Phase 1 (0% – 35%): Blur fades in fully, elements stay hidden
  // Phase 2 (35% – 100%): Blur stays full, elements slide in
  const BLUR_PHASE_END = 0.35; // blur reaches 100% at 35% drag

  // Background blur: reaches full opacity fast (by 35% of drag)
  const bgOpacity = isDragging
    ? Math.min(1, dragProgress / BLUR_PHASE_END)
    : open ? 1 : 0;

  // Content elements: only start moving/fading after blur is established
  // Maps dragProgress 0.35–1.0 → opacity 0 to 1, translateY -30px to 0px
  const contentProgress = isDragging
    ? Math.max(0, (dragProgress - BLUR_PHASE_END) / (1 - BLUR_PHASE_END))
    : open ? 1 : 0;

  const contentTranslateY = isDragging
    ? `translateY(${-30 + contentProgress * 30}px)`
    : open
      ? 'translateY(0)'
      : 'translateY(-30px)';

  const contentOpacity = isDragging
    ? contentProgress
    : open ? 1 : 0;

  const scrimOpacity = isDragging
    ? Math.min(0.15, dragProgress * 0.3)
    : open ? 0.15 : 0;

  const isVisible = open || isDragging;

  useEffect(() => {
    wasShadeOpenRef.current = open;
  }, [open]);

  return (
    <div
      data-no-clipboard="true"
      className={`fixed inset-0 select-none ${isVisible ? 'pointer-events-auto' : 'pointer-events-none'}`}
      style={{ zIndex: zIndexSystemShade }}
    >
      {/* Scrim (click-to-close overlay) */}
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: `rgba(0,0,0,${scrimOpacity})`,
          transition: isDragging ? 'none' : `background-color 320ms cubic-bezier(0.25, 0.1, 0.25, 1)`,
        }}
        onClick={onClose}
      />

      {/* Background blur layer — stays fixed, fades in/out */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          ...BackgroundBlur(),
          opacity: bgOpacity,
          transition: isDragging ? 'none' : `opacity 320ms cubic-bezier(0.25, 0.1, 0.25, 1)`,
        }}
      />

      {/* Content panel — fades and slides slightly with finger */}
      <div
        ref={panelRef}
        className="absolute inset-0 touch-none overflow-hidden"
        style={{
          transform: contentTranslateY,
          opacity: contentOpacity,
          transition: isDragging
            ? 'none'
            : open
              ? 'transform 380ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 380ms cubic-bezier(0.25, 0.1, 0.25, 1)'
              : 'transform 280ms cubic-bezier(0.4, 0, 0.2, 1), opacity 280ms ease-out',
          willChange: isDragging ? 'transform, opacity' : 'auto',
        }}
        onClickCapture={onPanelClickCapture}
        onPointerDown={onPanelPointerDown}
        onPointerMove={onPanelPointerMove}
        onPointerUp={onPanelPointerUp}
        onPointerCancel={onPanelPointerCancel}
        onWheel={onPanelWheel}
      >
        <div className="relative h-full w-full">
          <ControlCenterPanel
            qs={qs}
            wifiSsid={wifiSsid}
            brightness={brightness}
            volume={volume}
            onClose={onClose}
            onToggle={(key) => QuickSettingsService.toggle(key)}
            onSetBrightness={setBrightness}
            onSetVolume={setVolume}
            withBackground={false}
          />
        </div>
      </div>
    </div>
  );
};

export default SystemShade;
