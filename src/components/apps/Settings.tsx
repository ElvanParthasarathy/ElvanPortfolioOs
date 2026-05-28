import React, { useState } from "react";
import { wallpapers } from "~/configs";
import { useStore } from "~/stores";

const SidebarItem = ({ title, icon, active, onClick }: any) => (
  <div
    className={`flex items-center px-3 py-1.5 mx-2 my-1 rounded-full cursor-pointer text-[13px] ${active ? 'bg-black/10 dark:bg-white/10 text-black dark:text-white font-medium' : 'text-gray-700 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/5'}`}
    onClick={onClick}
    onPointerDown={(e) => e.stopPropagation()}
  >
    <span className={`i-mdi:${icon} text-lg mr-2 ${active ? 'text-blue-500' : 'text-gray-500 dark:text-gray-400'}`}></span>
    <span>{title}</span>
  </div>
);

export default function Settings() {
  const store = useStore();
  const activeTab = store.settingsTab;
  const setActiveTab = store.setSettingsTab;
  const { dark, toggleDark } = store;

  return (
    <div className="flex flex-row h-full w-full bg-transparent text-gray-800 dark:text-gray-100 font-sans select-none overflow-hidden rounded-b-lg">
      
      {/* Full-height Sidebar (Mac Style) */}
      <div className="w-[220px] bg-gray-100 dark:bg-[#282829] border-r-[0.5px] border-black/[0.03] dark:border-white/[0.02] flex flex-col shrink-0">
        
        {/* Sidebar Title Bar */}
        <div className="window-bar h-[34px] shrink-0 flex items-center px-3 gap-2 select-none">
          <img src="img/icons/settings.png" alt="Settings" className="w-4 h-4 object-contain" />
          <span className="text-xs font-medium text-gray-800 dark:text-gray-200">Settings</span>
        </div>

        <div className="flex flex-col pt-4">
          <div className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 px-5 mb-1 uppercase tracking-wider">System</div>
          <SidebarItem title="About this OS" icon="information-outline" active={activeTab === 'about'} onClick={() => setActiveTab('about')} />
          <SidebarItem title="Tech Stack" icon="code-tags" active={activeTab === 'tech'} onClick={() => setActiveTab('tech')} />
          
          <div className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 px-5 mt-6 mb-1 uppercase tracking-wider">Preferences</div>
          <SidebarItem title="Personalization" icon="palette-outline" active={activeTab === 'personalization'} onClick={() => setActiveTab('personalization')} />

          <div className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 px-5 mt-6 mb-1 uppercase tracking-wider">Personal</div>
          <SidebarItem title="Contact Me" icon="card-account-mail-outline" active={activeTab === 'contact'} onClick={() => setActiveTab('contact')} />

        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-[#1e1e1e] h-full overflow-y-auto custom-scrollbar relative">
        <div className="p-10 max-w-3xl w-full mx-auto">
          
          {/* About Tab */}
          {activeTab === "about" && (
            <div className="animate-entry flex flex-col gap-8">
              <div>
                <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">About this OS</h1>
                <p className="text-gray-500 dark:text-gray-400">Elvan Parthasarathy's Interactive Portfolio</p>
              </div>

              <div className="bg-gray-50 dark:bg-[#2d2d32] p-6 rounded-xl border border-gray-200 dark:border-gray-700/50">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                     <img src="img/ui/jaiprofile.webp" alt="Elvan" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Elvan Parthasarathy</h3>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">System Information</h3>
                <div className="bg-gray-50 dark:bg-[#2d2d32] rounded-xl border border-gray-200 dark:border-gray-700/50 divide-y divide-gray-200 dark:divide-gray-700/50">
                  <div className="flex justify-between px-6 py-4">
                    <span className="text-gray-500 dark:text-gray-400">Version</span>
                    <span className="font-medium">2.0.0 (Web OS)</span>
                  </div>
                  <div className="flex justify-between px-6 py-4">
                    <span className="text-gray-500 dark:text-gray-400">Device Model</span>
                    <span className="font-medium">Web Browser Virtual Machine</span>
                  </div>
                  <div className="flex justify-between px-6 py-4">
                    <span className="text-gray-500 dark:text-gray-400">Developer</span>
                    <span className="font-medium">ElvanParthasarathy</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tech Stack Tab */}
          {activeTab === "tech" && (
            <div className="animate-entry flex flex-col gap-8">
              <div>
                <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">Tech Stack</h1>
                <p className="text-gray-500 dark:text-gray-400">The components and tools powering this experience</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* React */}
                <div className="flex items-center gap-4 bg-gray-50 dark:bg-[#2d2d32] p-4 rounded-xl border border-gray-200 dark:border-gray-700/50 hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
                  <div className="w-12 h-12 rounded-lg bg-white dark:bg-[#1a1c24] border border-gray-100 dark:border-white/5 flex items-center justify-center shrink-0 shadow-sm">
                    <span className="i-mdi:react text-blue-500 text-2xl" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">React 18</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">UI Component Library</p>
                  </div>
                </div>

                {/* Vite */}
                <div className="flex items-center gap-4 bg-gray-50 dark:bg-[#2d2d32] p-4 rounded-xl border border-gray-200 dark:border-gray-700/50 hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
                  <div className="w-12 h-12 rounded-lg bg-white dark:bg-[#1a1c24] border border-gray-100 dark:border-white/5 flex items-center justify-center shrink-0 shadow-sm">
                    <span className="i-mdi:lightning-bolt text-yellow-500 text-2xl" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">Vite</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Next Generation Frontend Tooling</p>
                  </div>
                </div>

                {/* Tailwind */}
                <div className="flex items-center gap-4 bg-gray-50 dark:bg-[#2d2d32] p-4 rounded-xl border border-gray-200 dark:border-gray-700/50 hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
                  <div className="w-12 h-12 rounded-lg bg-white dark:bg-[#1a1c24] border border-gray-100 dark:border-white/5 flex items-center justify-center shrink-0 shadow-sm">
                    <span className="i-mdi:tailwind text-cyan-400 text-2xl" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">Tailwind CSS</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Utility-first CSS Framework</p>
                  </div>
                </div>

                {/* Zustand */}
                <div className="flex items-center gap-4 bg-gray-50 dark:bg-[#2d2d32] p-4 rounded-xl border border-gray-200 dark:border-gray-700/50 hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
                  <div className="w-12 h-12 rounded-lg bg-white dark:bg-[#1a1c24] border border-gray-100 dark:border-white/5 flex items-center justify-center shrink-0 shadow-sm">
                    <span className="i-mdi:bear text-orange-800 dark:text-orange-300 text-2xl" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">Zustand</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">State Management</p>
                  </div>
                </div>

                {/* Framer Motion */}
                <div className="flex items-center gap-4 bg-gray-50 dark:bg-[#2d2d32] p-4 rounded-xl border border-gray-200 dark:border-gray-700/50 hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
                  <div className="w-12 h-12 rounded-lg bg-white dark:bg-[#1a1c24] border border-gray-100 dark:border-white/5 flex items-center justify-center shrink-0 shadow-sm">
                    <span className="i-mdi:animation-play text-pink-500 text-2xl" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">Framer Motion</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Animation Library</p>
                  </div>
                </div>

                {/* TypeScript */}
                <div className="flex items-center gap-4 bg-gray-50 dark:bg-[#2d2d32] p-4 rounded-xl border border-gray-200 dark:border-gray-700/50 hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
                  <div className="w-12 h-12 rounded-lg bg-white dark:bg-[#1a1c24] border border-gray-100 dark:border-white/5 flex items-center justify-center shrink-0 shadow-sm">
                    <span className="i-mdi:language-typescript text-blue-600 text-2xl" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">TypeScript</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Static Type Checking</p>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* Personalization Tab */}
          {activeTab === "personalization" && (
            <div className="animate-entry flex flex-col gap-8">
              <div>
                <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">Personalization</h1>
                <p className="text-gray-500 dark:text-gray-400">Customize your workspace</p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">Appearance</h3>
                <div className="bg-gray-50 dark:bg-[#2d2d32] p-6 rounded-xl border border-gray-200 dark:border-gray-700/50">
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-5">
                    Select a theme mode to apply globally across the OS.
                  </p>
                  
                  <div className="flex gap-4">
                    <div 
                      onClick={() => dark && toggleDark()}
                      className={`flex-1 flex flex-col gap-2 cursor-pointer group`}
                    >
                      <div className={`aspect-video rounded-lg overflow-hidden border-2 transition-colors shadow-sm ${!dark ? 'border-blue-500 dark:border-blue-400' : 'border-gray-200 dark:border-gray-700 group-hover:border-gray-300 dark:group-hover:border-gray-600'}`}>
                        <img src={wallpapers.day} className="w-full h-full object-cover" alt="Light Theme" />
                      </div>
                      <div className="flex items-center justify-center gap-2">
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${!dark ? 'border-blue-500 dark:border-blue-400' : 'border-gray-300 dark:border-gray-600'}`}>
                          {!dark && <div className="w-2 h-2 bg-blue-500 dark:bg-blue-400 rounded-full" />}
                        </div>
                        <span className={`text-sm font-medium ${!dark ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>Light Mode</span>
                      </div>
                    </div>

                    <div 
                      onClick={() => !dark && toggleDark()}
                      className={`flex-1 flex flex-col gap-2 cursor-pointer group`}
                    >
                      <div className={`aspect-video rounded-lg overflow-hidden border-2 transition-colors shadow-sm ${dark ? 'border-blue-500 dark:border-blue-400' : 'border-gray-200 dark:border-gray-700 group-hover:border-gray-300 dark:group-hover:border-gray-600'}`}>
                        <img src={wallpapers.night} className="w-full h-full object-cover" alt="Dark Theme" />
                      </div>
                      <div className="flex items-center justify-center gap-2">
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${dark ? 'border-blue-500 dark:border-blue-400' : 'border-gray-300 dark:border-gray-600'}`}>
                          {dark && <div className="w-2 h-2 bg-blue-500 dark:bg-blue-400 rounded-full" />}
                        </div>
                        <span className={`text-sm font-medium ${dark ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>Dark Mode</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}
          
          {/* Contact Me Tab */}
          {activeTab === "contact" && (
            <div className="animate-entry flex flex-col gap-8">
              <div>
                <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">Let's Connect</h1>
                <p className="text-gray-500 dark:text-gray-400">Open for collaborations, opportunities, or just a chat.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                
                {/* Left Card: Contact Details */}
                <div className="bg-gray-50 dark:bg-[#2d2d32] p-6 rounded-xl border border-gray-200 dark:border-gray-700/50 flex flex-col">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-900 dark:text-white">
                    <span className="i-mdi:contacts text-blue-500 text-xl"></span>
                    Contact Details
                  </h3>
                  
                  <div className="flex flex-col gap-1">
                    <a href={`tel:${store.contactPhone.replace(/\s+/g, '')}`} className="flex items-center gap-3 p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors group w-full">
                      <span className="i-mdi:phone text-lg text-gray-500 dark:text-gray-400 shrink-0"></span>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors">{store.contactPhone}</span>
                    </a>
                    
                    <a href={`mailto:${store.contactEmail}`} className="flex items-center gap-3 p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors group w-full">
                      <span className="i-mdi:email text-lg text-gray-500 dark:text-gray-400 shrink-0"></span>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors truncate">{store.contactEmail}</span>
                    </a>
                    
                    <a href={store.contactLinkedin} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors group w-full">
                      <span className="i-mdi:linkedin text-lg text-gray-500 dark:text-gray-400 shrink-0"></span>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors truncate">linkedin.com/in/jaiprakashpartha</span>
                    </a>
                    
                    <a href={store.contactGithub} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors group w-full">
                      <span className="i-mdi:github text-lg text-gray-500 dark:text-gray-400 shrink-0"></span>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors truncate">github.com/elvanparthasarathy</span>
                    </a>
                    
                    <div className="flex items-start gap-3 p-2 rounded-lg w-full mt-2">
                      <span className="i-mdi:map-marker text-lg text-gray-500 dark:text-gray-400 shrink-0 mt-0.5"></span>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{store.contactAddress.split('\n')[0]}</span>
                        {store.contactAddress.split('\n')[1] && <span className="text-xs text-gray-500 dark:text-gray-500 mt-0.5">{store.contactAddress.split('\n')[1]}</span>}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Card: CTA */}
                <div className="bg-gray-50 dark:bg-[#2d2d32] p-6 rounded-xl border border-gray-200 dark:border-gray-700/50 flex flex-col justify-center items-center text-center">
                  <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">Thank You!</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-6 px-2">
                    {store.contactText}
                  </p>
                  
                  <a href={`mailto:${store.contactEmail}`} className="bg-blue-500 hover:bg-blue-600 text-white font-medium text-sm py-2 px-6 rounded-lg shadow-sm transition-colors flex items-center gap-2">
                    Write me an Email
                    <span className="i-mdi:arrow-top-right text-base"></span>
                  </a>
                </div>

              </div>
            </div>
          )}
          
        </div>
      </div>
    </div>
  );
}
