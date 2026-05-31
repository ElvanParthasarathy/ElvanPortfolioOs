import React from "react";
import { Rnd } from "react-rnd";
import { minMarginX, minMarginY, appBarHeight } from "~/shared/utils";

const FullIcon = ({ size }: { size: number }) => (
  <svg
    className="icon"
    viewBox="0 0 13 13"
    width={size}
    height={size}
    xmlns="http://www.w3.org/2000/svg"
    fillRule="evenodd"
    clipRule="evenodd"
    strokeLinejoin="round"
    strokeMiterlimit={2}
  >
    <path d="M9.26 12.03L.006 2.73v9.3H9.26zM2.735.012l9.3 9.3v-9.3h-9.3z" />
  </svg>
);

const ExitFullIcon = ({ size }: { size: number }) => (
  <svg
    className="icon"
    viewBox="0 0 19 19"
    width={size}
    height={size}
    xmlns="http://www.w3.org/2000/svg"
    fillRule="evenodd"
    clipRule="evenodd"
    strokeLinejoin="round"
    strokeMiterlimit={2}
  >
    <path d="M18.373 9.23L9.75.606V9.23h8.624zM.6 9.742l8.623 8.624V9.742H.599z" />
  </svg>
);

interface TrafficProps {
  id: string;
  max: boolean;
  aspectRatio?: number;
  onCloseStart?: (id: string) => void;
  setMax: (id: string, target?: boolean) => void;
  setMin: (id: string) => void;
  close: (id: string) => void;
}

interface WindowProps extends TrafficProps {
  title: string;
  min: boolean;
  bgClassName?: string;
  forceLightMode?: boolean;
  forceDarkMode?: boolean;
  mobileDarkOnly?: boolean;
  autoHeight?: boolean;
  autoWidth?: boolean;
  aspectRatio?: number;
  width?: number;
  height?: number;
  minWidth?: number;
  minHeight?: number;
  x?: number;
  y?: number;
  z: number;
  img?: string;
  focus: (id: string) => void;
  children: React.ReactNode;
}

interface WindowState {
  width: number;
  height: number;
  x: number;
  y: number;
}

const WindowsControls = ({ id, close, aspectRatio, max, setMax, setMin, setClosing, forceLightMode, forceDarkMode, onCloseStart }: TrafficProps & { setClosing: (b: boolean) => void, forceLightMode?: boolean, forceDarkMode?: boolean, onCloseStart?: (id: string) => void }) => {
  const disableMax = aspectRatio !== undefined;

  const textColor = forceDarkMode ? 'text-white' : (forceLightMode ? 'text-gray-700' : 'text-c-700');
  const hoverEffect = forceDarkMode
    ? 'hover:bg-white/10 active:bg-white/20'
    : (forceLightMode
      ? 'hover:bg-black/10 active:bg-black/20'
      : 'hover:bg-black/10 active:bg-black/20 dark:hover:bg-white/10 dark:active:bg-white/20');

  const closeWindow = (e: React.MouseEvent | React.TouchEvent): void => {
    e.stopPropagation();
    setClosing(true);
    if (onCloseStart) onCloseStart(id);
    setTimeout(() => close(id), 200);
  };

  return (
    <div className="absolute right-0 top-0 h-full flex flex-row items-stretch select-none z-30 shrink-0">


      {/* Minimize Button */}
      <button
        className={`flex items-center justify-center w-11 h-full ${hoverEffect} transition-colors ${textColor} outline-none`}
        onClick={(e) => {
          e.stopPropagation();
          setMin(id);
        }}
        onTouchEnd={(e) => {
          e.stopPropagation();
          setMin(id);
        }}
        title="Minimize"
      >
        <svg viewBox="0 0 10 10" className="w-2.5 h-2.5 stroke-current" strokeWidth="1">
          <line x1="1" y1="5" x2="9" y2="5" />
        </svg>
      </button>

      {/* Maximize / Restore Button */}
      <button
        className={`flex items-center justify-center w-11 h-full transition-colors ${textColor} outline-none ${disableMax
          ? "opacity-40 cursor-not-allowed"
          : hoverEffect
          }`}
        onClick={(e) => {
          e.stopPropagation();
          if (!disableMax) setMax(id);
        }}
        onTouchEnd={(e) => {
          e.stopPropagation();
          if (!disableMax) setMax(id);
        }}
        disabled={disableMax}
        title={max ? "Restore Down" : "Maximize"}
      >
        {max ? (
          <svg viewBox="0 0 10 10" className="w-2.5 h-2.5 fill-none stroke-current" strokeWidth="1">
            <rect x="1.5" y="3.5" width="5" height="5" />
            <path d="M3.5 3.5V1.5h5v5H6.5" />
          </svg>
        ) : (
          <svg viewBox="0 0 10 10" className="w-2.5 h-2.5 fill-none stroke-current" strokeWidth="1">
            <rect x="1.5" y="1.5" width="7" height="7" />
          </svg>
        )}
      </button>

      {/* Close Button */}
      <button
        className={`flex items-center justify-center w-11 h-full hover:bg-[#e81123] hover:text-white active:bg-[#f1707a] transition-colors ${textColor} outline-none ${max ? '' : 'rounded-tr-lg'}`}
        onClick={closeWindow}
        onTouchEnd={closeWindow}
        title="Close"
      >
        <svg viewBox="0 0 10 10" className="w-2.5 h-2.5 fill-none stroke-current" strokeWidth="1">
          <path d="M1.5 1.5l7 7M8.5 1.5l-7 7" />
        </svg>
      </button>
    </div>
  );
};

