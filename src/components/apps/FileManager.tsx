import React, { useState } from "react";

const mockFiles = {
  "Home": [
    { id: "desk", name: "Desktop", type: "folder", icon: "desk" },
    { id: "docs", name: "Documents", type: "folder", icon: "docs" },
    { id: "down", name: "Downloads", type: "folder", icon: "down" },
    { id: "music", name: "Music", type: "folder", icon: "music" },
    { id: "pics", name: "Pictures", type: "folder", icon: "pics" },
    { id: "vid", name: "Videos", type: "folder", icon: "vid" },
    { id: "cdrive", name: "OS (C:)", type: "folder", icon: "disc" },
  ],
  "Desktop": [
    { id: "portfolio", name: "Portfolio", type: "file", icon: "app" },
  ],
  "Documents": [],
  "Downloads": [
    { id: "installer", name: "Installer.exe", type: "file", icon: "exe" },
  ],
  "Music": [],
  "Pictures": [
    { id: "wall", name: "Wallpaper.jpg", type: "file", icon: "image" },
  ],
  "Videos": [],
  "OS (C:)": [],
};

const Icon = ({ src, width = 16, className = "" }: any) => {
  return <img className={className} width={width} src={`/img/icons/win/${src}.png`} onError={(e:any) => e.target.style.display='none'} alt="" />;
};

const Dropdown = ({ title, icon, isDropped, notoggle, children }: any) => {
  const [open, setOpen] = useState(isDropped || false);
  return (
    <div className="dropdownmenu">
      <div className="droptitle cursor-pointer" onClick={() => !notoggle && setOpen(!open)}>
        {!notoggle ? (
          <span className={`arrUi i-fa-solid:chevron-${open ? 'down' : 'right'} text-[10px] w-[10px] mr-1 text-gray-400`} />
        ) : (
          <span className="arrUi i-fa-solid:circle opacity-0 text-[10px] w-[10px] mr-1" />
        )}
        <div className="navtitle flex items-center prtclk flex-grow text-[12.5px] py-0.5">
          {icon && <Icon className="mr-1" width={16} src={icon + "-sm"} />}
          <span>{title}</span>
        </div>
      </div>
      {!notoggle && open && (
        <div className="dropcontent pl-[0.6em]">
          {children}
        </div>
      )}
    </div>
  );
};

export default function FileManager() {
  const [cdir, setCdir] = useState("Home");
  const [searchtxt, setShText] = useState("");

  const data = (mockFiles as any)[cdir] || [];

  return (
    <div className="msfiles flex flex-col h-full w-full select-none font-sans rounded-b-lg overflow-hidden">
      <div className="windowScreen flex flex-col flex-grow">
        {/* Ribbon */}
        <div className="msribbon flex">
          <div className="ribsec">
            <div className="drdwcont flex items-center">
              <span className="i-mdi:plus mr-1" />
              <span>New</span>
            </div>
          </div>
          <div className="ribsec">
            <span className="i-mdi:content-cut mx-1" />
            <span className="i-mdi:content-copy mx-1" />
            <span className="i-mdi:content-paste mx-1" />
            <span className="i-mdi:cursor-text mx-1" />
            <span className="i-mdi:share-variant mx-1" />
          </div>
          <div className="ribsec">
            <div className="drdwcont flex items-center">
              <span className="i-mdi:sort mr-1" />
              <span>Sort</span>
            </div>
            <div className="drdwcont flex items-center">
              <span className="i-mdi:view-list mr-1" />
              <span>View</span>
            </div>
          </div>
        </div>

        <div className="restWindow flex-grow flex flex-col h-full">
          {/* Navigation Bar */}
          <div className="sec1">
            <span className={`navIcon i-fa-solid:arrow-left cursor-pointer ${cdir === 'Home' ? 'disableIt' : 'hvtheme'}`} onClick={() => setCdir("Home")} />
            <span className="navIcon i-fa-solid:arrow-right disableIt" />
            <span className="navIcon i-fa-solid:arrow-up hvtheme cursor-pointer" onClick={() => setCdir("Home")} />
            
            <div className="path-bar noscroll" tabIndex={-1}>
              <div className="dirfbox h-full flex">
                <div className="dirCont flex items-center cursor-pointer" onClick={() => setCdir("Home")}>
                  <Icon className="pr-1 pb-px" width={16} src="thispc-sm" />
                  <span className="dirchev i-fa-solid:chevron-right text-[8px]" />
                </div>
                {cdir !== "Home" && (
                  <div className="dirCont flex items-center cursor-pointer">
                    <div className="dncont" tabIndex={-1}>{cdir}</div>
                    <span className="dirchev i-fa-solid:chevron-right text-[8px]" />
                  </div>
                )}
              </div>
            </div>
            
            <div className="srchbar">
              <Icon className="searchIcon" src="search" width={12} />
              <input
                type="text"
                onChange={(e) => setShText(e.target.value)}
                value={searchtxt}
                placeholder="Search"
              />
            </div>
          </div>

          {/* Main Content Area */}
          <div className="sec2">
            {/* Sidebar / NavPane */}
            <div className="navpane win11Scroll">
              <div className="extcont">
                <Dropdown icon="star" title="Quick access" isDropped>
                  <Dropdown icon="down" title="Downloads" notoggle pinned />
                  <Dropdown icon="user" title="Blue" notoggle pinned />
                  <Dropdown icon="docs" title="Documents" notoggle pinned />
                  <Dropdown title="Github" notoggle />
                  <Dropdown icon="pics" title="Pictures" notoggle />
                </Dropdown>
                <Dropdown icon="onedrive" title="OneDrive" notoggle />
                <Dropdown icon="thispc" title="This PC" isDropped>
                  <Dropdown icon="desk" title="Desktop" notoggle />
                  <Dropdown icon="docs" title="Documents" notoggle />
                  <Dropdown icon="down" title="Downloads" notoggle />
                  <Dropdown icon="music" title="Music" notoggle />
                  <Dropdown icon="pics" title="Pictures" notoggle />
                  <Dropdown icon="vid" title="Videos" notoggle />
                  <Dropdown icon="disc" title="OS (C:)" notoggle />
                  <Dropdown icon="disk" title="Blue (D:)" notoggle />
                </Dropdown>
              </div>
            </div>

            {/* Folder Content Area */}
            <div className="contentarea" tabIndex={-1}>
              <div className="contentwrap win11Scroll">
                <div className="gridshow" data-size="lg">
                  {data.filter((i:any) => i.name.toLowerCase().includes(searchtxt.toLowerCase())).map((item: any) => (
                    <div
                      key={item.id}
                      className="conticon hvtheme flex flex-col items-center prtclk"
                      onClick={() => item.type === 'folder' && setCdir(item.name)}
                    >
                      <img src={`/img/icons/${item.icon}.png`} alt="" className="w-16 h-16 object-contain mb-1 drop-shadow-md" onError={(e:any) => e.target.style.display='none'} />
                      <span>{item.name}</span>
                    </div>
                  ))}
                </div>
                {data.length === 0 && (
                  <span className="text-xs mx-auto text-gray-500 mt-10">This folder is empty.</span>
                )}
              </div>
            </div>
          </div>

          {/* Footer bar */}
          <div className="sec3">
            <div className="item-count text-xs">{data.length} items</div>
            <div className="view-opts flex">
              <Icon className="viewicon hvtheme p-1" src="viewinfo" width={16} />
              <Icon className="viewicon hvtheme p-1" src="viewlarge" width={16} data-open="true" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
