import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { apps } from "~/shared/configs";
import { useStore } from "~/shared/stores";
import { AppNavigatorRegistry } from "~/mobile/os/AppNavigatorRegistry";
import { getPortfolioSection } from "~/shared/services/firestoreService";
import { MdSearch, MdTune, MdMoreVert, MdChevronLeft } from "react-icons/md";
import { SFDocumentFill, SFPhotoFill, SFAppleTerminalFill, SFTrashFill } from 'sf-symbols-lib';

// Import all sub-apps for in-app inline rendering on mobile
import LegacyPortfolio from "~/features/projects/LegacyPortfolio";
import NeramLegacyV1 from "~/features/projects/NeramLegacyV1";
import NeramStudent from "~/features/projects/NeramStudent";
import NeramAdmin from "~/features/projects/NeramAdmin";
import ElvanLegacy from "~/features/projects/ElvanLegacy";
import Elvan from "~/features/projects/Elvan";
import ResumeApp from "~/features/portfolio/Resume";
import AboutMeApp from "~/features/portfolio/AboutMe";
import LanguagesKnownApp from "~/features/portfolio/LanguagesKnown";
import EducationApp from "~/features/portfolio/Education";
import MeImageApp from "~/features/portfolio/MeImage";
import ContactMeApp from "~/features/portfolio/ContactMe";
import NeramLegacyV2 from "~/features/projects/Neram";

const defaultMockFiles = {
  "Applications": [
    { id: "portfolio", name: "Portfolio", type: "file", icon: "app" },
  ],
  "Neram": [
    { id: "neram-student", appId: "neram-student", name: "Neram Student", type: "app" },
    { id: "neram-admin", appId: "neram-admin", name: "Neram Admin", type: "app" },
    { id: "older-versions", name: "Older versions", type: "folder", icon: "folder" },
  ],
  "Older versions": [
    { id: "neram-legacy-v1", appId: "neram-legacy-v1", name: "Neram Legacy V1", type: "app" },
  ],
  "Elvan Navil": [
    { id: "navil-app", appId: "elvan", name: "Navil", type: "app" },
    { id: "elvan-old-version", name: "Old version", type: "folder", icon: "folder" }
  ],
  "Old version": [
    { id: "elvan-legacy", appId: "elvan-legacy", name: "Navil Legacy", type: "app" }
  ],
  "Creations": [
    { id: "neram-folder", name: "Neram", type: "folder", icon: "folder" },
    { id: "navil-folder", name: "Elvan Navil", type: "folder", icon: "folder" },
    { id: "old-portfolio-folder", name: "Old Portfolio", type: "folder", icon: "folder" }
  ],
  "About me": [
    { id: "my-me-image", name: "me.jpg", type: "me-image", icon: "image" },
    { id: "my-about-me", name: "about-me.txt", type: "about-me", icon: "text" },
    { id: "my-languages-known", name: "languages known.txt", type: "languages-known", icon: "text" },
    { id: "my-education", name: "education.txt", type: "education", icon: "text" },
    { id: "contact-me-app", appId: "contact-me", name: "Contact Me", type: "app" }
  ],
  "Journey": [],
  "Resume": [
    { id: "my-resume", name: "Resume.pdf", type: "resume", icon: "pdf" }
  ],
  "Old Portfolio": [
    { id: "portfolio-legacy", appId: "portfolio", name: "Portfolio Legacy", type: "app" }
  ],
  "Trash": [
    { id: "portfolio-legacy-trash", appId: "portfolio", name: "Portfolio Legacy", type: "app" },
    { id: "neram-legacy-v1-trash", appId: "neram-legacy-v1", name: "Neram Legacy V1", type: "app" },
    { id: "elvan-legacy-trash", appId: "elvan-legacy", name: "Navil Legacy", type: "app" }
  ],
};

