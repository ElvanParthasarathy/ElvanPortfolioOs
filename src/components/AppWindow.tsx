import React from "react";
import { Rnd } from "react-rnd";
import { minMarginX, minMarginY, appBarHeight } from "~/utils";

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
  setMax: (id: string, target?: boolean) => void;
  setMin: (id: string) => void;
  close: (id: string) => void;
}

interface WindowProps extends TrafficProps {
  title: string;
  min: boolean;
  width?: number;
  height?: number;
  minWidth?: number;
  minHeight?: number;
  x?: number;
  y?: number;
  z: number;
  focus: (id: string) => void;
  children: React.ReactNode;
}

interface WindowState {
  width: number;
  height: number;
  x: number;
  y: number;
}

const WindowsControls = ({ id, close, aspectRatio, max, setMax, setMin, setClosing }: TrafficProps & { setClosing: (b: boolean) => void }) => {
  const disableMax = aspectRatio !== undefined;

  const closeWindow = (e: React.MouseEvent | React.TouchEvent): void => {
    e.stopPropagation();
    setClosing(true);
    setTimeout(() => close(id), 200);
  };

  return (
    <div className="absolute right-0 top-0 h-6 flex flex-row items-stretch select-none z-30">


      {/* Minimize Button */}
      <button
        className="flex items-center justify-center w-9 h-full hover:bg-slate-300/35 active:bg-slate-350/50 dark:hover:bg-slate-700/50 dark:active:bg-slate-600/70 transition-colors text-c-700 outline-none"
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
        className={`flex items-center justify-center w-9 h-full transition-colors text-c-700 outline-none ${
          disableMax
            ? "opacity-40 cursor-not-allowed"
            : "hover:bg-slate-300/35 active:bg-slate-350/50 dark:hover:bg-slate-700/50 dark:active:bg-slate-600/70"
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
        className="flex items-center justify-center w-11 h-full hover:bg-[#e81123] hover:text-white active:bg-[#f1707a] transition-colors text-c-700 outline-none rounded-tr-lg"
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

const Window = (props: WindowProps) => {
  const dockSize = useStore((state) => state.dockSize);
  const { winWidth, winHeight } = useWindowSize();

  const maxAvailableHeight = winHeight - minMarginY - dockSize - 16;

  const initWidth = Math.min(winWidth, props.width || 640);
  const initHeight = Math.min(maxAvailableHeight, props.height || 400);

  const [closing, setClosing] = useState(false);

  const [state, setState] = useState<WindowState>({
    width: initWidth,
    height: initHeight,
    // "+ winWidth" because of the boundary for windows
    x: winWidth + (winWidth - initWidth) / 2 + (props.x || 0),
    // "- minMarginY" because of the boundary for windows
    y: (winHeight - initHeight - dockSize - minMarginY) / 2 + (props.y || 0)
  });

  useEffect(() => {
    const currentMaxHeight = winHeight - minMarginY - dockSize - 16;
    setState((prev) => ({
      ...prev,
      width: Math.min(winWidth, prev.width),
      height: Math.min(currentMaxHeight, prev.height)
    }));
  }, [winWidth, winHeight, dockSize]);

  const round = "rounded-lg";
  const minimized = props.min
    ? "opacity-0 invisible transition-opacity duration-300"
    : "";
  const border = "border border-slate-300/30 dark:border-white/5";
  const width = props.max ? winWidth : state.width;
  const height = props.max ? winHeight - minMarginY - dockSize - 12 : state.height;
  const disableMax = props.aspectRatio !== undefined;

  const children = React.cloneElement(props.children as React.ReactElement, {
    width: width
  });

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
              winHeight - minMarginY - (dockSize + 15 + minMarginY),
              Math.max(0, state.y)
            )
      }}
      onDragStop={(e, d) => {
        setState({ ...state, x: d.x, y: d.y });
      }}
      onResizeStop={(e, direction, ref, delta, position) => {
        setState({
          ...state,
          width: parseInt(ref.style.width),
          height: parseInt(ref.style.height),
          ...position
        });
      }}
      minWidth={props.minWidth ? props.minWidth : 200}
      minHeight={props.minHeight ? props.minHeight : 150}
      dragHandleClassName="window-bar"
      disableDragging={props.max}
      enableResizing={!props.max}
      lockAspectRatio={props.aspectRatio}
      lockAspectRatioExtraHeight={props.aspectRatio ? appBarHeight : undefined}
      style={{ zIndex: props.z }}
      onMouseDown={() => props.focus(props.id)}
      className={minimized}
      id={`window-${props.id}`}
    >
      <div className={`w-full h-full flex flex-col overflow-hidden ${round} ${border} shadow-lg shadow-black/30 bg-slate-100 dark:bg-[#1a1b26] ${closing ? 'mac-win-closing' : 'mac-win-opening'}`}>
        <div
          className="window-bar relative h-6 text-center bg-c-200"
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
          />
          <span className="font-semibold text-c-700">{props.title}</span>
        </div>
        <div className="innner-window w-full flex-1 overflow-y-hidden">{children}</div>
      </div>
    </Rnd>
  );
};

export default Window;
