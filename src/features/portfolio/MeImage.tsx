import { MdOutlineImageNotSupported } from "react-icons/md";
import React, { useState, useEffect } from "react";
import { useStore } from "~/shared/stores";

export default function MeImageApp() {
  const storeLink = useStore.getState().aboutMeLink;
  const [link, setLink] = useState(storeLink);
  const [loading, setLoading] = useState(!storeLink);

  useEffect(() => {
    if (!storeLink) {
      import('~/shared/services/firestoreService').then(({ getPortfolioSection }) => {
        getPortfolioSection('settings').then(data => {
          if (data && data.aboutMeLink) {
            setLink(data.aboutMeLink);
            useStore.getState().setAboutMeLink(data.aboutMeLink);
          }
          setLoading(false);
        }).catch(err => {
          console.error("Failed to fetch about me image:", err);
          setLoading(false);
        });
      });
    }
  }, [storeLink]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-transparent dark:bg-transparent text-gray-800 dark:text-gray-200">
        <div className="flex flex-col items-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-sm font-medium text-gray-500">Loading image...</p>
        </div>
      </div>
    );
  }

  if (!link) {
    return (
      <div className="flex items-center justify-center h-full bg-transparent dark:bg-transparent text-gray-800 dark:text-gray-200">
        <div className="text-center p-6">
          <MdOutlineImageNotSupported className="text-5xl text-gray-400 mb-4 inline-block" />
          <h2 className="text-xl font-medium mb-2">Image Not Configured</h2>
          <p className="text-sm text-gray-500 max-w-sm mx-auto">
            Please configure your Main About Me Photo link in the Admin Dashboard.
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
    <div className="w-full h-full flex flex-col bg-transparent dark:bg-transparent overflow-hidden items-center justify-center p-4">
      <img
        src={imgUrl}
        alt="Me"
        className="max-w-full max-h-full object-contain rounded drop-shadow-md"
        loading="lazy"
      />
    </div>
  );
}
