import React from "react";
import { useAudioContext } from "~/context/AudioContext";
import { music } from "~/configs";
import { BsPlayFill, BsPauseFill } from "react-icons/bs";

export default function AppleMusic() {
  const { audioState, controls } = useAudioContext();
  const playing = audioState.playing;

  const toggleAudio = (target: boolean) => {
    if (target) controls.play();
    else controls.pause();
  };

  return (
    <div className="size-full bg-[#1e1e1e] text-white flex flex-col items-center justify-center p-8 relative">
      <div className="absolute top-6 left-6 text-2xl font-bold tracking-tight text-white/90">
        Music
      </div>
      
      <div className="flex flex-col items-center justify-center max-w-sm w-full gap-6 mt-8">
        <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-2xl overflow-hidden shadow-2xl bg-black/40 border border-white/10">
          <img 
            src={music.cover} 
            alt="Album Cover" 
            className="w-full h-full object-cover"
          />
        </div>

        <div className="text-center space-y-1">
          <h2 className="text-2xl font-bold text-white">{music.title}</h2>
          <p className="text-lg text-white/60">{music.artist}</p>
        </div>

        <div className="w-full max-w-[280px] mt-4 flex items-center justify-center">
          <button 
            className="w-16 h-16 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors shadow-lg"
            onClick={() => toggleAudio(!playing)}
          >
            {playing ? (
              <BsPauseFill className="text-4xl text-white ml-0.5" />
            ) : (
              <BsPlayFill className="text-4xl text-white ml-1.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
