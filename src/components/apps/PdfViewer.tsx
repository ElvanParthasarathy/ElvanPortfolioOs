import React, { useState, useEffect } from "react";
import { useStore } from "~/stores";

export default function PdfViewerApp() {
  const storeLink = useStore((state) => state.pdfLink);
  const [link, setLink] = useState(storeLink);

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
    <div className="w-full h-full flex flex-col bg-white dark:bg-[#1e1e1e] overflow-hidden">
      <iframe
        src={embedLink}
        className="flex-1 w-full border-0 block"
        style={{ height: '100%', width: '100%' }}
        title="PDF Viewer"
        allow="autoplay"
      />
    </div>
  );
}
