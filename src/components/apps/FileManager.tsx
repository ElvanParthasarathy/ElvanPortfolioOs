import React, { useState } from "react";
import { apps } from "~/configs";
import { useStore } from "~/stores";
import { getPortfolioSection } from "~/services/firestoreService";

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
    { id: "neram", appId: "neram", name: "Neram Legacy V2", type: "app" },
  ],
  "Elvan Navil": [
    { id: "navil-app", appId: "elvan", name: "Navil", type: "app" },
    { id: "elvan-old-version", name: "Old version", type: "folder", icon: "folder" }
  ],
  "Old version": [
    { id: "elvan-legacy", appId: "elvan-legacy", name: "Navil Legacy", type: "app" }
  ],

  "Work": [
    { id: "neram-folder", name: "Neram", type: "folder", icon: "folder" },
    { id: "navil-folder", name: "Elvan Navil", type: "folder", icon: "folder" },
    { id: "old-portfolio-folder", name: "Old Portfolio", type: "folder", icon: "folder" }
  ],
  "About me": [
    { id: "my-me-image", name: "me.jpg", type: "me-image", icon: "image" },
    { id: "my-about-me", name: "about-me.txt", type: "about-me", icon: "image" },
    { id: "my-languages-known", name: "languages known.txt", type: "languages-known", icon: "image" },
    { id: "my-education", name: "education.txt", type: "education", icon: "image" },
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
    { id: "neram-trash", appId: "neram", name: "Neram Legacy V2", type: "app" },
    { id: "elvan-legacy-trash", appId: "elvan-legacy", name: "Navil Legacy", type: "app" }
  ],
};

const MacFolderIcon = ({ type = "folder" }: { type?: string }) => {
  return (
    <svg width="100%" height="100%" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="folderBack" x1="32" y1="8" x2="32" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1C8CE9"/>
          <stop offset="1" stopColor="#0B6AC1"/>
        </linearGradient>
        <linearGradient id="folderFront" x1="32" y1="19" x2="32" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6CC4FB"/>
          <stop offset="1" stopColor="#0C84E9"/>
        </linearGradient>
        <linearGradient id="folderFrontHighlight" x1="32" y1="19" x2="32" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A2D9FB"/>
          <stop offset="1" stopColor="#6CC4FB" stopOpacity="0"/>
        </linearGradient>
        <filter id="folderShadow" x="0" y="6" width="64" height="56" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.25"/>
        </filter>
      </defs>
      <g filter="url(#folderShadow)">
        {/* Back Flap */}
        <path d="M6 16C6 11.5817 9.58172 8 14 8H26.3431C28.465 8 30.4999 8.84285 32 10.3431L35.6569 14H50C54.4183 14 58 17.5817 58 22V48C58 52.4183 54.4183 56 50 56H14C9.58172 56 6 52.4183 6 48V16Z" fill="url(#folderBack)"/>
        
        {/* Paper peeking out */}
        <rect x="11" y="14" width="42" height="20" rx="2" fill="#F8FAFC" opacity="0.95" />

        {/* Front Flap */}
        <path d="M5.5 23C5.5 20.7909 7.29086 19 9.5 19H54.5C56.7091 19 58.5 20.7909 58.5 23V48C58.5 52.4183 54.9183 56 50.5 56H13.5C9.08172 56 5.5 52.4183 5.5 48V23Z" fill="url(#folderFront)"/>
        
        {/* Front Flap Inner Highlight (top edge) */}
        <path d="M6 23C6 21.3431 7.34315 20 9 20H55C56.6569 20 58 21.3431 58 23" stroke="url(#folderFrontHighlight)" strokeWidth="1.5" strokeLinecap="round"/>
      </g>
      
      {/* Inner subtle icons for special folders */}
      {type === 'appfolder' && (
        <path d="M32 27L25 41M32 27L39 41M27.5 36.5H36.5" stroke="#004A9E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.45"/>
      )}
      {type === 'sysfolder' && (
        <circle cx="32" cy="36" r="6.5" stroke="#004A9E" strokeWidth="2.5" opacity="0.45"/>
      )}
      {type === 'userfolder' && (
        <path d="M32 32C34.2091 32 36 30.2091 36 28C36 25.7909 34.2091 24 32 24C29.7909 24 28 25.7909 28 28C28 30.2091 29.7909 32 32 32ZM24 43C24 39.5 27.5 36 32 36C36.5 36 40 39.5 40 43" stroke="#004A9E" strokeWidth="2.5" strokeLinecap="round" opacity="0.45"/>
      )}
    </svg>
  );
};