export const MacFolderIcon = ({ type = "folder", className }: { type?: string, className?: string }) => {
  return (
    <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" className={className}>
      <defs>
        <linearGradient id="mfFolderTabGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id="mfFolderBodyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
        <filter id="mfFolderShadow" x="-5%" y="-5%" width="110%" height="115%">
          <feDropShadow dx="0" dy="6" stdDeviation="18" floodColor="#1e3a8a" floodOpacity="0.28" />
        </filter>
      </defs>
      <g filter="url(#mfFolderShadow)">
        {/* Tab flap */}
        <path d="M853.333333 256H469.333333l-85.333333-85.333333H170.666667c-46.933333 0-85.333333 38.4-85.333334 85.333333v170.666667h853.333334v-85.333334c0-46.933333-38.4-85.333333-85.333334-85.333333z" fill="url(#mfFolderTabGrad)" />
        {/* Main body */}
        <path d="M853.333333 256H170.666667c-46.933333 0-85.333333 38.4-85.333334 85.333333v426.666667c0 46.933333 38.4 85.333333 85.333334 85.333333h682.666666c46.933333 0 85.333333-38.4 85.333334-85.333333V341.333333c0-46.933333-38.4-85.333333-85.333334-85.333333z" fill="url(#mfFolderBodyGrad)" />
      </g>
    </svg>
  );
};


const FileIcon = ({ type = "file" }: { type?: string }) => {
  return (
    <svg width="100%" height="100%" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="fileShadow" x="6" y="6" width="52" height="54" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feDropShadow dx="0" dy="2" stdDeviation="1.5" floodOpacity="0.15" />
        </filter>
        <linearGradient id="fileGrad" x1="32" y1="8" x2="32" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#F1F5F9" />
        </linearGradient>
      </defs>
      <g filter="url(#fileShadow)">
        <path d="M14 8C11.7909 8 10 9.79086 10 12V52C10 54.2091 11.7909 56 14 56H50C52.2091 56 54 54.2091 54 52V24L38 8H14Z" fill="url(#fileGrad)" stroke="#CBD5E1" strokeWidth="1" strokeLinejoin="round" />
        <path d="M38 8V22C38 23.1046 38.8954 24 40 24H54" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1" strokeLinejoin="round" />
        <rect x="20" y="30" width="24" height="3" rx="1.5" fill="#CBD5E1" />
        <rect x="20" y="38" width="24" height="3" rx="1.5" fill="#CBD5E1" />
        <rect x="20" y="46" width="14" height="3" rx="1.5" fill="#CBD5E1" />
      </g>
    </svg>
  );
};

import { useLocation, useNavigate, useNavigationType } from "react-router-dom";