const MacControls = ({ id, close, max, setMax, setMin, setClosing, aspectRatio, onCloseStart }: TrafficProps & { setClosing: (b: boolean) => void, onCloseStart?: (id: string) => void }) => {
  const disableMax = aspectRatio !== undefined;
  const closeWindow = (e: React.MouseEvent | React.TouchEvent): void => {
    e.stopPropagation();
    setClosing(true);
    if (onCloseStart) onCloseStart(id);
    setTimeout(() => close(id), 200);
  };

  return (
    <div className="absolute left-0 top-0 h-[52px] flex items-center px-4 gap-2 select-none z-50 group pointer-events-auto">
      <div
        className="w-3 h-3 rounded-full bg-[#ff5f56] border border-[#e0443e] flex items-center justify-center cursor-pointer"
        onClick={closeWindow}
        onTouchEnd={closeWindow}
      >
        <svg className="w-2 h-2 opacity-0 group-hover:opacity-100 text-black/60" viewBox="0 0 10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M2.5,2.5 L7.5,7.5 M7.5,2.5 L2.5,7.5" /></svg>
      </div>
      <div
        className="w-3 h-3 rounded-full bg-[#ffbd2e] border border-[#dea123] flex items-center justify-center cursor-pointer"
        onClick={(e) => { e.stopPropagation(); setMin(id); }}
        onTouchEnd={(e) => { e.stopPropagation(); setMin(id); }}
      >
        <svg className="w-2 h-2 opacity-0 group-hover:opacity-100 text-black/60" viewBox="0 0 10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><line x1="2" y1="5" x2="8" y2="5" /></svg>
      </div>
      <div
        className={`w-3 h-3 rounded-full bg-[#27c93f] border border-[#1aab29] flex items-center justify-center ${disableMax ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        onClick={(e) => { e.stopPropagation(); if (!disableMax) setMax(id); }}
        onTouchEnd={(e) => { e.stopPropagation(); if (!disableMax) setMax(id); }}
      >
        <svg className="w-2 h-2 opacity-0 group-hover:opacity-100 text-black/60" viewBox="0 0 10 10" fill="currentColor"><path d="M4.5,1.5 L8.5,5.5 L4.5,9.5 L0.5,5.5 Z" /></svg>
      </div>
    </div>
  );
};

const Window = (props: WindowProps) => {
  const taskbarSize = useStore((state) => state.taskbarSize);
  const textFileViewerData = useStore((state) => state.textFileViewerData);
  const pdfTitle = useStore((state) => state.pdfTitle);
  const pdfOrientation = useStore((state) => state.pdfOrientation);
  const imageViewerTitle = useStore((state) => state.imageViewerTitle);
  const imageViewerOrientation = useStore((state) => state.imageViewerOrientation);
  const { winWidth, winHeight } = useWindowSize();

  const maxAvailableHeight = winHeight - minMarginY - taskbarSize - 16;

  let effectiveWidth = props.width || 640;
  let effectiveHeight = props.height || 400;

  if (props.id === 'text-file-viewer' && textFileViewerData?.title) {
    const title = textFileViewerData.title.toLowerCase();
    if (
      title === 'papers & presentations.txt' ||
      title === 'papers and presentation.txt'
    ) {
      effectiveWidth = 560; // Tighter width to fit content perfectly without empty space
    } else if (
      title === 'workshops & events.txt' ||
      title === 'workshops and events.txt'
    ) {
      effectiveWidth = 480; // Even tighter for Workshops & Events
    }
  }

  // Dynamic sizing for PDF viewer based on orientation
  if (props.id === 'pdf-viewer' && pdfOrientation === 'vertical') {
    effectiveWidth = 550;
    effectiveHeight = 780;
  }

  // Dynamic sizing for Image viewer based on orientation
  if (props.id === 'image-viewer' && imageViewerOrientation === 'vertical') {
    effectiveWidth = 550;
    effectiveHeight = 780;
  }

  const initWidth = Math.min(winWidth, effectiveWidth);
  const initHeight = props.autoHeight ? "auto" : Math.min(maxAvailableHeight, effectiveHeight as number);

  const [closing, setClosing] = useState(false);
  const [opening, setOpening] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isAnimating, setIsAnimating] = React.useState(false);
  const prevMaxRef = React.useRef(props.max);
  const prevMinRef = React.useRef(props.min);

  React.useEffect(() => {
    const timer = setTimeout(() => setOpening(false), 250);
    return () => clearTimeout(timer);
  }, []);

  React.useEffect(() => {
    if (prevMaxRef.current !== props.max || prevMinRef.current !== props.min) {
      setIsAnimating(true);
      const timer = setTimeout(() => setIsAnimating(false), 300);
      prevMaxRef.current = props.max;
      prevMinRef.current = props.min;
      return () => clearTimeout(timer);
    }
  }, [props.max, props.min]);


  const [state, setState] = useState<WindowState>({
    width: initWidth,
    height: initHeight as any,
    // "+ winWidth" because of the boundary for windows
    x: winWidth + (winWidth - initWidth) / 2 + (props.x || 0),
    // "- minMarginY" because of the boundary for windows
    y: (winHeight - (typeof initHeight === 'number' ? initHeight : 400) - taskbarSize - minMarginY) / 2 + (props.y || 0)
  });

  const [stableWidth, setStableWidth] = React.useState(initWidth);
  React.useEffect(() => {
    if (!isResizing && !isDragging && !isAnimating) {
      setStableWidth(props.max ? winWidth : state.width);
    }
  }, [state.width, winWidth, props.max, isResizing, isDragging, isAnimating]);

  useEffect(() => {
    const currentMaxHeight = winHeight - minMarginY - taskbarSize - 16;
    setState((prev) => ({
      ...prev,
      width: Math.min(winWidth, prev.width),
      height: typeof prev.height === 'number' ? Math.min(currentMaxHeight, prev.height) : prev.height
    }));
  }, [winWidth, winHeight, taskbarSize]);

  // Dynamically resize pdf-viewer when orientation changes
  useEffect(() => {
    if (props.id === 'pdf-viewer') {
      const currentMaxHeight = winHeight - minMarginY - taskbarSize - 16;
      const newWidth = pdfOrientation === 'vertical' ? 550 : (props.width || 800);
      const newHeight = pdfOrientation === 'vertical' ? 780 : (props.height || 600);
      const w = Math.min(winWidth, newWidth);
      const h = Math.min(currentMaxHeight, newHeight);
      setState((prev) => ({
        ...prev,
        width: w,
        height: h,
        x: winWidth + (winWidth - w) / 2 + (props.x || 0),
        y: (winHeight - h - taskbarSize - minMarginY) / 2 + (props.y || 0)
      }));
    }
  }, [pdfOrientation]);

  // Dynamically resize image-viewer when orientation changes
  useEffect(() => {
    if (props.id === 'image-viewer') {
      const currentMaxHeight = winHeight - minMarginY - taskbarSize - 16;
      const newWidth = imageViewerOrientation === 'vertical' ? 550 : (props.width || 800);
      const newHeight = imageViewerOrientation === 'vertical' ? 780 : (props.height || 600);
      const w = Math.min(winWidth, newWidth);
      const h = Math.min(currentMaxHeight, newHeight);
      setState((prev) => ({
        ...prev,
        width: w,
        height: h,
        x: winWidth + (winWidth - w) / 2 + (props.x || 0),
        y: (winHeight - h - taskbarSize - minMarginY) / 2 + (props.y || 0)
      }));
    }
  }, [imageViewerOrientation]);

  const round = props.max ? "rounded-none" : "rounded-lg";
  const minimized = props.min
    ? "mac-win-minimized"
    : "opacity-100";
  const border = props.max ? "" : "border border-slate-300/30 dark:border-white/5";

  const width = props.max ? winWidth : state.width;

  // The taskbar is exactly 52px tall. 
  // For Desktop, window-bound is top: minMarginY. 
  // For AdminDashboard, it's top: 8 but the top bar is 25px (25+8=33, very close to 32).
  // So winHeight - minMarginY - 52 perfectly hits the top of the taskbar.
  let height: number | string = props.max ? winHeight - minMarginY - 52 : state.height;
  const disableMax = props.aspectRatio !== undefined;

  // Track the iframe's internal theme (for Neram apps that have their own theme toggle)
  const [iframeDark, setIframeDark] = useState<boolean | null>(null);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'IFRAME_THEME_CHANGE' && event.data.appId === props.id) {
        setIframeDark(event.data.isDark);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [props.id]);

  const isMobileMode = width <= 640;

  let actualBgClass = props.bgClassName || 'bg-slate-100 dark:bg-[#1a1b26]';
  let actualForceLightMode = props.forceLightMode;
  let actualForceDarkMode = props.forceDarkMode;

  // 1. If this app is mobileDarkOnly and we are on desktop, force light mode (ignore iframe theme)
  if (props.mobileDarkOnly && !isMobileMode) {
    actualBgClass = 'bg-[#F5F5F7]';
    actualForceLightMode = true;
    actualForceDarkMode = false;
  }
  // 2. Otherwise, if the iframe explicitly reported its theme, follow it
  else if (iframeDark !== null) {
    if (iframeDark) {
      actualBgClass = 'bg-[#121212]';
      actualForceLightMode = false;
      actualForceDarkMode = true;
    } else {
      actualBgClass = 'bg-[#F5F5F7]';
      actualForceLightMode = true;
      actualForceDarkMode = false;
    }
  }

  const children = React.cloneElement(props.children as React.ReactElement, {
    width: stableWidth
  });

  const displayTitle =
    props.id === 'text-file-viewer' && textFileViewerData?.title ? textFileViewerData.title :
      props.id === 'pdf-viewer' && pdfTitle ? pdfTitle :
        props.id === 'image-viewer' && imageViewerTitle ? imageViewerTitle :
          props.title;

  return (
    <Rnd
      bounds="parent"
      size={{
        width: width,
        height: height
      }}
      position={{
        x: props.max
          ? winWidth // because of boundary
          : Math.min(
            // "winWidth * 2" because of the boundary for windows
            winWidth * 2 - minMarginX,
            Math.max(
              // "+ winWidth" because we add a boundary for windows
              winWidth - state.width + minMarginX,
              state.x
            )
          ),
        y: props.max
          ? 0 // 0 inside boundary = minMarginY (32px) absolutely on screen
          : Math.min(
            // "- minMarginY" because of the boundary for windows
            winHeight - minMarginY - (taskbarSize + 15 + minMarginY),
            Math.max(0, state.y)
          )
      }}
      onDragStart={() => setIsDragging(true)}
      onDrag={(e, d) => {
        // If maximized and dragged down, detach and restore
        if (props.max && d.y > 5) {
          props.setMax(props.id);

          // Center the restored window under the mouse cursor
          const mouseEvent = e as MouseEvent;
          const touchEvent = e as TouchEvent;
          const clientX = mouseEvent.clientX || touchEvent.touches?.[0]?.clientX || 0;

          // winWidth is the offset because of the window-bound -100% left property
          const newX = clientX + winWidth - (state.width / 2);
          setState({ ...state, x: newX, y: 0 });
        }
      }}
      onDragStop={(e, d) => {
        setIsDragging(false);

        // Only save position if the window is NOT maximized.
        // Otherwise, clicking the restore button misregisters as a drag at (0,0) and overwrites the saved position!
        if (!props.max) {
          setState({ ...state, x: d.x, y: Math.max(0, d.y) });
        }

        // Windows-style snap to top to maximize
        if (d.y <= 0 && !disableMax && !props.max) {
          props.setMax(props.id);
        }
      }}
      onResizeStart={() => setIsResizing(true)}
      onResizeStop={(e, direction, ref, delta, position) => {
        setIsResizing(false);
        setState({
          ...state,
          width: parseInt(ref.style.width),
          height: parseInt(ref.style.height),
          ...position
        });
      }}
      minWidth={props.minWidth ? props.minWidth : 200}
      minHeight={props.autoHeight ? undefined : (props.minHeight ? props.minHeight : 150)}
      maxHeight={props.max ? undefined : maxAvailableHeight}
      maxWidth={props.max ? undefined : winWidth}
      dragHandleClassName="window-bar"
      disableDragging={false}
      enableResizing={!props.max}
      lockAspectRatio={props.aspectRatio}
      lockAspectRatioExtraHeight={props.aspectRatio ? appBarHeight : undefined}
      style={{
        zIndex: props.z,
        transition: (!isDragging && !isResizing) ? "width 0.3s cubic-bezier(0.2, 0, 0, 1), height 0.3s cubic-bezier(0.2, 0, 0, 1), transform 0.3s cubic-bezier(0.2, 0, 0, 1)" : "none",
        willChange: "width, height, transform",
        maxHeight: props.max ? 'none' : maxAvailableHeight,
        maxWidth: props.max ? 'none' : winWidth
      }}
      onMouseDown={() => props.focus(props.id)}
      className={`${minimized} pointer-events-auto`}
      id={`window-${props.id}`}
    >
      <div className={`w-full h-full flex flex-col overflow-hidden ${round} ${border} shadow-lg shadow-black/30 ${actualBgClass} ${closing ? 'mac-win-closing' : (opening ? 'mac-win-opening' : '')}`}>
        {props.id === 'files' ? (
          <div className="absolute right-0 top-0 z-50 h-[34px] flex pointer-events-auto" onDoubleClick={() => !disableMax && props.setMax(props.id)}>
            <WindowsControls
              id={props.id}
              max={props.max}
              aspectRatio={props.aspectRatio}
              setMax={props.setMax}
              setMin={props.setMin}
              close={props.close}
              setClosing={setClosing}
              forceLightMode={actualForceLightMode}
              forceDarkMode={actualForceDarkMode}
              onCloseStart={props.onCloseStart}
            />
          </div>
        ) : props.id === 'chrome' ? (
          <div className="absolute right-0 top-0 z-50 h-[34px] flex pointer-events-auto" onDoubleClick={() => !disableMax && props.setMax(props.id)}>
            <div className="window-bar w-full h-full absolute right-0 top-0 bg-transparent z-40"></div>
            <WindowsControls
              id={props.id}
              max={props.max}
              aspectRatio={props.aspectRatio}
              setMax={props.setMax}
              setMin={props.setMin}
              close={props.close}
              setClosing={setClosing}
              forceLightMode={actualForceLightMode}
              forceDarkMode={actualForceDarkMode}
              onCloseStart={props.onCloseStart}
            />
          </div>
        ) : (
          <div
            className="window-bar relative h-8 flex items-center px-3 bg-transparent select-none shrink-0"
            onDoubleClick={() => !disableMax && props.setMax(props.id)}
          >
            <WindowsControls
              id={props.id}
              max={props.max}
              aspectRatio={props.aspectRatio}
              setMax={props.setMax}
              setMin={props.setMin}
              close={props.close}
              setClosing={setClosing}
              forceLightMode={actualForceLightMode}
              forceDarkMode={actualForceDarkMode}
              onCloseStart={props.onCloseStart}
            />
            {props.id === 'resume' && (
              <div className="absolute right-[136px] top-0 h-full flex items-center pointer-events-auto">
                <button
                  className={`flex items-center justify-center w-8 h-8 rounded hover:bg-black/10 active:bg-black/20 dark:hover:bg-white/10 dark:active:bg-white/20 transition-colors outline-none ${actualForceDarkMode ? 'text-white' : (actualForceLightMode ? 'text-gray-700' : 'text-c-700')}`}
                  title="Download Resume"
                  onClick={(e) => {
                    e.stopPropagation();
                    const link = useStore.getState().resumeLink;
                    if (!link) return;
                    const match = link.match(/\/d\/([a-zA-Z0-9_-]+)/);
                    if (match && match[1]) {
                      const iframe = document.createElement('iframe');
                      iframe.style.display = 'none';
                      iframe.src = `https://drive.google.com/uc?export=download&id=${match[1]}`;
                      document.body.appendChild(iframe);
                      setTimeout(() => document.body.removeChild(iframe), 5000);
                    } else {
                      window.open(link, "_blank");
                    }
                  }}
                  onTouchEnd={(e) => { e.stopPropagation(); }}
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="7 10 12 15 17 10"></polyline>
                    <line x1="12" y1="15" x2="12" y2="3"></line>
                  </svg>
                </button>
              </div>
            )}
            <div className={`flex items-center gap-2 flex-1 overflow-hidden pointer-events-none ${props.id === 'resume' ? 'pr-44' : 'pr-32'}`}>
              {props.img && (
                <img src={props.img} alt={displayTitle} className="w-4 h-4 object-contain opacity-90" />
              )}
              <span className={`font-medium text-sm select-none overflow-hidden text-ellipsis whitespace-nowrap ${actualForceDarkMode ? 'text-white' : (actualForceLightMode ? 'text-gray-700' : 'text-c-700')}`}>
                {displayTitle}
              </span>
            </div>
          </div>
        )}
        <div
          className="innner-window w-full flex-1 overflow-y-hidden"
          style={{
            willChange: "width, height",
            pointerEvents: (isDragging || isResizing || isAnimating) ? "none" : "auto",
            opacity: (isAnimating && ['resume', 'pdf-viewer', 'image-viewer', 'text-file-viewer', 'contact-me', 'neram', 'neram-student', 'neram-admin', 'neram-legacy-v1', 'elvan', 'elvan-legacy', 'portfolio', 'about-me', 'languages-known', 'education', 'me-image', 'mozhika', 'chrome'].includes(props.id)) ? 0 : 1,
            transition: (isAnimating && ['resume', 'pdf-viewer', 'image-viewer', 'text-file-viewer', 'contact-me', 'neram', 'neram-student', 'neram-admin', 'neram-legacy-v1', 'elvan', 'elvan-legacy', 'portfolio', 'about-me', 'languages-known', 'education', 'me-image', 'mozhika', 'chrome'].includes(props.id)) ? "none" : "opacity 0.3s ease-in"
          }}
        >
          {children}
        </div>
      </div>
    </Rnd>
  );
};

export default Window;
