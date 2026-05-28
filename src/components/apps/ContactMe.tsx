import React from "react";
import { useStore } from "~/stores";

export default function ContactMeApp() {
  const store = useStore();
  const [isZoomed, setIsZoomed] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!store.aboutMeDocPhotoLink) {
      import('~/services/firestoreService').then(({ getPortfolioSection }) => {
        getPortfolioSection('settings').then(data => {
          if (data && data.aboutMeDocPhotoLink) {
            useStore.getState().setAboutMeDocPhotoLink(data.aboutMeDocPhotoLink);
          }
        }).catch(err => console.error("Failed to fetch contact me image:", err));
        
        getPortfolioSection('contactMe').then(data => {
          if (data) {
            if (data.contactEmail) useStore.getState().setContactEmail(data.contactEmail);
            if (data.contactGithub) useStore.getState().setContactGithub(data.contactGithub);
            if (data.contactLinkedin) useStore.getState().setContactLinkedin(data.contactLinkedin);
            if (data.contactPhone) useStore.getState().setContactPhone(data.contactPhone);
            if (data.contactText) useStore.getState().setContactText(data.contactText);
          }
        }).catch(err => console.error("Failed to fetch contact data:", err));
      });
    }
  }, [store.aboutMeDocPhotoLink]);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setIsZoomed(entry.contentRect.width > 700);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const lines = store.contactAddress.split('\n');

  // Extract display names from URLs
  const getDisplayLink = (url: string) => {
    try {
      return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
    } catch {
      return url;
    }
  };

  let profileImgUrl = store.aboutMeDocPhotoLink || "img/ui/jaiprofile.webp";
  if (store.aboutMeDocPhotoLink) {
    const DRIVE_REGEX = /(?:https?:\/\/)?(?:drive\.google\.com\/(?:file\/d\/|open\?id=)|lh3\.googleusercontent\.com\/d\/)([a-zA-Z0-9_-]+)/;
    const match = store.aboutMeDocPhotoLink.match(DRIVE_REGEX);
    if (match && match[1]) {
      profileImgUrl = `https://lh3.googleusercontent.com/d/${match[1]}=s0`;
    }
  }

  return (
    <div ref={containerRef} className="w-full h-full bg-white dark:bg-[#121212] overflow-hidden select-text flex flex-col justify-center">
      <div className={`max-w-[1100px] w-full mx-auto ${isZoomed ? 'px-12 py-12' : 'px-6 py-6'} transition-all duration-300`}>
        
        <div className="flex flex-col items-start text-left max-w-4xl mx-auto w-full px-2">
          <img src={profileImgUrl} alt="Avatar" className={`${isZoomed ? 'w-[120px] h-[120px] mb-6' : 'w-[80px] h-[80px] mb-4'} rounded-full object-cover transition-all duration-300`} />
          <h1 className={`${isZoomed ? 'text-4xl mb-4' : 'text-2xl mb-2'} font-extrabold text-[#1a1a1a] dark:text-white tracking-tight transition-all duration-300`}>Let's Connect</h1>
          <p className={`${isZoomed ? 'text-[1.2rem] mb-6' : 'text-[1rem] mb-4'} text-[#444] dark:text-gray-300 font-[400] transition-all duration-300 whitespace-pre-wrap`}>
            {store.contactText}
          </p>
          <a href={`mailto:${store.contactEmail}`} className={`${isZoomed ? 'text-[1.3rem] mb-10' : 'text-[1.05rem] mb-6'} text-[#1a1a1a] dark:text-white font-[500] hover:underline transition-all duration-300`}>
            {store.contactEmail}
          </a>
          
          <div className={`flex flex-wrap ${isZoomed ? 'gap-5 mt-4' : 'gap-3 mt-2'} w-full transition-all duration-300`}>
            
            {/* Github Pill */}
            <a href={store.contactGithub} target="_blank" rel="noreferrer" className={`flex items-center gap-2 ${isZoomed ? 'pl-4 pr-6 py-3' : 'pl-3 pr-4 py-2'} w-fit rounded-full bg-gray-200 dark:bg-white/5 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-white/10 transition-colors duration-200`}>
              <span className={`i-mdi:github ${isZoomed ? 'text-[1.8rem]' : 'text-[1.4rem]'} text-black dark:text-white transition-all duration-300`}></span>
              <span className={`font-[600] ${isZoomed ? 'text-[1.1rem]' : 'text-[0.95rem]'} transition-all duration-300`}>Github</span>
            </a>
            
            {/* Phone Pill */}
            <a href={`tel:${store.contactPhone.replace(/\s+/g, '')}`} className={`flex items-center gap-2 ${isZoomed ? 'pl-4 pr-6 py-3' : 'pl-3 pr-4 py-2'} w-fit rounded-full bg-gray-200 dark:bg-white/5 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-white/10 transition-colors duration-200`}>
              <span className={`i-mdi:phone ${isZoomed ? 'text-[1.8rem]' : 'text-[1.4rem]'} text-black dark:text-white transition-all duration-300`}></span>
              <span className={`font-[600] ${isZoomed ? 'text-[1.1rem]' : 'text-[0.9rem]'} truncate transition-all duration-300`}>{store.contactPhone}</span>
            </a>
            
            {/* LinkedIn Pill */}
            <a href={store.contactLinkedin} target="_blank" rel="noreferrer" className={`flex items-center gap-2 ${isZoomed ? 'pl-4 pr-6 py-3' : 'pl-3 pr-4 py-2'} w-fit rounded-full bg-gray-200 dark:bg-white/5 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-white/10 transition-colors duration-200`}>
              <span className={`i-mdi:linkedin ${isZoomed ? 'text-[1.8rem]' : 'text-[1.4rem]'} text-black dark:text-white transition-all duration-300`}></span>
              <span className={`font-[600] ${isZoomed ? 'text-[1.1rem]' : 'text-[0.95rem]'} transition-all duration-300`}>LinkedIn</span>
            </a>
            
          </div>
        </div>
      </div>
    </div>
  );
}
