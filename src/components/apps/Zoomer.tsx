import React, { useState } from "react";

export default function Zoomer() {
  const [scale, setScale] = useState(0.95);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-white dark:bg-[#1e1e1e] text-black dark:text-white p-8">
      <h1 className="text-2xl font-bold mb-6">Icon Zoom Tweaker</h1>
      
      <div 
        className="relative overflow-hidden mb-8 shadow-xl flex-shrink-0"
        style={{
          width: 256,
          height: 256,
          borderRadius: "50%",
          background: "linear-gradient(to bottom, #f5f6f7, #f6f6f7)"
        }}
      >
        <img 
          src="img/icons/image.png" 
          alt="Icon Preview" 
          style={{
            width: "100%",
            height: "100%",
            transform: `scale(${scale})`,
            transformOrigin: "center center",
            pointerEvents: "none"
          }}
        />
      </div>

      <div className="w-full max-w-md flex flex-col gap-4">
        <div className="flex justify-between font-mono text-lg">
          <span>Scale:</span>
          <span className="font-bold text-blue-500">{scale.toFixed(3)}</span>
        </div>
        
        <input 
          type="range" 
          min="0.5" 
          max="1.5" 
          step="0.01" 
          value={scale}
          onChange={(e) => setScale(parseFloat(e.target.value))}
          className="w-full cursor-pointer h-2 bg-gray-200 rounded-lg appearance-none dark:bg-gray-700"
        />
        
        <p className="text-center text-sm text-gray-500 mt-4">
          Drag the slider to adjust the padding of the white notepad.<br/>
          Find the perfect value and tell it back in the chat!
        </p>
      </div>
    </div>
  );
}
