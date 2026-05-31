import React, { useEffect, useState } from "react";
import { OSProvider, useOS } from "../OSContext";
import { Launcher } from "../launcher/Launcher";
import { getActiveAppId } from "../taskUtils";
import { renderAppContent } from "../data/appRegistry";
import { FiWifi, FiBattery, FiChevronLeft } from "react-icons/fi";
import * as TimeService from "../TimeService";

// Shade components
import SystemShade from "./SystemShade";
import TopEdgeShadeGestureCatcher from "./TopEdgeShadeGestureCatcher";
import HeadsUpNotification from "./HeadsUpNotification";

import { useLocation, useNavigate } from "react-router-dom";

function PhoneContent() {
  const { state, goHome, showRecents, launchApp } = useOS();
  const [time, setTime] = useState(TimeService.formatTime());
  const activeAppId = getActiveAppId(state);
  const location = useLocation();
  const navigate = useNavigate();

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
    const timer = setInterval(() => {
      setTime(TimeService.formatTime());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleBack = () => {
    if (typeof window !== "undefined" && (window as any).__OS__?.handleBack) {
      (window as any).__OS__.handleBack();
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden select-none bg-black relative">
      {/* Status Bar */}
      <div className="h-9 px-6 pt-2 flex items-center justify-between text-white text-[11px] font-semibold bg-black/40 backdrop-blur-sm z-[90] flex-shrink-0 select-none">
        <span className="tracking-tight">{time}</span>
        <div className="flex items-center gap-1.5">
          <FiWifi size={13} className="opacity-90" />
          <span className="text-[10px] opacity-75 font-medium">LTE</span>
          <div className="flex items-center gap-0.5">
            <span className="text-[9px] opacity-90 mr-0.5">100%</span>
            <FiBattery size={15} className="opacity-90" />
          </div>
        </div>
      </div>

      {/* Main Screen Content */}
      <div className="flex-1 relative overflow-hidden">
        {activeAppId ? (
          <div className="absolute inset-0 bg-white dark:bg-[#121212] overflow-auto">
            {renderAppContent(activeAppId)}
          </div>
        ) : (
          <Launcher />
        )}
      </div>



      <TopEdgeShadeGestureCatcher />
      <SystemShade />
      <HeadsUpNotification />
    </div>
  );
}

import { useOsStateStore } from "../OsStateStore";
import { useStore } from "~/shared/stores";

export default function MobileSimulator() {
  const isDark = useOsStateStore(s => s.settings.global.darkModeEnabled);

  useEffect(() => {
    const globalDark = useStore.getState().dark;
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

  return (
    <OSProvider>
      <div className={`w-screen h-screen flex flex-col bg-black overflow-hidden relative ${isDark ? 'dark' : ''}`}>
        <PhoneContent />
      </div>
    </OSProvider>
  );
}