const FileIcon = ({ type = "file" }: { type?: string }) => {
  return (
    <svg width="100%" height="100%" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="fileShadow" x="6" y="6" width="52" height="54" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feDropShadow dx="0" dy="2" stdDeviation="1.5" floodOpacity="0.15"/>
        </filter>
        <linearGradient id="fileGrad" x1="32" y1="8" x2="32" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF"/>
          <stop offset="1" stopColor="#F1F5F9"/>
        </linearGradient>
      </defs>
      <g filter="url(#fileShadow)">
        <path d="M14 8C11.7909 8 10 9.79086 10 12V52C10 54.2091 11.7909 56 14 56H50C52.2091 56 54 54.2091 54 52V24L38 8H14Z" fill="url(#fileGrad)" stroke="#CBD5E1" strokeWidth="1" strokeLinejoin="round"/>
        <path d="M38 8V22C38 23.1046 38.8954 24 40 24H54" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1" strokeLinejoin="round"/>
        <rect x="20" y="30" width="24" height="3" rx="1.5" fill="#CBD5E1"/>
        <rect x="20" y="38" width="24" height="3" rx="1.5" fill="#CBD5E1"/>
        <rect x="20" y="46" width="14" height="3" rx="1.5" fill="#CBD5E1"/>
      </g>
    </svg>
  );
};

const SidebarItem = ({ title, icon, active, onClick }: { title: string, icon: string, active: boolean, onClick: () => void }) => (
  <div
    className={`flex items-center px-4 py-1.5 mx-2 my-1 rounded-full cursor-pointer text-[13px] transition-colors ${active ? 'bg-black/10 dark:bg-white/10 text-black dark:text-white font-medium' : 'text-slate-700 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/5'}`}
    onClick={onClick}
  >
    <span className={`${icon} text-lg mr-3 opacity-80`}></span>
    <span>{title}</span>
  </div>
);

