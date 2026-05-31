import { MdOutlineDescription } from "react-icons/md";
import React, { useState, useEffect, useRef } from "react";
import { useStore } from "~/shared/stores";

export default function AboutMeApp() {
  const storeLink = useStore.getState().aboutMeDocPhotoLink;
  const storeText = useStore.getState().aboutMeText;
  const [link, setLink] = useState(storeLink);
  const [text, setText] = useState(storeText);
  const [loading, setLoading] = useState(!storeLink && !storeText);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!storeLink || !storeText) {
      import('~/shared/services/firestoreService').then(({ getPortfolioSection }) => {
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
    const checkMobile = () => {
      setIsZoomed(window.innerWidth <= 768);
    };
    checkMobile(); // Check on mount
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey) {
        e.preventDefault();
        setZoomLevel(prev => {
          const delta = e.deltaY * -0.01;
          return Math.min(Math.max(0.5, prev + delta), 4);
        });
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [loading]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 h-full min-h-[200px] bg-transparent dark:bg-transparent text-gray-800 dark:text-gray-200">
        <i className="ri-loader-4-line text-2xl text-blue-500 animate-spin"></i>
        <p className="text-sm font-medium text-gray-500 animate-pulse">Loading document...</p>
      </div>
    );
  }

  if (!link && !text) {
    return (
      <div className="flex items-center justify-center h-full bg-transparent dark:bg-transparent text-gray-800 dark:text-gray-200">
        <div className="text-center p-6">
          <MdOutlineDescription className="text-5xl text-gray-400 mb-4 inline-block" />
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
      className="w-full h-full bg-transparent dark:bg-transparent overflow-y-auto custom-scrollbar p-5"
    >
      <div className={`${isZoomed ? 'max-w-2xl' : 'max-w-xl'} flex flex-col ${isZoomed ? 'gap-6 pb-6' : 'gap-4 pb-4'}`}>
        {imgUrl && (
          <div className="flex justify-center w-full mt-1">
            <img
              src={imgUrl}
              alt="About Me"
              className="max-w-full h-auto object-cover rounded-2xl shadow-md border border-gray-200 dark:border-gray-800"
              style={{ width: isZoomed ? '110px' : '90px' }}
              loading="lazy"
            />
          </div>
        )}
        
        {text && (
          <div 
            className={`richtext-content text-gray-800 dark:text-gray-300 ${isZoomed ? 'text-[16px] leading-[1.7]' : 'text-[13.5px] leading-[1.6]'}`}
            style={zoomLevel !== 1 ? { fontSize: `${(isZoomed ? 16 : 13.5) * zoomLevel}px` } : undefined}
            dangerouslySetInnerHTML={{ __html: text.replace(/\n/g, '<br/>') }}
          />
        )}
      </div>
    </div>
  );
}

