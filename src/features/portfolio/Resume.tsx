import { MdWarning } from "react-icons/md";
import React, { useState, useEffect } from "react";
import { useStore } from "~/shared/stores";
import { useIsMobileOS } from "~/shared/contexts/MobileOSContext";
import { IoDownloadOutline } from "react-icons/io5";

export default function ResumeApp() {
  const storeLink = useStore.getState().resumeLink;
  const [link, setLink] = useState(storeLink);
  const [loading, setLoading] = useState(!storeLink);
  const isMobileOS = useIsMobileOS();

  useEffect(() => {
    if (!storeLink) {
      import('~/shared/services/firestoreService').then(({ getPortfolioSection }) => {
        getPortfolioSection('settings').then(data => {
          if (data && data.resumeLink) {
            setLink(data.resumeLink);
            useStore.getState().setResumeLink(data.resumeLink);
          }
          setLoading(false);
        }).catch(err => {
          console.error("Failed to fetch resume:", err);
          setLoading(false);
        });
      });
    }
  }, [storeLink]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-white dark:bg-[#1e1e1e] text-gray-800 dark:text-gray-200">
        <div className="flex flex-col items-center">
          <i className="ri-loader-4-line text-4xl text-blue-500 animate-spin mb-4"></i>
          <p className="text-sm font-medium text-gray-500">Loading document...</p>
        </div>
      </div>
    );
  }

  if (!link) {
    return (
      <div className="flex items-center justify-center h-full bg-white dark:bg-[#1e1e1e] text-gray-800 dark:text-gray-200">
        <div className="text-center p-6">
          <MdWarning className="text-5xl text-gray-400 mb-4 inline-block" />
          <h2 className="text-xl font-medium mb-2">Resume Not Configured</h2>
          <p className="text-sm text-gray-500 max-w-md">
            Please configure your Google Drive resume link in the OS Settings (Admin Panel) to view it here.
          </p>
        </div>
      </div>
    );
  }

  // Google Drive links usually look like: https://drive.google.com/file/d/1KFv.../view?usp=drive_link
  // To embed them properly, we can convert /view to /preview
  // (Note: uc?export=view triggers a download, so we must use /preview)
  const embedLink = link.replace(/\/view\??.*/, '/preview');
  
  // Extract file ID to create a direct download link
  const idMatch = link.match(/\/d\/([a-zA-Z0-9_-]+)/);
  const downloadLink = idMatch ? `https://drive.google.com/uc?export=download&id=${idMatch[1]}` : link;

  return (
    <div className="w-full h-full flex flex-col bg-[#0f0f0f] overflow-hidden pt-3 relative">
      <iframe
        src={embedLink}
        className="flex-1 w-full border-0 block"
        style={{ height: '100%', width: '100%' }}
        title="Resume"
        allow="autoplay"
      />
      {isMobileOS && (
        <a 
          href={downloadLink}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-6 right-6 w-12 h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center justify-center shadow-lg transition-colors z-50 cursor-pointer"
        >
          <IoDownloadOutline className="text-2xl" />
        </a>
      )}
    </div>
  );
}
