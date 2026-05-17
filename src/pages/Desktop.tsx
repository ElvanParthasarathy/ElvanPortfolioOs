import React from "react";
import { apps, wallpapers } from "~/configs";
import { minMarginY } from "~/utils";
import type { MacActions } from "~/types";

interface DesktopState {
  showApps: {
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
  showLaunchpad: boolean;
  currentTitle: string;
  hideDockAndTopbar: boolean;
  spotlight: boolean;
}

export default function Desktop(props: MacActions) {
  const [state, setState] = useState({
    showApps: {},
    appsZ: {},
    maxApps: {},
    minApps: {},
    maxZ: 2,
    showLaunchpad: false,
    currentTitle: "Finder",
    hideDockAndTopbar: false,
    spotlight: false
  } as DesktopState);

  const desktopRef = React.useRef<HTMLDivElement>(null);
  const [spotlightBtnRef, setSpotlightBtnRef] =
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
        [app.id]: !!app.show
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

  const toggleLaunchpad = (target: boolean): void => {
    setState((prev) => ({ ...prev, showLaunchpad: target }));
  };

  const toggleSpotlight = (): void => {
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
        hideDockAndTopbar: false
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

    // get the corrosponding dock icon's position
    let r = document.querySelector(`#dock-${id}`) as HTMLElement;
    const dockAppRect = r.getBoundingClientRect();

    r = document.querySelector(`#window-${id}`) as HTMLElement;
    // const appRect = r.getBoundingClientRect();
    const posY = window.innerHeight - r.offsetHeight / 2 - minMarginY;
    // "+ window.innerWidth" because of the boundary for windows
    const posX = window.innerWidth + dockAppRect.x - r.offsetWidth / 2 + 25;

    // translate the window to that position
    r.style.transform = `translate(${posX}px, ${posY}px) scale(0.2)`;
    r.style.transition = "ease-out 0.3s";

    // add it to the minimized app list
    setAppMin(id, true);
  };

  const closeApp = (id: string): void => {
    const defaultMax = apps.find((app) => app.id === id)?.max || false;
    setState((prev) => {
      const showApps = { ...prev.showApps };
      showApps[id] = false;
      const maxApps = { ...prev.maxApps };
      maxApps[id] = defaultMax;
      return {
        ...prev,
        showApps,
        maxApps,
        hideDockAndTopbar: false
      };
    });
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
        // move to window's last position
        const r = document.querySelector(`#window-${id}`) as HTMLElement;
        if (r) {
          r.style.transform = `translate(${r.style.getPropertyValue(
            "--window-transform-x"
          )}, ${r.style.getPropertyValue("--window-transform-y")}) scale(1)`;
          r.style.transition = "ease-in 0.3s";
        }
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

  const renderAppWindows = () => {
    return apps.map((app) => {
      if (app.desktop && state.showApps[app.id]) {
        if (app.id === "siri") {
          return (
            <div
              key={`desktop-app-${app.id}`}
              className="fixed top-8 right-4 z-[1000] drop-shadow-2xl flex items-start justify-end"
            >
              {React.cloneElement(app.content as React.ReactElement, { closeSiri: () => closeApp('siri') })}
            </div>
          );
        }

        const props = {
          id: app.id,
          title: app.title,
          width: app.width,
          height: app.height,
          minWidth: app.minWidth,
          minHeight: app.minHeight,
          aspectRatio: app.aspectRatio,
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
          <AppWindow key={`desktop-app-${app.id}`} {...props}>
            {app.content}
          </AppWindow>
        );
      } else {
        return <div key={`desktop-app-${app.id}`} />;
      }
    });
  };

  return (
    <div ref={desktopRef} className="size-full overflow-hidden relative">
      {/* Background Wallpaper with brightness filter strictly isolated */}
      <div
        className="absolute inset-0 bg-center bg-cover -z-10"
        style={{
          backgroundImage: `url(${dark ? wallpapers.night : wallpapers.day})`,
          filter: `brightness( ${(brightness as number) * 0.7 + 50}% )`
        }}
      />
      {/* Top Menu Bar */}
      <TopBar
        title={state.currentTitle}
        setLogin={props.setLogin}
        shutMac={props.shutMac}
        sleepMac={props.sleepMac}
        restartMac={props.restartMac}
        toggleSpotlight={toggleSpotlight}
        hide={state.hideDockAndTopbar}
        setSpotlightBtnRef={setSpotlightBtnRef}
      />

      {/* Desktop Apps */}
      <div className="window-bound z-10 absolute" style={{ top: minMarginY }}>
        {renderAppWindows()}
      </div>

      {/* Spotlight */}
      {state.spotlight && (
        <Spotlight
          openApp={openApp}
          toggleLaunchpad={toggleLaunchpad}
          toggleSpotlight={toggleSpotlight}
          btnRef={spotlightBtnRef as React.RefObject<HTMLDivElement>}
        />
      )}

      {/* Launchpad */}
      <Launchpad show={state.showLaunchpad} toggleLaunchpad={toggleLaunchpad} openApp={openApp} />

      {/* Dock */}
      <Dock
        open={openApp}
        showApps={state.showApps}
        showLaunchpad={state.showLaunchpad}
        toggleLaunchpad={toggleLaunchpad}
        hide={state.hideDockAndTopbar}
      />
    </div>
  );
}
