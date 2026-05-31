import React, { useState, useEffect } from "react";

interface BootProps {
  restart: boolean;
  sleep: boolean;
  setBooting: (value: boolean | ((prevVar: boolean) => boolean)) => void;
  isLoaded?: boolean;
}

export default function MobileBoot({ restart, sleep, setBooting, isLoaded }: BootProps) {
  // If we are sleeping, start in the "sleep" phase. Otherwise start booting.
  const [phase, setPhase] = useState<"fade-in" | "visible" | "fade-logo" | "fade-bg" | "done" | "sleep">(
    sleep ? "sleep" : "fade-in"
  );
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);

  // Minimum display time so the boot feels intentional
  useEffect(() => {
    if (sleep) return;
    const timer = setTimeout(() => {
      setMinTimeElapsed(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, [sleep]);

  // Fade in the logo after a tiny delay for smoothness
  useEffect(() => {
    if (sleep) return;
    const timer = setTimeout(() => {
      setPhase("visible");
    }, 100);
    return () => clearTimeout(timer);
  }, [sleep]);

  // When everything is loaded and min time passed, begin by fading out the logo ONLY
  useEffect(() => {
    if (sleep) return;
    if (isLoaded && minTimeElapsed && phase === "visible") {
      setPhase("fade-logo");
    }
  }, [isLoaded, minTimeElapsed, phase, sleep]);

  // Handle the sequential fade out steps
  useEffect(() => {
    if (phase === "fade-logo") {
      // Wait for logo to fade out into black, then fade the black background
      const timer = setTimeout(() => {
        setPhase("fade-bg");
      }, 500); // logo fade duration
      return () => clearTimeout(timer);
    } else if (phase === "fade-bg") {
      // Wait for black background to fade out, then unmount
      const timer = setTimeout(() => {
        setPhase("done");
        setBooting(false);
      }, 600); // background fade duration
      return () => clearTimeout(timer);
    }
  }, [phase, setBooting]);

  const handleClick = () => {
    // Only wake up if we are currently sleeping
    if (sleep && phase === "sleep") {
      setPhase("fade-bg"); // smoothly fade out the black screen to reveal desktop
    }
  };

  return (
    <div
      className="size-full absolute inset-0 z-[999999] bg-black flex flex-col items-center justify-center"
      onClick={handleClick}
      style={{
        opacity: phase === "fade-bg" || phase === "done" ? 0 : 1,
        transition: "opacity 600ms ease-in-out",
        pointerEvents: phase === "fade-bg" || phase === "done" ? "none" : "auto",
      }}
    >
      {!sleep && (
        <>
          <img
            src="/img/ui/jv2tra.svg"
            alt="JAI Logo"
            className="animate-mobile-ott-grow"
            style={{
              width: "100px",
              height: "auto",
              objectFit: "contain",
              // The logo is only visible during the "visible" phase. It fades out during "fade-logo".
              opacity: phase === "visible" ? 1 : 0,
              transition: phase === "fade-in" ? "opacity 1200ms ease-in-out" : "opacity 500ms ease-in-out",
            }}
          />
          <style>{`
            @keyframes mobile-ott-grow {
              0% { transform: scale(0.95); }
              100% { transform: scale(1.1); }
            }
            .animate-mobile-ott-grow {
              animation: mobile-ott-grow 5s cubic-bezier(0.25, 1, 0.5, 1) forwards;
            }
          `}</style>
        </>
      )}

      {/* Sleep Screen Indicator */}
      {sleep && phase === "sleep" && (
        <div className="absolute inset-0 cursor-pointer flex items-end justify-center pb-20">
          <div className="flex flex-col items-center gap-4 animate-[pulse_4s_ease-in-out_infinite]">
            <span className="text-sm text-white/50 font-medium tracking-wide drop-shadow-md">
              Tap anywhere to wake
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
