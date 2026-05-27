import React, { useState, useEffect } from "react";
import { useStore } from "~/stores";

export default function ResumeApp() {
  const storeLink = useStore.getState().resumeLink;
  const [link, setLink] = useState(storeLink);
  const [loading, setLoading] = useState(!storeLink);

  useEffect(() => {
    if (!storeLink) {
      import('~/services/firestoreService').then(({ getPortfolioSection }) => {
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
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-sm font-medium text-gray-500">Loading document...</p>
        </div>
      </div>
    );
  }

  if (!link) {
    return (
      <div className="flex items-center justify-center h-full bg-white dark:bg-[#1e1e1e] text-gray-800 dark:text-gray-200">
        <div className="text-center p-6">
          <span className="i-mdi:file-alert text-5xl text-gray-400 mb-4 inline-block"></span>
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

  return (
    <div className="w-full h-full flex flex-col bg-white dark:bg-[#1e1e1e] overflow-hidden">
      <iframe
        src={embedLink}
        className="flex-1 w-full border-0 block"
        style={{ height: '100%', width: '100%' }}
        title="Resume"
        allow="autoplay"
      />
    </div>
  );
}
