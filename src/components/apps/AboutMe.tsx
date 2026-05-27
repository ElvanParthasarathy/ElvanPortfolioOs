import React, { useState, useEffect, useRef } from "react";
import { useStore } from "~/stores";

export default function AboutMeApp() {
  const storeLink = useStore.getState().aboutMeDocPhotoLink;
  const storeText = useStore.getState().aboutMeText;
  const [link, setLink] = useState(storeLink);
  const [text, setText] = useState(storeText);
  const [loading, setLoading] = useState(!storeLink && !storeText);
  const [isZoomed, setIsZoomed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!storeLink || !storeText) {
      import('~/services/firestoreService').then(({ getPortfolioSection }) => {
        getPortfolioSection('settings').then(data => {
          if (data) {
            if (data.aboutMeDocPhotoLink) {
              setLink(data.aboutMeDocPhotoLink);
              useStore.getState().setAboutMeDocPhotoLink(data.aboutMeDocPhotoLink);
            }
            if (data.aboutMeText) {
              setText(data.aboutMeText);
              useStore.getState().setAboutMeText(data.aboutMeText);
            }
          }
          setLoading(false);
        }).catch(err => {
          console.error("Failed to fetch about me data:", err);
          setLoading(false);
        });
      });
    }
  }, [storeLink, storeText]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        // If the window is wide (e.g. fullscreen), enable zoom mode
        setIsZoomed(entry.contentRect.width > 700);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [loading, link, text]);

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

  if (!link && !text) {
    return (
      <div className="flex items-center justify-center h-full bg-white dark:bg-[#1e1e1e] text-gray-800 dark:text-gray-200">
        <div className="text-center p-6">
          <span className="i-mdi:file-document-outline text-5xl text-gray-400 mb-4 inline-block"></span>
          <h2 className="text-xl font-medium mb-2">Document Not Configured</h2>
          <p className="text-sm text-gray-500 max-w-sm mx-auto">
            Please configure your About Me file content in the Admin Dashboard to display it here.
          </p>
        </div>
      </div>
    );
  }

  // Convert Google Drive view link to direct optimized image link (using lh3.googleusercontent.com)
  let imgUrl = link;
  if (link) {
    const DRIVE_REGEX = /(?:https?:\/\/)?(?:drive\.google\.com\/(?:file\/d\/|open\?id=)|lh3\.googleusercontent\.com\/d\/)([a-zA-Z0-9_-]+)/;
    const match = link.match(DRIVE_REGEX);
    if (match && match[1]) {
      // s0 requests the original full resolution image natively without redirecting through uc?export=view
      imgUrl = `https://lh3.googleusercontent.com/d/${match[1]}=s0`;
    }
  }

  return (
    <div 
      ref={containerRef}
      className="w-full h-full bg-white dark:bg-[#1e1e1e] overflow-y-auto custom-scrollbar p-6"
    >
      <div className={`${isZoomed ? 'max-w-2xl' : 'max-w-xl'} mx-auto flex flex-col ${isZoomed ? 'gap-8 pb-8' : 'gap-6 pb-6'} transition-all duration-300`}>
        {imgUrl && (
          <div className="flex justify-center w-full mt-2">
            <img
              src={imgUrl}
              alt="About Me"
              className={`${isZoomed ? 'w-[200px]' : 'w-[160px]'} max-w-full h-auto object-cover rounded-2xl shadow-lg border border-gray-200 dark:border-gray-800 transition-all duration-300`}
              loading="lazy"
            />
          </div>
        )}
        
        {text && (
          <div 
            className={`text-gray-800 dark:text-gray-200 leading-relaxed transition-all duration-300 ${isZoomed ? 'text-[17px] leading-[1.8]' : 'text-[15px]'}`}
            dangerouslySetInnerHTML={{ __html: text.replace(/\n/g, '<br/>') }}
          />
        )}
      </div>
    </div>
  );
}
