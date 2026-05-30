import React, { useRef } from "react";
import Slider from "react-rangeslider";
import "react-rangeslider/lib/index.css";
import { music } from "~/shared/configs";
import { useStore } from "~/shared/stores";
import { useClickOutside } from "~/shared/hooks";
import { 
  MdWifi, 
  MdBluetooth, 
  MdRssFeed 
} from "react-icons/md";
import { 
  IoMoon, 
  IoSunny, 
  IoVolumeHigh 
} from "react-icons/io5";
import { 
  BsBrightnessAltHigh, 
  BsFullscreenExit, 
  BsFullscreen, 
  BsPauseFill, 
  BsPlayFill 
} from "react-icons/bs";

interface SliderProps {
  Icon: React.ElementType;
  value: number;
  setValue: (value: number) => void;
}

const SliderComponent = ({ Icon, value, setValue }: SliderProps) => (
  <div className="slider flex">
    <div className="size-7 flex-center bg-c-100" border="t l b c-300 rounded-l-full">
      <Icon className="text-xs text-c-500" />
    </div>
    <Slider
      min={1}
      max={100}
      value={value}
      tooltip={false}
      orientation="horizontal"
      onChange={(v: number) => setValue(v)}
    />
  </div>
);

interface CCMProps {
  toggleControlCenter: () => void;
  toggleAudio: (target: boolean) => void;
  setBrightness: (value: number) => void;
  setVolume: (value: number) => void;
  playing: boolean;
  btnRef: React.RefObject<HTMLDivElement>;
}

export default function ControlCenterMenu({
  toggleControlCenter,
  toggleAudio,
  setBrightness,
  setVolume,
  playing,
  btnRef
}: CCMProps) {
  const controlCenterRef = useRef<HTMLDivElement>(null);
  const { dark, wifi, brightness, bluetooth, airdrop, fullscreen, volume } = useStore(
    (state) => ({
      dark: state.dark,
      wifi: state.wifi,
      brightness: state.brightness,
      bluetooth: state.bluetooth,
      airdrop: state.airdrop,
      fullscreen: state.fullscreen,
      volume: state.volume
    })
  );
  
  const { toggleWIFI, toggleBluetooth, toggleAirdrop, toggleDark, toggleFullScreen } =
    useStore((state) => ({
      toggleWIFI: state.toggleWIFI,
      toggleBluetooth: state.toggleBluetooth,
      toggleAirdrop: state.toggleAirdrop,
      toggleDark: state.toggleDark,
      toggleFullScreen: state.toggleFullScreen
    }));

  useClickOutside(controlCenterRef, toggleControlCenter, [btnRef]);

  return (
    <div
      className="w-80 h-96 max-w-full shadow-menu p-2.5 text-c-black bg-c-100/70 animate-in slide-in-from-top-4 fade-in duration-200 ease-out"
      pos="fixed top-9.5 right-0 sm:right-1.5"
      border="~ menu rounded-2xl"
      grid="~ cols-4 rows-5 gap-2"
      ref={controlCenterRef}
    >
      <div className="cc-grid row-span-2 col-span-2 p-2 flex flex-col justify-around">
        <div className="hstack space-x-2">
          <div className={`${wifi ? "cc-btn" : "cc-btn-active"}`} onClick={toggleWIFI}>
            <MdWifi className="text-base" />
          </div>
          <div p="t-0.5">
            <div className="font-medium leading-4">Wi-Fi</div>
            <div className="cc-text">{wifi ? "Home" : "Off"}</div>
          </div>
        </div>
        <div className="hstack space-x-2">
          <div
            className={`${bluetooth ? "cc-btn" : "cc-btn-active"}`}
            onClick={toggleBluetooth}
          >
            <MdBluetooth className="text-base" />
          </div>
          <div p="t-0.5">
            <div className="font-medium leading-4">Bluetooth</div>
            <div className="cc-text">{bluetooth ? "On" : "Off"}</div>
          </div>
        </div>
        <div className="hstack space-x-2">
          <div
            className={`${airdrop ? "cc-btn" : "cc-btn-active"}`}
            onClick={toggleAirdrop}
          >
            <MdRssFeed className="text-base" />
          </div>
          <div p="t-0.5">
            <div className="font-medium leading-4">AirDrop</div>
            <div className="cc-text">{airdrop ? "Contacts Only" : "Off"}</div>
          </div>
        </div>
      </div>
      <div className="cc-grid col-span-2 p-2 hstack space-x-3">
        <div className={`${dark ? "cc-btn" : "cc-btn-active"}`} onClick={toggleDark}>
          {dark ? (
            <IoMoon className="text-base" />
          ) : (
            <IoSunny className="text-base" />
          )}
        </div>
        <div font-medium>{dark ? "Dark Mode" : "Light Mode"}</div>
      </div>
      <div className="cc-grid flex-center flex-col">
        <BsBrightnessAltHigh className="text-xl" />
        <span text="xs center" font="leading-3.5">
          Keyboard Brightness
        </span>
      </div>
      <div
        className="cc-grid flex-center flex-col cursor-default"
        onClick={() => toggleFullScreen(!fullscreen)}
      >
        {fullscreen ? (
          <BsFullscreenExit className="text-base" />
        ) : (
          <BsFullscreen className="text-base" />
        )}
        <span text="xs center" font="leading-3.5" m="t-1.5">
          {fullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
        </span>
      </div>
      <div className="cc-grid col-span-4 px-2.5 py-2 space-y-1 flex flex-col justify-around">
        <span className="font-medium ml-0.5">Display</span>
        <SliderComponent Icon={IoSunny} value={brightness} setValue={setBrightness} />
      </div>
      <div className="cc-grid col-span-4 px-2.5 py-2 space-y-1 flex flex-col justify-around">
        <span className="font-medium ml-0.5">Sound</span>
        <SliderComponent Icon={IoVolumeHigh} value={volume} setValue={setVolume} />
      </div>
      <div className="player cc-grid col-span-4 hstack space-x-2.5" p="y-2 l-2 r-4">
        <img className="w-12 rounded-lg" src={music.cover} alt="cover art" />
        <div flex-1>
          <div className="font-medium">{music.title}</div>
          <div className="cc-text">{music.artist}</div>
        </div>
        {playing ? (
          <BsPauseFill className="text-2xl play" onClick={() => toggleAudio(false)} />
        ) : (
          <BsPlayFill className="text-2xl pause" onClick={() => toggleAudio(true)} />
        )}
      </div>
    </div>
  );
}
