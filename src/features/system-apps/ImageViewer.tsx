import React, { useState, useEffect } from "react";
import { useStore } from "~/shared/stores";

export default function ImageViewerApp() {
  const link = useStore((state) => state.imageViewerLink);

  if (!link) {
    return (
      <div className="flex items-center justify-center h-full bg-[#efefef] dark:bg-[#1e1e1e] text-gray-800 dark:text-gray-200">
        <div className="text-center p-6">
          <span className="i-mdi:image-off-outline text-5xl text-gray-400 mb-4 inline-block"></span>
          <h2 className="text-xl font-medium mb-2">No Image Selected</h2>
          <p className="text-sm text-gray-500 max-w-sm mx-auto">
            Please open an image file from the File Manager to view it here.
          </p>
        </div>
      </div>
    );
  }

  // Convert Google Drive view link to direct optimized image link (using lh3.googleusercontent.com)
  let imgUrl = link;
  const DRIVE_REGEX = /(?:https?:\/\/)?(?:drive\.google\.com\/(?:file\/d\/|open\?id=)|lh3\.googleusercontent\.com\/d\/)([a-zA-Z0-9_-]+)/;
  const match = link.match(DRIVE_REGEX);
  if (match && match[1]) {
    // s0 requests the original full resolution image natively without redirecting through uc?export=view
    imgUrl = `https://lh3.googleusercontent.com/d/${match[1]}=s0`;
  }

  return (
    <div className="w-full h-full flex flex-col bg-[#efefef] dark:bg-[#1e1e1e] overflow-hidden items-center justify-center p-4">
      <img
        src={imgUrl}
        alt="Image"
        className="max-w-full max-h-full object-contain rounded drop-shadow-md"
        loading="lazy"
      />
    </div>
  );
}
