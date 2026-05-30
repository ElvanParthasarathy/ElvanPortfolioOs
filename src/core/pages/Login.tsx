import React, { useState, useEffect } from "react";
import { wallpapers, user } from "~/shared/configs";
import type { MacActions } from "~/shared/types";
import moment from "moment";
import { useStore } from "~/shared/stores";
import {
  RiRestartLine,
  RiShutDownLine
} from "react-icons/ri";
import { MdModeNight } from "react-icons/md";

export default function Login(props: MacActions) {
  const tamilDays = [
    "ஞாயிறு",
  "திங்கள்",
  "செவ்வாய்",
  "அறிவன்",
  "வியாழன்",
  "வெள்ளி",
  "காரி",
];

const tamilMonths = [
  "ஜனவரி",
  "ஃபிப்ரவரி",
  "மார்ச்",
  "ஏப்ரல்",
  "மே",
  "ஜூன்",
  "ஜூலை",
  "ஆகஸ்ட்",
  "செப்டம்பர்",
  "அக்டோபர்",
  "நவம்பர்",
  "டிசம்பர்",
];

  const getTamilDate = () => {
    const d = new Date();
    return (
      <>
        <span style={{ fontFamily: '"Mukta Malar", sans-serif' }}>{tamilDays[d.getDay()]}</span>
        <span style={{ fontFamily: '"Google Sans", sans-serif' }}>, {d.getDate()} </span>
        <span style={{ fontFamily: '"Mukta Malar", sans-serif' }}>{tamilMonths[d.getMonth()]}</span>
      </>
    );
  };

const [password, setPassword] = useState("");
const dark = useStore((state) => state.dark);
const [isloginOpen, setIsLoginOpen] = useState(false);
const [time, setTime] = useState(moment().format("h:mm"));
  const [date, setDate] = useState<React.ReactNode>(getTamilDate());

useEffect(() => {
  const interval = setInterval(() => {
    setTime(moment().format("h:mm"));
    setDate(getTamilDate());
  }, 1000);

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

  return () => clearInterval(interval);
}, [dark, props.onLoaded]);

const keyPress = (e: React.KeyboardEvent) => {
  const keyCode = e.key;
  if (keyCode === "Enter") {
    props.setLogin(true);
  } else if (keyCode === "Escape") {
    setIsLoginOpen(false);
  }
};

const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
  setPassword(e.target.value);
};

  const [loggingIn, setLoggingIn] = useState(false);

  // Click anywhere to wake / open login prompt
  const handleScreenClick = (e: React.MouseEvent) => {
    if (loggingIn) return;
    setLoggingIn(true);
    setTimeout(() => {
      props.setLogin(true);
    }, 500); // Wait for the transition to finish
  };

  return (
    <div
      className={`size-full login text-center relative flex flex-col justify-between items-center pb-20 pt-16 sm:pt-24 cursor-pointer transition-transform duration-500 ease-in-out transform ${loggingIn ? "-translate-y-full" : "translate-y-0"}`}
      style={{
        background: `url(${dark ? wallpapers.night : wallpapers.day}) center/cover no-repeat`,
      }}
      onClick={handleScreenClick}
    >
      {/* Top: Time and Date */}
      <div className="text-white flex flex-col items-center drop-shadow-md cursor-default pointer-events-none">
        <div className="text-7xl sm:text-[100px] font-bold tracking-tight leading-none opacity-95" style={{ fontFamily: '"Google Sans", sans-serif' }}>
          {time}
        </div>
        <div className="text-lg sm:text-xl font-medium tracking-wide mt-2 opacity-90">
          {date}
        </div>
      </div>

      {/* Bottom: Login Prompt */}
      <div className="absolute bottom-12 inset-x-0 mx-auto flex flex-col items-center animate-in slide-in-from-bottom-4 fade-in duration-700 pointer-events-none">
        <div 
          className="text-white/70 text-[11px] drop-shadow-md animate-pulse font-semibold tracking-wide"
          style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}
        >
          Click anywhere to log in
        </div>
      </div>
    </div>
  );
}