export default function MyFilesMobile() {
  const fileManagerStore = useStore(state => state.fileManager);
  const setFileManager = useStore(state => state.setFileManager);
  const fileManager = { ...defaultMockFiles };
  const ABOUT_ME_KEY = "About me";

  const location = useLocation();
  const navigate = useNavigate();
  const navType = useNavigationType();

  const parts = location.pathname.split('/').map(decodeURIComponent).filter(Boolean);
  const appId = parts[1] || 'portfolio';
  const cdir = parts[2] || "Browse";

  const journeyState = location.state?.journeyPath || [{ id: 'root', name: 'Journey' }];
  const journeyPath = cdir === 'Journey' ? journeyState : [{ id: 'root', name: 'Journey' }];
  const previousCdir = location.state?.previousCdir || "Browse";

  const direction = navType === 'POP' ? -1 : 1;
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("Browse");
  const [showSplash, setShowSplash] = useState(false);

  const scrollPositions = React.useRef<Record<string, number>>({});
  const scrollRefBrowse = React.useRef<HTMLDivElement>(null);
  const scrollRefFolder = React.useRef<HTMLDivElement>(null);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    scrollPositions.current[cdir] = e.currentTarget.scrollTop;
  };

  React.useEffect(() => {
    const handleGoBack = () => {
      if (cdir.startsWith('_preview_')) {
        navigate(-1);
      }
    };
    window.addEventListener("MOBILE_FILE_MANAGER_GO_BACK", handleGoBack);
    return () => window.removeEventListener("MOBILE_FILE_MANAGER_GO_BACK", handleGoBack);
  }, [cdir]);

  React.useEffect(() => {
    AppNavigatorRegistry.setBackOverride("myfilesmobile", () => {
      if (cdir.startsWith('_preview_')) {
        const item = (window as any)._currentMobilePreviewItem;
        if (item && item.type === 'app') {
          const iframe = document.querySelector('iframe');
          if (iframe && iframe.contentWindow) {
            try {
              // 1. Check if the iframe app uses AppNavigatorRegistry (React Router MemoryHistory apps)
              const iframeRegistry = (iframe.contentWindow as any).AppNavigatorRegistry;
              if (iframeRegistry) {
                const handler = iframeRegistry.getBackHandler(item.appId);
                if (handler) {
                  const handled = handler();
                  if (handled) return true;
                }
              }
              
              // 2. Fallback for hash-routed / browser-routed HTML apps
              const loc = iframe.contentWindow.location;
              const hash = loc.hash;
              if (hash && hash !== '' && hash !== '#home' && hash !== '#/' && hash !== '#home-page') {
                if (loc.pathname.includes('/legacy/')) {
                  loc.hash = '#home';
                  return true;
                }
                iframe.contentWindow.history.back();
                return true;
              }
            } catch (e) {
              console.error("[MyFilesMobile] Error handling back inside iframe:", e);
            }
          }
        }
        
        navigate(-1);
        return true;
      }
      
      if (cdir !== "Browse") {
        navigate(-1);
        return true;
      }
      
      return false; // Let OS handle going home / exiting My Files
    });

    return () => {
      AppNavigatorRegistry.setBackOverride("myfilesmobile", undefined);
    };
  }, [cdir, navigate]);

  React.useEffect(() => {
    const targetRef = cdir === 'Browse' ? scrollRefBrowse : scrollRefFolder;
    if (targetRef.current) {
      targetRef.current.scrollTop = scrollPositions.current[cdir] || 0;
    }
  }, [cdir]);

  React.useEffect(() => {
    if (cdir.startsWith('_preview_') && (window as any)._currentMobilePreviewItem) {
      setShowSplash(true);
      const t = setTimeout(() => setShowSplash(false), 800);
      return () => clearTimeout(t);
    } else {
      setShowSplash(false);
    }
  }, [cdir]);

  React.useEffect(() => {
    if (!fileManagerStore._isLoaded) {
      setLoading(true);
      getPortfolioSection('fileManager').then(data => {
        if (data) {
          if (!data.folders) data.folders = {};
          if (!data.files) data.files = {};

          if (!data.folders['certifications']) {
            data.folders['certifications'] = { id: 'certifications', name: 'Certifications', parentId: 'root', isProtected: true };
          }
          const protecteds = [
            { id: 'skills', name: 'Skills.txt' },
            { id: 'papers', name: 'Papers & Presentations.txt' },
            { id: 'workshops', name: 'Workshops & Events.txt' },
            { id: 'internships', name: 'Internships.txt' }
          ];
          protecteds.forEach(p => {
            if (!data.files[p.id]) {
              data.files[p.id] = { id: p.id, name: p.name, type: 'text', content: '', parentId: 'root', isProtected: true };
            }
          });
          data._isLoaded = true;
          setFileManager(data);
        } else {
          setFileManager({ _isLoaded: true, folders: {}, files: {} });
        }
        setLoading(false);
      }).catch(err => {
        setLoading(false);
      });
    }
  }, [fileManagerStore._isLoaded, setFileManager]);

  const handleOpenItem = (item: any) => {
    if (item.type === 'folder') {
      if (cdir === 'Journey') {
        const newJourneyPath = [...journeyPath, { id: item.id, name: item.name }];
        navigate(`/mobile/${appId}/Journey/${encodeURIComponent(item.id)}`, {
          state: { journeyPath: newJourneyPath, previousCdir: cdir }
        });
      } else {
        navigate(`/mobile/${appId}/${encodeURIComponent(item.name)}`, {
          state: { previousCdir: cdir }
        });
      }
    } else {
      if (item.openExternal && item.link) {
        window.open(item.link, '_blank');
        return;
      }
      const previewId = `_preview_${item.type || item.id}`;
      (window as any)._currentMobilePreviewItem = item;
      navigate(`/mobile/${appId}/${encodeURIComponent(previewId)}`, {
        state: { previousCdir: cdir, journeyPath }
      });
    }
  };

  const getParentDir = (currentDir: string): string | null => {
    for (const [parent, items] of Object.entries(fileManager)) {
      if ((items as any[]).some((item: any) => item.type === 'folder' && item.name === currentDir)) {
        return parent;
      }
    }
    return null;
  };

  let data: any[] = [];
  let currentTitle: string = cdir;
  let parentAction: (() => void) | null = null;
  let previewComponent: React.ReactNode = null;

  if (cdir.startsWith('_preview_')) {
    const item = (window as any)._currentMobilePreviewItem || {};
    currentTitle = item.name || "Viewer";
    parentAction = () => {
      navigate(-1);
    };

    // Render the appropriate in-app preview component
    if (item.type === 'about-me') {
      previewComponent = <AboutMeApp />;
    } else if (item.type === 'languages-known') {
      previewComponent = <LanguagesKnownApp />;
    } else if (item.type === 'education') {
      previewComponent = <EducationApp />;
    } else if (item.type === 'me-image') {
      previewComponent = <MeImageApp />;
    } else if (item.type === 'resume') {
      previewComponent = <ResumeApp />;
    } else if (item.type === 'app') {
      if (item.appId === 'contact-me') {
        previewComponent = <ContactMeApp />;
      } else if (item.appId === 'neram-student') {
        previewComponent = <NeramStudent />;
      } else if (item.appId === 'neram-admin') {
        previewComponent = <NeramAdmin />;
      } else if (item.appId === 'neram-legacy-v1') {
        previewComponent = <NeramLegacyV1 />;
      } else if (item.appId === 'neram') {
        previewComponent = <NeramLegacyV2 />;
      } else if (item.appId === 'elvan') {
        previewComponent = <Elvan />;
      } else if (item.appId === 'elvan-legacy') {
        previewComponent = <ElvanLegacy />;
      } else if (item.appId === 'portfolio') {
        previewComponent = <LegacyPortfolio />;
      } else {
        previewComponent = <div className="p-4 text-center text-gray-500">App {item.name} not supported in-app</div>;
      }
    } else if (item.type === 'pdf') {
      if (item.openExternal) {
        previewComponent = <div className="p-4 text-center text-gray-500">Opening externally...</div>;
      } else {
        // Emulating a clean in-app PDF embed via iframe
        const embedLink = item.link?.replace(/\/view\??.*/, '/preview');
        previewComponent = (
          <div className="w-full h-full flex flex-col bg-[#0f0f0f] overflow-hidden pt-3 relative">
            <iframe src={embedLink} className="flex-1 w-full border-0 block" style={{ height: '100%', width: '100%' }} title={item.name} allow="autoplay" />
          </div>
        );
      }
    } else if (item.type === 'text') {
      // In-app Text Viewer emulation supporting Rich Text HTML and full scroll height
      previewComponent = (
        <div className="absolute inset-0 bg-white dark:bg-black p-6 overflow-y-auto select-text scrollable-y flex flex-col">
          <div 
            className="text-gray-700 dark:text-gray-300 text-[14.5px] leading-relaxed pb-8 richtext-content"
            dangerouslySetInnerHTML={{ __html: item.content || "<i>Empty document</i>" }}
          />
        </div>
      );
    } else if (item.type === 'image') {
      if (item.openExternal) {
        previewComponent = <div className="p-4 text-center text-gray-500">Opening externally...</div>;
      } else {
        let imgUrl = item.link;
        const DRIVE_REGEX = /(?:https?:\/\/)?(?:drive\.google\.com\/(?:file\/d\/|open\?id=)|lh3\.googleusercontent\.com\/d\/)([a-zA-Z0-9_-]+)/;
        const match = item.link?.match(DRIVE_REGEX);
        if (match && match[1]) {
          imgUrl = `https://lh3.googleusercontent.com/d/${match[1]}=s0`;
        }
        previewComponent = (
          <div className="w-full h-full flex items-center justify-center bg-[#efefef] dark:bg-black p-4">
            <img src={imgUrl} alt={item.name} className="max-w-full max-h-full object-contain rounded drop-shadow-md" />
          </div>
        );
      }
    } else {
      previewComponent = <div className="p-4 text-center text-gray-500">File type not supported inline</div>;
    }
  } else if (cdir === 'Browse') {
    // Handled specifically in rendering
  } else if (cdir === 'Journey') {
    const folders = fileManagerStore?.folders || {};
    const files = fileManagerStore?.files || {};
    const currentFolderId = journeyPath[journeyPath.length - 1].id;
    currentTitle = journeyPath[journeyPath.length - 1].name;

    const currentFolders = Object.values(folders).filter((f: any) => f.parentId === currentFolderId).map((f: any) => ({ ...f, type: 'folder', icon: 'folder' }));
    const currentFiles = Object.values(files).filter((f: any) => f.parentId === currentFolderId).map((f: any) => ({ ...f, icon: f.type === 'pdf' ? 'pdf' : f.type === 'image' ? 'image' : 'text' }));

    data = [...currentFolders, ...currentFiles];

    if (journeyPath.length > 1) {
      parentAction = () => { navigate(-1); };
    } else {
      parentAction = () => { navigate(`/mobile/${appId}/Browse`); };
    }
  } else {
    data = (fileManager as any)[cdir] || [];
    const parent = getParentDir(cdir);
    if (parent) {
      parentAction = () => { navigate(`/mobile/${appId}/${encodeURIComponent(parent)}`); };
    } else {
      parentAction = () => { navigate(`/mobile/${appId}/Browse`); };
    }
  }

  const getFileIconSrc = (item: any) => {
    let src = "img/icons/about_me_doc.svg";
    if (item.type === 'app') {
      src = apps.find((a) => a.id === item.appId)?.img || "img/icons/about_me_doc.svg";
    } else if (item.type === 'me-image' || item.type === 'image' || item.icon === 'image') {
      src = "img/icons/me_image.svg";
    } else if (item.type === 'resume' || item.type === 'pdf' || item.icon === 'pdf') {
      src = "img/icons/resume_doc.svg";
    }
    return src.startsWith('/') ? src : `/${src}`;
  };

  const FileListItem = ({ item, isLast = false }: { item: any, isLast?: boolean }) => {
    let subLabel = 'Document';
    if (item.type === 'folder') subLabel = 'Folder';
    else if (item.type === 'app') subLabel = 'Application';
    else if (item.type === 'pdf' || item.type === 'resume') subLabel = 'PDF Document';
    else if (item.type === 'image' || item.type === 'me-image') subLabel = 'Image';
    else if (item.type === 'about-me' || item.type === 'languages-known' || item.type === 'education' || item.type === 'text') subLabel = 'Text Document';

    return (
      <div onMouseDown={(e) => e.stopPropagation()} onClick={() => handleOpenItem(item)} className="flex items-center gap-4 cursor-pointer active:bg-black/10 dark:active:bg-white/10 transition-colors -mx-6 px-6">
        <div className="w-11 h-11 flex items-center justify-center flex-shrink-0 relative">
          {item.type === 'folder' ? (
            <div className="w-11 h-11 drop-shadow-sm">
              <MacFolderIcon type={item.icon || 'folder'} />
            </div>
          ) : (
            <img 
              src={getFileIconSrc(item)} 
              alt={item.name} 
              className={`object-contain drop-shadow-sm ${(['pdf', 'resume', 'about-me', 'languages-known', 'education', 'me-image', 'image', 'text'].includes(item.type) || ['pdf', 'image'].includes(item.icon)) ? 'w-8 h-9' : 'w-10 h-10'}`} 
            />
          )}
        </div>
        <div className={`flex-1 flex flex-col justify-center overflow-hidden py-[12px] ${!isLast ? 'border-b border-black/5 dark:border-[#1f1f1f]' : ''}`}>
          <span className="text-[14px] text-gray-900 dark:text-[#f0f0f0] truncate mb-[2px]">{item.name}</span>
          <div className="flex items-center text-[11px] text-gray-500 dark:text-[#a0a0a0]">
             <span>{subLabel}</span>
          </div>
        </div>
      </div>
    );
  };

  const PillCard = ({ title, icon, colorClass }: { title: string, icon: React.ReactNode, colorClass: string }) => (
    <div onMouseDown={(e) => e.stopPropagation()} onClick={() => { navigate(`/mobile/${appId}/${encodeURIComponent(title)}`, { state: { previousCdir: cdir } }); }} className="flex items-center gap-3 bg-black/5 dark:bg-white/5 p-2 pr-4 rounded-full cursor-pointer hover:bg-black/10 dark:hover:bg-white/10 transition-colors">
      <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 drop-shadow-sm ${colorClass}`}>
        {icon}
      </div>
      <span className="text-[14px] font-medium text-gray-800 dark:text-gray-200 truncate">{title}</span>
    </div>
  );

  const viewKey = cdir === 'Journey' ? `Journey_${journeyPath[journeyPath.length - 1].id}` : cdir;

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? "25%" : "-25%",
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction < 0 ? "25%" : "-25%",
      opacity: 0,
    })
  };

  return (
    <div className="flex flex-col h-full w-full select-none rounded-b-lg overflow-hidden bg-white dark:bg-black relative">


      <div className="relative flex-1 overflow-hidden w-full">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={viewKey}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "tween", duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              willChange: 'transform, opacity'
            } as React.CSSProperties}
            className="absolute inset-0 flex flex-col w-full h-full bg-white dark:bg-black"
          >
            {cdir === 'Browse' ? (
              <>
                <div className="px-6 pt-3 pb-4 shrink-0">
                  <h1 className="text-3xl font-semibold text-gray-800 dark:text-gray-100">Browse</h1>
                </div>

                <div ref={scrollRefBrowse} onScroll={handleScroll} className="flex-1 overflow-y-auto px-6 pb-4 custom-scrollbar">

                  {/* Favorites */}
                  <div className="flex justify-between items-center mb-3 mt-1">
                    <span className="text-[13px] font-bold text-gray-500 dark:text-gray-400">Favorites</span>
                  </div>

                  {/* Grid */}
                  <div className="grid grid-cols-2 gap-3 mb-8">
                    <PillCard title="Resume" icon={<SFDocumentFill size={18} />} colorClass="bg-white dark:bg-white/10 text-gray-700 dark:text-gray-200" />
                    <PillCard title="Journey" icon={<SFPhotoFill size={18} />} colorClass="bg-white dark:bg-white/10 text-gray-700 dark:text-gray-200" />
                    <PillCard title="Creations" icon={<SFAppleTerminalFill size={18} />} colorClass="bg-white dark:bg-white/10 text-gray-700 dark:text-gray-200" />
                    <PillCard title="Trash" icon={<SFTrashFill size={18} />} colorClass="bg-white dark:bg-white/10 text-gray-700 dark:text-gray-200" />
                  </div>

                  {/* About me list */}
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[13px] font-bold text-gray-500 dark:text-gray-400">About me</span>
                  </div>

                  <div className="flex flex-col">
                    {(fileManager[ABOUT_ME_KEY] || []).map((file: any, i: number, arr: any[]) => (
                      <FileListItem key={file.id} item={file} isLast={i === arr.length - 1} />
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-black pb-0 h-full">
                {!(cdir.startsWith('_preview_') && (window as any)._currentMobilePreviewItem?.type === 'app') && (
                  <div className="flex items-center gap-3 mb-2 px-4 pt-3 shrink-0 bg-white dark:bg-black">
                    <div className="flex-1 min-w-0">
                      <h1 className="m-0 text-[18px] font-semibold tracking-[-0.1px] leading-[1.3] text-gray-900 dark:text-white truncate">
                        {currentTitle}
                      </h1>
                    </div>
                  </div>
                )}

                <div className="flex-1 p-0 relative min-h-0">
                  {cdir.startsWith('_preview_') ? (
                    <>
                      <div className={`absolute inset-0 overflow-y-auto custom-scrollbar ${(window as any)._currentMobilePreviewItem?.type === 'app' ? 'pt-0' : 'pt-3'}`}>
                        {previewComponent}
                      </div>
                      <AnimatePresence>
                        {showSplash && (window as any)._currentMobilePreviewItem && (() => {
                          const currentItem = (window as any)._currentMobilePreviewItem;
                          let appBg = "bg-white dark:bg-black";
                          let appImg = undefined;
                          if (currentItem.type === 'app') {
                            const appConfig = apps.find((a: any) => a.id === currentItem.appId);
                            appBg = appConfig?.bgClassName || "bg-white dark:bg-black";
                            appImg = appConfig?.img ? (appConfig.img.startsWith('/') ? appConfig.img : `/${appConfig.img}`) : undefined;
                          } else {
                            appImg = getFileIconSrc(currentItem);
                          }
                          return (
                            <motion.div 
                              initial={{ opacity: 1 }}
                              exit={{ opacity: 0, transition: { duration: 0.3, ease: 'easeOut' } }}
                              className={`absolute inset-0 z-[100] flex flex-col items-center justify-center ${appBg}`}
                            >
                              <motion.div
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ duration: 0.4, ease: [0.2, 0, 0, 1] }}
                                className="flex flex-col items-center"
                              >
                                {appImg && (
                                  <img 
                                    src={appImg} 
                                    className="w-20 h-20 mb-4 object-contain drop-shadow-md" 
                                    alt="" 
                                  />
                                )}
                              </motion.div>
                            </motion.div>
                          );
                        })()}
                      </AnimatePresence>
                    </>
                  ) : (
                    <div ref={scrollRefFolder} onScroll={handleScroll} className="absolute inset-0 overflow-y-auto custom-scrollbar px-6 py-2 flex flex-col">
                      {data.map((item: any, i: number) => (
                        <FileListItem key={item.id} item={item} isLast={i === data.length - 1} />
                      ))}
                      {data.length === 0 && (
                        <div className="flex justify-center items-center h-full text-gray-400 text-sm opacity-80">
                          Empty Folder
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>


    </div>
  );
}
