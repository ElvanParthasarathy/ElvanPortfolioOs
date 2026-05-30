import React from "react";
import { apps as defaultApps } from "~/shared/configs";
import wallpapers from "~/shared/configs/wallpapers";
import { minMarginY } from "~/shared/utils";
import type { MacActions } from "~/shared/types";

export interface DesktopProps extends MacActions {
  isAdminMode?: boolean;
  apps?: any[];
  onLogout?: () => void;
  onLoaded?: () => void;
  booting?: boolean;
}
import DesktopContextMenu from "~/core/menus/DesktopContextMenu";
import DesktopIcons from "~/core/desktop/DesktopIcons";

interface DesktopState {
  showApps: {
    [key: string]: boolean;
  };
  closingApps: {
    [key: string]: boolean;
  };
  appsZ: {
    [key: string]: number;
  };
  maxApps: {
    [key: string]: boolean;
  };
  minApps: {
    [key: string]: boolean;
  };
  maxZ: number;
  showAppDrawer: boolean;
  currentTitle: string;
  hideTaskbarAndTopbar: boolean;
  spotlight: boolean;
  contextMenu: {
    show: boolean;
    x: number;
    y: number;
  };
}

export default function Desktop(props: DesktopProps) {
  const apps = props.apps || defaultApps;

  const [state, setState] = useState({
    showApps: {},
    closingApps: {},
    appsZ: {},
    maxApps: {},
    minApps: {},
    maxZ: 2,
    showAppDrawer: false,
    currentTitle: "Finder",
    hideTaskbarAndTopbar: false,
    spotlight: false,
    contextMenu: { show: false, x: 0, y: 0 }
  } as DesktopState);

  const desktopRef = React.useRef<HTMLDivElement>(null);
  const [spotlightBtnRef, setSearchBtnRef] =
    useState<React.RefObject<HTMLDivElement> | null>(null);

  const { dark, brightness } = useStore((state) => ({
    dark: state.dark,
    brightness: state.brightness
  }));

  const getAppsData = (): void => {
    let showApps = {},
      appsZ = {},
      maxApps = {},
      minApps = {};

    apps.forEach((app) => {
      showApps = {
        ...showApps,
        [app.id]: props.booting === undefined ? !!app.show : false
      };
      appsZ = {
        ...appsZ,
        [app.id]: 2
      };
      maxApps = {
        ...maxApps,
        [app.id]: app.max !== undefined ? app.max : false
      };
      minApps = {
        ...minApps,
        [app.id]: false
      };
    });

    setState({ ...state, showApps, appsZ, maxApps, minApps });
  };

  useEffect(() => {
    getAppsData();

    // Reset container scrolling instantly (stops internally shifted layouts)
    const preventContainerScroll = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target && (target.scrollTop !== 0 || target.scrollLeft !== 0)) {
        target.scrollTop = 0;
        target.scrollLeft = 0;
      }
    };

    const container = desktopRef.current;
    if (container) {
      container.addEventListener("scroll", preventContainerScroll, { passive: true });
    }

    // Reset window scrolling (outer browser page layout security layer)
    const preventWindowScroll = () => {
      if (window.scrollY !== 0 || window.scrollX !== 0) {
        window.scrollTo(0, 0);
      }
    };
    window.addEventListener("scroll", preventWindowScroll, { passive: true });

    return () => {
      if (container) {
        container.removeEventListener("scroll", preventContainerScroll);
      }
      window.removeEventListener("scroll", preventWindowScroll);
    };
  }, []);

  useEffect(() => {
    const img = new Image();
    img.src = dark ? wallpapers.night : wallpapers.day;
    const checkReady = () => {
      if (document.fonts) {
        document.fonts.ready.then(() => {
          props.onLoaded && props.onLoaded();
        });
      } else {
        props.onLoaded && props.onLoaded();
      }
    };
    img.onload = checkReady;
    img.onerror = checkReady;
  }, [dark, props.onLoaded]);

  const [hasOpenedDefaults, setHasOpenedDefaults] = React.useState(false);

  React.useEffect(() => {
    // Wait until booting is completely finished
    if (props.booting === false && !hasOpenedDefaults) {
      setHasOpenedDefaults(true);
      // Wait a moment for the desktop to be seen before popping open the file manager
      setTimeout(() => {
        apps.forEach((app) => {
          if (app.show) openApp(app.id);
        });
      }, 600);
    }
  }, [props.booting, hasOpenedDefaults, apps]);

  const toggleAppDrawer = (target: boolean): void => {
    setState((prev) => ({ ...prev, showAppDrawer: target }));
  };

  const toggleSearch = (): void => {
    setState((prev) => ({ ...prev, spotlight: !prev.spotlight }));
  };

  const setWindowPosition = (id: string): void => {
    const r = document.querySelector(`#window-${id}`) as HTMLElement;
    const rect = r.getBoundingClientRect();
    r.style.setProperty(
      "--window-transform-x",
      // "+ window.innerWidth" because of the boundary for windows
      (window.innerWidth + rect.x).toFixed(1).toString() + "px"
    );
    r.style.setProperty(
      "--window-transform-y",
      // "- minMarginY" because of the boundary for windows
      (rect.y - minMarginY).toFixed(1).toString() + "px"
    );
  };

  const setAppMax = (id: string, target?: boolean): void => {
    setState((prev) => {
      const maxApps = { ...prev.maxApps };
      const newTarget = target === undefined ? !maxApps[id] : target;
      maxApps[id] = newTarget;
      return {
        ...prev,
        maxApps: maxApps,
        hideTaskbarAndTopbar: false
      };
    });
  };

  const setAppMin = (id: string, target?: boolean): void => {
    setState((prev) => {
      const minApps = { ...prev.minApps };
      const newTarget = target === undefined ? !minApps[id] : target;
      minApps[id] = newTarget;
      return {
        ...prev,
        minApps: minApps
      };
    });
  };

  const minimizeApp = (id: string): void => {
    setWindowPosition(id);

    // get the corresponding taskbar icon's position
    let icon = document.querySelector(`#dock-${id}`) as HTMLElement;
    const dockAppRect = icon ? icon.getBoundingClientRect() : { x: window.innerWidth / 2, y: window.innerHeight - 50, width: 40, height: 40 };

    const r = document.querySelector(`#window-${id}`) as HTMLElement;
    const winRect = r.getBoundingClientRect();

    const iconCenterX = dockAppRect.x + dockAppRect.width / 2;
    
    const winCenterX = winRect.x + winRect.width / 2;
    const winCenterY = winRect.y + winRect.height / 2;
    
    const deltaX = iconCenterX - winCenterX;
    
    // We want the visual bottom edge of the scaled window to exactly touch the taskbar,
    // applying the same mathematically perfect 52px gap fix we used for maximized windows.
    // The scaled window height will be winRect.height * 0.4.
    const targetBottomEdge = window.innerHeight - 52;
    const targetCenterY = targetBottomEdge - (winRect.height * 0.4) / 2;
    const deltaY = targetCenterY - winCenterY;
    
    const currentTransformX = parseFloat(r.style.getPropertyValue("--window-transform-x") || "0");
    const currentTransformY = parseFloat(r.style.getPropertyValue("--window-transform-y") || "0");

    // Windows 11 style minimize: compute target position and set as CSS variables
    const targetX = currentTransformX + deltaX;
    const targetY = currentTransformY + deltaY;
    
    r.style.setProperty("--minimize-x", `${targetX}px`);
    r.style.setProperty("--minimize-y", `${targetY}px`);

    // add it to the minimized app list
    // The CSS class .mac-win-minimized will pick up these variables and apply the transform with !important
    setAppMin(id, true);
  };

  const toggleShowDesktop = (): void => {
    const anyOpen = Object.keys(state.showApps).some(
      (id) => state.showApps[id] && !state.minApps[id]
    );
    
    if (anyOpen) {
      // Minimize all open apps using the standard animation function
      Object.keys(state.showApps).forEach((id) => {
        if (state.showApps[id] && !state.minApps[id]) {
          minimizeApp(id);
        }
      });
    } else {
      // Restore all apps
      Object.keys(state.showApps).forEach((id) => {
        if (state.showApps[id] && state.minApps[id]) {
          setAppMin(id, false);
        }
      });
    }
  };

  const closeApp = (id: string): void => {
    const defaultMax = apps.find((app) => app.id === id)?.max || false;
    setState((prev) => {
      const showApps = { ...prev.showApps };
      showApps[id] = false;
      const maxApps = { ...prev.maxApps };
      maxApps[id] = defaultMax;
      const closingApps = { ...prev.closingApps };
      closingApps[id] = false;
      return {
        ...prev,
        showApps,
        maxApps,
        closingApps
      };
    });
  };

  const handleCloseStart = (id: string): void => {
    setState((prev) => ({
      ...prev,
      closingApps: { ...prev.closingApps, [id]: true }
    }));
  };

  const openApp = (id: string): void => {
    console.log("Desktop openApp triggered for ID:", id);
    const currentApp = apps.find((app) => app.id === id);
    if (currentApp === undefined) {
      throw new TypeError(`App ${id} is undefined.`);
    }

    setState((prev) => {
      const showApps = { ...prev.showApps };
      showApps[id] = true;

      const appsZ = { ...prev.appsZ };
      const maxZ = prev.maxZ + 1;
      appsZ[id] = maxZ;

      const minApps = { ...prev.minApps };
      if (minApps[id]) {
        minApps[id] = false;
      }

      return {
        ...prev,
        showApps,
        appsZ,
        maxZ,
        minApps,
        currentTitle: currentApp.title
      };
    });
  };

  const openAppRef = React.useRef(openApp);
  openAppRef.current = openApp;

  useEffect(() => {
    const handleOpenInChrome = (e: CustomEvent<{ url: string }>) => {
      openAppRef.current("chrome");
      // Small delay to ensure Chrome component is mounted before sending the URL
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent("CHROME_OPEN_URL", { detail: { url: e.detail.url } }));
      }, 100);
    };
    window.addEventListener("OPEN_IN_CHROME", handleOpenInChrome as EventListener);
    
    const handleOpenApp = (e: CustomEvent<{ id: string }>) => {
      openAppRef.current(e.detail.id);
    };
    window.addEventListener("OPEN_APP", handleOpenApp as EventListener);
    
    return () => {
      window.removeEventListener("OPEN_IN_CHROME", handleOpenInChrome as EventListener);
      window.removeEventListener("OPEN_APP", handleOpenApp as EventListener);
    };
  }, []);

  const renderAppWindows = () => {
    return apps.map((app) => {
      if (app.id !== "appdrawer" && state.showApps[app.id]) {


        const props = {
          id: app.id,
          title: app.title,
          width: app.width,
          height: app.height,
          minWidth: app.minWidth,
          minHeight: app.minHeight,
          aspectRatio: app.aspectRatio,
          bgClassName: app.bgClassName,
          forceLightMode: app.forceLightMode,
          forceDarkMode: app.forceDarkMode,
          mobileDarkOnly: app.mobileDarkOnly,
          autoHeight: app.autoHeight,
          img: app.img,
          x: app.x,
          y: app.y,
          z: state.appsZ[app.id],
          max: state.maxApps[app.id],
          min: state.minApps[app.id],
          close: closeApp,
          setMax: setAppMax,
          setMin: minimizeApp,
          focus: openApp
        };

        return (
          <AppWindow 
            key={`desktop-app-${app.id}`} 
            {...props}
            onCloseStart={handleCloseStart}
          >
            {app.content}
          </AppWindow>
        );
      } else {
        return <div key={`desktop-app-${app.id}`} />;
      }
    });
  };

  const activeAppId = Object.keys(state.showApps).reduce((activeId, id) => {
    if (state.showApps[id] && !state.minApps[id] && !state.closingApps[id]) {
      if (!activeId || state.appsZ[id] > state.appsZ[activeId]) {
        return id;
      }
    }
    return activeId;
  }, "");

  const activeApp = activeAppId ? apps.find((app) => app.id === activeAppId) : null;
  const activeAppTitle = activeApp?.title || "";

  // Track iframe theme changes for Neram apps
  const [iframeDarkMap, setIframeDarkMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'IFRAME_THEME_CHANGE' && event.data.appId) {
        setIframeDarkMap(prev => ({ ...prev, [event.data.appId]: event.data.isDark }));
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  let activeAppForceLightMode = false;

  const isMaximized = activeAppId ? state.maxApps[activeAppId] : false;

  if (isMaximized) {
    // Only affect the Mac top bar color if the active app is maximized (full-screen)
    activeAppForceLightMode = activeApp?.forceLightMode || false;
    
    const iframeDark = activeAppId in iframeDarkMap ? iframeDarkMap[activeAppId] : null;
    const isMobileMode = (activeApp?.width || 640) <= 640;

    // 1. If this app is mobileDarkOnly and we are on desktop width, force light mode (ignore iframe theme)
    if (activeApp?.mobileDarkOnly && !isMobileMode) {
      activeAppForceLightMode = true;
    }
    // 2. Otherwise, if the iframe explicitly reported its theme, follow it
    else if (iframeDark !== null) {
      activeAppForceLightMode = !iframeDark;
    }
  }

  const handleContextMenu = (e: React.MouseEvent) => {
    // Only show custom context menu if clicking directly on the desktop background or the window bounds container
    const target = e.target as HTMLElement;
    if (
      target === desktopRef.current || 
      target.id === "desktop-background" || 
      target.id === "desktop-icons-container" ||
      target.classList.contains("window-bound")
    ) {
      e.preventDefault();
      setState(prev => ({
        ...prev,
        contextMenu: { show: true, x: e.pageX, y: e.pageY }
      }));
    }
  };

  const closeContextMenu = () => {
    setState(prev => ({
      ...prev,
      contextMenu: { ...prev.contextMenu, show: false }
    }));
  };

  return (
    <div 
      ref={desktopRef} 
      className="size-full overflow-hidden relative animate-in fade-in duration-1000 ease-out"
      onContextMenu={handleContextMenu}
      onClick={closeContextMenu}
    >
      {/* Background Wallpaper with brightness filter strictly isolated */}
      <div
        id="desktop-background"
        className="absolute inset-0 bg-center bg-cover -z-10"
        style={{
          backgroundImage: `url(${dark ? wallpapers.night : wallpapers.day})`,
          filter: `brightness( ${(brightness as number) * 0.7 + 50}% )`
        }}
      />
      {/* Top Menu Bar */}
      <StatusBar
        title={activeAppTitle}
        isMaximized={activeAppId ? state.maxApps[activeAppId] : false}
        forceLightMode={activeAppForceLightMode}
        isAdminMode={props.isAdminMode}
        setLogin={props.setLogin}
        shutMac={props.shutMac}
        sleepMac={props.sleepMac}
        restartMac={props.restartMac}
        toggleSearch={toggleSearch}
        hide={state.hideTaskbarAndTopbar}
        setSearchBtnRef={setSearchBtnRef}
      />

      {/* Desktop Icons & Drag Selection */}
      <DesktopIcons openApp={openApp} apps={props.apps} />

      {/* Desktop Apps */}
      <div className="window-bound z-10 absolute" style={{ top: minMarginY }}>
        {renderAppWindows()}
      </div>

      {/* Search */}
      {state.spotlight && (
        <Search
          openApp={openApp}
          toggleAppDrawer={toggleAppDrawer}
          toggleSearch={toggleSearch}
          btnRef={spotlightBtnRef as React.RefObject<HTMLDivElement>}
        />
      )}

      {/* AppDrawer */}
      <AppDrawer 
        show={state.showAppDrawer} 
        toggleAppDrawer={toggleAppDrawer} 
        openApp={openApp}
        apps={props.apps}
        setLogin={props.setLogin}
      />

      {/* Taskbar */}
      <Taskbar
        open={openApp}
        minimize={minimizeApp}
        close={closeApp}
        showApps={state.showApps}
        showAppDrawer={state.showAppDrawer}
        toggleAppDrawer={toggleAppDrawer}
        toggleShowDesktop={toggleShowDesktop}
        hide={state.hideTaskbarAndTopbar}
        activeAppId={activeAppId}
        customApps={props.apps}
        onLogout={props.onLogout}
      />
      
      {/* Context Menu */}
      <DesktopContextMenu 
        show={state.contextMenu.show}
        x={state.contextMenu.x}
        y={state.contextMenu.y}
        closeMenu={closeContextMenu}
        openApp={openApp}
      />

      {/* Global Brightness Overlay */}
      <div 
        id="global-brightness-overlay"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'black',
          opacity: Math.max(0, Math.min(0.8, (100 - (brightness as number)) / 100 * 0.8)),
          pointerEvents: 'none',
          zIndex: 999999
        }}
      />
    </div>
  );
}
