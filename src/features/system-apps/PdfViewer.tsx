import React, { useState, useEffect } from "react";
import { useStore } from "~/shared/stores";
import { useIsMobileOS } from "~/shared/contexts/MobileOSContext";

export default function PdfViewerApp() {
  const storeLink = useStore((state) => state.pdfLink);
  const [link, setLink] = useState(storeLink);
  const isMobileOS = useIsMobileOS();

  useEffect(() => {
    setLink(storeLink);
  }, [storeLink]);

  if (!link) {
    return (
      <div className="flex items-center justify-center h-full bg-white dark:bg-[#1e1e1e] text-gray-800 dark:text-gray-200">
        <div className="text-center p-6">
          <span className="i-mdi:file-alert text-5xl text-gray-400 mb-4 inline-block"></span>
          <h2 className="text-xl font-medium mb-2">No Document Selected</h2>
          <p className="text-sm text-gray-500 max-w-md">
            Please open a PDF file from the File Manager to view it here.
          </p>
        </div>
      </div>
    );
  }

  // Google Drive links usually look like: https://drive.google.com/file/d/1KFv.../view?usp=drive_link
  // To embed them properly, we can convert /view to /preview
  let embedLink = link.replace(/\/view\??.*/, '/preview');

  // If it's a direct PDF link, force the browser's PDF viewer to fit it to the window
  if (embedLink.toLowerCase().includes('.pdf')) {
    if (!embedLink.includes('#')) {
      embedLink += '#view=Fit';
    }
  }

  return (
    <div className="w-full h-full flex flex-col bg-[#0f0f0f] overflow-hidden pt-3 relative">
      <div className="flex-1 relative w-full">
        <iframe
          src={embedLink}
          className="absolute border-0 block"
          style={isMobileOS ? {
            width: '125%',
            height: '125%',
            transform: 'scale(0.8)',
            transformOrigin: '0 0'
          } : {
            width: '100%',
            height: '100%'
          }}
          title="PDF Viewer"
          allow="autoplay"
        />
      </div>
    </div>
  );
}
