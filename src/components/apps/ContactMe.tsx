import React from "react";
import { useStore } from "~/stores";

export default function ContactMeApp() {
  const store = useStore();

  const lines = store.contactAddress.split('\n');

  // Extract display names from URLs
  const getDisplayLink = (url: string) => {
    try {
      return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
    } catch {
      return url;
    }
  };

  return (
    <div className="w-full h-full bg-[#F5F5F7] dark:bg-[#121212] overflow-y-auto custom-scrollbar select-text">
      <div className="max-w-[1100px] mx-auto px-5 py-12 md:py-24">
        
        <div className="text-center mb-10 md:mb-14">
          <h1 className="text-3xl md:text-[3rem] font-[800] mb-3 text-[#1a1a1a] dark:text-white tracking-tight">Let's Connect</h1>
          <p className="text-[1.1rem] text-[#666] dark:text-gray-400 font-medium">Open for collaborations, opportunities, or just a chat.</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-8 items-stretch">
          
          {/* Left Card: Contact Details */}
          <div className="bg-gradient-to-br from-white/90 to-white/65 dark:from-[#1e1e1e]/90 dark:to-[#1e1e1e]/65 backdrop-blur-[40px] border border-white/90 dark:border-white/10 rounded-[32px] p-8 md:p-10 shadow-[0_15px_40px_rgba(180,180,180,0.1)] dark:shadow-[0_15px_40px_rgba(0,0,0,0.3)] transition-transform hover:-translate-y-1 duration-300">
            <h2 className="text-2xl font-[800] mb-6 flex items-center gap-3 text-[#1a1a1a] dark:text-white">
              <span className="i-mdi:contacts text-[#ff9e18] text-2xl"></span>
              Contact Details
            </h2>
            
            <div className="flex flex-col gap-3">
              <a href={`tel:${store.contactPhone.replace(/\s+/g, '')}`} className="flex items-center gap-4 p-3 rounded-2xl hover:bg-[#ff9e18]/10 transition-colors group w-full">
                <span className="i-mdi:phone text-[1.6rem] text-[#ff9e18] shrink-0"></span>
                <span className="text-[1.05rem] font-[600] text-[#1a1a1a] dark:text-white group-hover:translate-x-1 transition-transform">{store.contactPhone}</span>
              </a>
              
              <a href={`mailto:${store.contactEmail}`} className="flex items-center gap-4 p-3 rounded-2xl hover:bg-[#ff9e18]/10 transition-colors group w-full">
                <span className="i-mdi:email text-[1.6rem] text-[#ff9e18] shrink-0"></span>
                <span className="text-[1.05rem] font-[600] text-[#1a1a1a] dark:text-white truncate group-hover:translate-x-1 transition-transform">{store.contactEmail}</span>
              </a>
              
              <a href={store.contactLinkedin} target="_blank" rel="noreferrer" className="flex items-center gap-4 p-3 rounded-2xl hover:bg-[#ff9e18]/10 transition-colors group w-full">
                <span className="i-mdi:linkedin text-[1.6rem] text-[#ff9e18] shrink-0"></span>
                <span className="text-[1.05rem] font-[600] text-[#1a1a1a] dark:text-white truncate group-hover:translate-x-1 transition-transform">{getDisplayLink(store.contactLinkedin)}</span>
              </a>
              
              <a href={store.contactGithub} target="_blank" rel="noreferrer" className="flex items-center gap-4 p-3 rounded-2xl hover:bg-[#ff9e18]/10 transition-colors group w-full">
                <span className="i-mdi:github text-[1.6rem] text-[#ff9e18] shrink-0"></span>
                <span className="text-[1.05rem] font-[600] text-[#1a1a1a] dark:text-white truncate group-hover:translate-x-1 transition-transform">{getDisplayLink(store.contactGithub)}</span>
              </a>
              
              <div className="flex items-start gap-4 p-3 rounded-2xl w-full cursor-default">
                <span className="i-mdi:map-marker text-[1.6rem] text-[#ff9e18] shrink-0 mt-1"></span>
                <div className="flex flex-col">
                  <span className="text-[1.05rem] font-[600] text-[#1a1a1a] dark:text-white">{lines[0]}</span>
                  {lines[1] && <span className="text-[0.9rem] text-[#666] dark:text-gray-400 mt-[2px]">{lines[1]}</span>}
                </div>
              </div>
            </div>
          </div>
          
          {/* Right Card: CTA */}
          <div className="bg-gradient-to-br from-white/90 to-white/65 dark:from-[#1e1e1e]/90 dark:to-[#1e1e1e]/65 backdrop-blur-[40px] border border-white/90 dark:border-white/10 rounded-[32px] p-8 md:p-12 shadow-[0_15px_40px_rgba(180,180,180,0.1)] dark:shadow-[0_15px_40px_rgba(0,0,0,0.3)] transition-transform hover:-translate-y-1 duration-300 flex flex-col justify-center items-center text-center">
            <h2 className="text-[2rem] font-[800] mb-4 text-[#1a1a1a] dark:text-white">Thank You!</h2>
            <p className="text-[1.1rem] text-[#555] dark:text-gray-300 leading-[1.6] mb-8">
              {store.contactText}
            </p>
            
            <a href={`mailto:${store.contactEmail}`} className="bg-[#ff9e18] hover:bg-[#ffa733] text-black font-[700] text-[1.1rem] py-[18px] px-[45px] rounded-full shadow-[0_10px_30px_rgba(255,158,24,0.3)] hover:shadow-[0_20px_40px_rgba(255,158,24,0.45)] transition-all flex items-center gap-[10px] hover:-translate-y-[3px]">
              Write me an Email
              <span className="i-mdi:arrow-top-right text-xl"></span>
            </a>
          </div>
          
        </div>
      </div>
    </div>
  );
}
