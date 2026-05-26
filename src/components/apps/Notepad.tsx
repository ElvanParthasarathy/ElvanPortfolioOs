import React, { useState } from "react";

export default function Notepad() {
  const [content, setContent] = useState("");

  return (
    <div className="notepad h-full w-full flex flex-col">
      <div className="windowScreen flex flex-col h-full w-full" data-dock="true">
        <div className="flex text-xs py-2 topBar">
          <div className="mx-2">File</div>
          <div className="mx-4">Edit</div>
          <div className="mx-4">View</div>
        </div>
        <div className="restWindow h-full flex-grow relative">
          <div className="w-full h-full overflow-hidden absolute">
            <textarea 
              className="noteText win11Scroll" 
              id="textpad" 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              spellCheck={false}
              autoFocus
            />
          </div>
        </div>
      </div>
    </div>
  );
}