export default function FileManager() {
  const store = useStore();
  
  
  

  const fileManager = {
    ...defaultMockFiles
  };
  
  const [cdir, setCdir] = useState("About me");
  const [journeyPath, setJourneyPath] = useState([{ id: 'root', name: 'Journey' }]);
  const [searchtxt, setShText] = useState("");
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (!store.fileManager._isLoaded) {
      setLoading(true);
      getPortfolioSection('fileManager').then(data => {
        if (data) {
          // If the data is from old structure, initialize new one
          if (!data.folders) data.folders = {};
          if (!data.files) data.files = {};
          
          if (!data.folders['certifications']) {
              data.folders['certifications'] = { id: 'certifications', name: 'Certifications', parentId: 'root', isProtected: true };
          }
          const protecteds = [
              { id: 'skills', name: 'Skills.txt' },
              { id: 'papers', name: 'Papers & Presentations.txt' },
              { id: 'workshops', name: 'Workshops & Events.txt' }
          ];
          protecteds.forEach(p => {
              if (!data.files[p.id]) {
                  data.files[p.id] = { id: p.id, name: p.name, type: 'text', content: '', parentId: 'root', isProtected: true };
              }
          });
          data._isLoaded = true;
          store.setFileManager(data);
        } else {
          store.setFileManager({ _isLoaded: true, folders: {}, files: {} });
        }
        setLoading(false);
      }).catch(err => {
        setLoading(false);
      });
    }
  }, [store]);

  let data: any[] = [];
  let currentTitle: string = cdir;
  let parentAction: (() => void) | null = null;

  const getParentDir = (currentDir: string): string | null => {
    for (const [parent, items] of Object.entries(fileManager)) {
      if ((items as any[]).some((item: any) => item.type === 'folder' && item.name === currentDir)) {
        return parent;
      }
    }
    return null;
  };

  if (cdir === 'Journey') {
    const folders = store.fileManager?.folders || {};
    const files = store.fileManager?.files || {};
    const currentFolderId = journeyPath[journeyPath.length - 1].id;
    currentTitle = journeyPath[journeyPath.length - 1].name;

    const currentFolders = Object.values(folders).filter((f: any) => f.parentId === currentFolderId).map((f: any) => ({ ...f, type: 'folder', icon: 'folder' }));
    const currentFiles = Object.values(files).filter((f: any) => f.parentId === currentFolderId).map((f: any) => ({ ...f, icon: f.type === 'pdf' ? 'pdf' : f.type === 'image' ? 'image' : 'text' }));

    data = [...currentFolders, ...currentFiles];

    if (journeyPath.length > 1) {
      parentAction = () => setJourneyPath(journeyPath.slice(0, -1));
    }
  } else {
    data = (fileManager as any)[cdir] || [];
    const parent = getParentDir(cdir);
    if (parent) {
      parentAction = () => setCdir(parent);
    }
  }

  let viewMode = 'grid';
  if (cdir === 'Journey') {
    const folders = store.fileManager?.folders || {};
    const currentFolderId = journeyPath[journeyPath.length - 1].id;
    if (folders[currentFolderId]) {
      viewMode = folders[currentFolderId].viewMode || 'grid';
    }
  }

  return (
    <div className="flex flex-row h-full w-full select-none font-sans rounded-b-lg overflow-hidden bg-transparent">
      
      {/* Full-height Sidebar */}
      <div className="w-[220px] bg-gray-100 dark:bg-[#282829] border-r-[0.5px] border-black/[0.03] dark:border-white/[0.02] flex flex-col shrink-0">
        
        {/* Sidebar Title Bar (Flat) */}
        <div className="window-bar h-[34px] shrink-0 flex items-center px-3 gap-2 select-none">
          <img src="img/icons/image_processed.png" alt="My Files" className="w-4 h-4 object-contain" />
          <span className="text-xs font-medium text-gray-800 dark:text-gray-200">My Files</span>
        </div>

        <div className="flex flex-col pt-4 custom-scrollbar overflow-y-auto h-full">
          <div className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 px-5 mb-1 tracking-wide">Favourites</div>
          <SidebarItem title="About me" icon="i-mdi:information-outline" active={cdir === 'About me'} onClick={() => setCdir('About me')} />
          <SidebarItem title="Resume" icon="i-mdi:file-document-outline" active={cdir === 'Resume'} onClick={() => setCdir('Resume')} />
          <SidebarItem title="Journey" icon="i-mdi:compass-outline" active={cdir === 'Journey'} onClick={() => setCdir('Journey')} />
          <SidebarItem title="Work" icon="i-mdi:briefcase-outline" active={cdir === 'Work'} onClick={() => setCdir('Work')} />
          <SidebarItem title="Trash" icon="i-mdi:trash-can-outline" active={cdir === 'Trash'} onClick={() => setCdir('Trash')} />
          
          <div className="my-1"></div>
          
          <div className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 px-5 mt-3 mb-1 tracking-wide">My Projects</div>
          <SidebarItem title="Neram" icon="i-mdi:folder" active={cdir === 'Neram'} onClick={() => setCdir('Neram')} />

          <div className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 px-5 mt-3 mb-1 tracking-wide">Creations</div>
          <SidebarItem title="Elvan Navil" icon="i-mdi:folder-star-outline" active={cdir === 'Elvan Navil'} onClick={() => setCdir('Elvan Navil')} />
          <SidebarItem title="Old Portfolio" icon="i-mdi:folder-clock-outline" active={cdir === 'Old Portfolio'} onClick={() => setCdir('Old Portfolio')} />
        </div>  
      </div>

      {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-[#1e1e1e]">
          
          {/* Main Title Bar (Opaque) */}
          <div className="window-bar h-[34px] shrink-0 bg-transparent flex items-center px-3 gap-2 select-none pr-[140px]">
            {/* Empty space for dragging and controls on the right */}
          </div>

          {/* Toolbar */}
          <div className="h-[52px] flex items-center px-4 border-b border-gray-200 dark:border-white/10 justify-between shrink-0">
            
            <div className="flex items-center space-x-4">
            {/* Back / Forward */}
            <div className="flex items-center text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-[#2c2c2c] rounded-full overflow-hidden">
              <button 
                className={`px-2 py-1 transition-colors ${parentAction ? 'hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer' : 'opacity-40 cursor-default'}`} 
                onClick={() => parentAction && parentAction()}
              >
                <span className="i-mdi:chevron-left text-2xl block"></span>
              </button>
              <div className="w-[1px] h-4 bg-gray-300 dark:bg-gray-600"></div>
              <button className="px-2 py-1 opacity-40 cursor-default transition-colors">
                <span className="i-mdi:chevron-right text-2xl block"></span>
              </button>
            </div>
            
            {/* Title */}
            <div className="font-bold text-gray-800 dark:text-gray-200 text-sm tracking-wide">
              {currentTitle}
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* Search */}
            <div className="flex items-center bg-gray-100 dark:bg-[#2c2c2c] rounded-full px-3 w-48">
              <span className="i-mdi:magnify text-gray-400 text-lg mr-1 block"></span>
              <input 
                type="text" 
                placeholder="தேடுக" 
                style={{ fontFamily: "'Mukta Malar', sans-serif" }}
                className="bg-transparent border-none outline-none text-sm w-full py-1.5 text-gray-700 dark:text-gray-300 placeholder-gray-400"
                value={searchtxt}
                onChange={(e) => setShText(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 relative">
          <div className={viewMode === 'list' ? "flex flex-col gap-1 w-full" : "flex flex-wrap gap-x-4 gap-y-2 items-start"}>
            {data.filter((i:any) => i.name.toLowerCase().includes(searchtxt.toLowerCase())).map((item: any) => (
              <div
                key={item.id}
                className={
                  viewMode === 'list'
                    ? "flex flex-row items-center cursor-default p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors w-full gap-3"
                    : "flex flex-col items-center justify-start cursor-default p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors w-[100px]"
                }
                onDoubleClick={() => {
                  if (item.type === 'folder') {
                    if (cdir === 'Journey') {
                      setJourneyPath([...journeyPath, { id: item.id, name: item.name }]);
                    } else {
                      setCdir(item.name);
                    }
                  } else if (item.type === 'app') {
                    window.dispatchEvent(new CustomEvent("OPEN_APP", { detail: { id: item.appId } }));
                  } else if (item.type === 'resume') {
                    window.dispatchEvent(new CustomEvent("OPEN_APP", { detail: { id: "resume" } }));
                  } else if (item.type === 'about-me') {
                    window.dispatchEvent(new CustomEvent("OPEN_APP", { detail: { id: "about-me" } }));
                  } else if (item.type === 'languages-known') {
                    window.dispatchEvent(new CustomEvent("OPEN_APP", { detail: { id: "languages-known" } }));
                  } else if (item.type === 'education') {
                    window.dispatchEvent(new CustomEvent("OPEN_APP", { detail: { id: "education" } }));
                  } else if (item.type === 'me-image') {
                    window.dispatchEvent(new CustomEvent("OPEN_APP", { detail: { id: "me-image" } }));
                  } else if (item.type === 'pdf') {
                    if (item.openExternal) {
                      window.open(item.link, '_blank');
                    } else {
                      useStore.getState().setPdfLink(item.link);
                      useStore.getState().setPdfTitle(item.name || "Document Viewer");
                      useStore.getState().setPdfOrientation(item.orientation || "horizontal");
                      window.dispatchEvent(new CustomEvent("OPEN_APP", { detail: { id: "pdf-viewer" } }));
                    }
                  } else if (item.type === 'text') {
                    useStore.getState().setTextFileViewerData({ title: item.name, content: item.content });
                    window.dispatchEvent(new CustomEvent("OPEN_APP", { detail: { id: "text-file-viewer" } }));
                  } else if (item.type === 'image') {
                    if (item.openExternal) {
                      window.open(item.link, '_blank');
                    } else {
                      useStore.getState().setImageViewerLink(item.link);
                      useStore.getState().setImageViewerTitle(item.name || "Image Viewer");
                      useStore.getState().setImageViewerOrientation(item.orientation || "horizontal");
                      window.dispatchEvent(new CustomEvent("OPEN_APP", { detail: { id: "image-viewer" } }));
                    }
                  }
                }}
              >
                <div className={viewMode === 'list' ? "p-1 flex items-center justify-center w-[32px] h-[32px]" : "p-1 mb-1 flex items-center justify-center w-[64px] h-[64px]"}>
                  {item.type === 'folder' ? (
                    <MacFolderIcon type={item.icon} />
                  ) : item.type === 'app' ? (
                    <img src={apps.find((a) => a.id === item.appId)?.img} alt={item.name} className={viewMode === 'list' ? "w-[24px] h-[24px] object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.2)] dark:drop-shadow-md" : "w-[52px] h-[52px] object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.2)] dark:drop-shadow-md"} />
                  ) : item.type === 'about-me' ? (
                    <img src="img/icons/about_me_doc.svg" alt="About Me" className={viewMode === 'list' ? "w-[24px] h-[24px] object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.2)] dark:drop-shadow-md" : "w-[48px] h-[48px] object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.2)] dark:drop-shadow-md"} />
                  ) : item.type === 'languages-known' ? (
                    <img src="img/icons/about_me_doc.svg" alt="Languages Known" className={viewMode === 'list' ? "w-[24px] h-[24px] object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.2)] dark:drop-shadow-md" : "w-[48px] h-[48px] object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.2)] dark:drop-shadow-md"} />
                  ) : item.type === 'education' ? (
                    <img src="img/icons/about_me_doc.svg" alt="Education" className={viewMode === 'list' ? "w-[24px] h-[24px] object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.2)] dark:drop-shadow-md" : "w-[48px] h-[48px] object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.2)] dark:drop-shadow-md"} />
                  ) : item.type === 'me-image' ? (
                    <img src="img/icons/me_image.svg" alt="Me" className={viewMode === 'list' ? "w-[24px] h-[24px] object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.2)] dark:drop-shadow-md" : "w-[48px] h-[48px] object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.2)] dark:drop-shadow-md"} />
                  ) : item.type === 'resume' ? (
                    <img src="img/icons/resume_doc.svg" alt="Resume" className={viewMode === 'list' ? "w-[24px] h-[24px] object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.2)] dark:drop-shadow-md" : "w-[48px] h-[48px] object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.2)] dark:drop-shadow-md"} />
                  ) : item.type === 'pdf' ? (
                    <img src="img/icons/resume_doc.svg" alt="PDF" className={viewMode === 'list' ? "w-[24px] h-[24px] object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.2)] dark:drop-shadow-md" : "w-[48px] h-[48px] object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.2)] dark:drop-shadow-md"} />
                  ) : item.type === 'text' ? (
                    <img src="img/icons/about_me_doc.svg" alt="Text File" className={viewMode === 'list' ? "w-[24px] h-[24px] object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.2)] dark:drop-shadow-md" : "w-[48px] h-[48px] object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.2)] dark:drop-shadow-md"} />
                  ) : item.type === 'image' ? (
                    <img src="img/icons/me_image.svg" alt="Image" className={viewMode === 'list' ? "w-[24px] h-[24px] object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.2)] dark:drop-shadow-md" : "w-[48px] h-[48px] object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.2)] dark:drop-shadow-md"} />
                  ) : (
                    <FileIcon />
                  )}
                </div>
                <span className={viewMode === 'list' ? "text-[13px] text-gray-800 dark:text-gray-200 text-left leading-snug px-1 rounded flex-1 truncate" : "text-[13px] text-gray-800 dark:text-gray-200 text-center leading-snug px-1 pb-[2px] rounded line-clamp-2"}>
                  {item.name}
                </span>
              </div>
            ))}
          </div>
          
          {data.length === 0 && (
            <div className="flex justify-center items-center h-full text-gray-400 text-sm font-normal opacity-80 tracking-wide" style={{ fontFamily: '"Mukta Malar", sans-serif' }}>
              {loading ? (
                <div className="w-6 h-6 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                "எந்த பொருள்களும் இல்லை"
              )}
            </div>
          )}
        </div>



      </div>
    </div>
  );
}
