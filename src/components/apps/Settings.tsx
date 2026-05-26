import React, { useState } from "react";
import data from "~/configs/settingsData.json";
import { wallpapers } from "~/configs";
import { useStore } from "~/stores";

export default function Settings() {
  const [page, setPage] = useState("System"); // default System
  const [nav, setNav] = useState("");
  const [updating, setUpdating] = useState(false);
  const [upmodalOpen, setUpmodalOpen] = useState(false);

  const { dark, toggleDark } = useStore((state) => ({
    dark: state.dark,
    toggleDark: state.toggleDark
  }));

  const userName = "User";

  return (
    <div className="settingsApp flex flex-col h-full w-full select-none font-sans rounded-b-lg overflow-hidden bg-[var(--fakeMica)] text-[var(--txt-col)]">
      <div className="windowScreen flex flex-col flex-grow">
        <div className="restWindow flex-grow flex flex-col bg-[var(--bg1)] h-full relative">
          <nav className={nav}>
            <div className="nav_top">
              <div className="account" onClick={() => setPage("Accounts")}>
                <img
                  src="/img/settings/defAccount.webp"
                  alt=""
                  height={60}
                  width={60}
                  onError={(e:any) => e.target.style.display='none'}
                />
                <div>
                  <p>{userName}</p>
                  <p>Local Account</p>
                </div>
              </div>
              <input
                type="text"
                className="search"
                placeholder="Find a setting "
                name="search"
              />
            </div>
            <div className="nav_bottom win11Scroll">
              {Object.keys(data).map((e) => {
                return (
                  <div
                    key={e}
                    className={`navLink ${e === page ? "selected" : ""}`}
                    onClick={() => setPage(e)}
                  >
                    <img
                      src={`/img/settings/${e}.webp`}
                      alt=""
                      height={16}
                      width={16}
                      onError={(e:any) => e.target.style.display='none'}
                    />
                    {e}
                  </div>
                );
              })}
              <div className="marker"></div>
            </div>
          </nav>

          {Object.keys(data).map((e) => {
            return (
              page === e && (
                <main key={e}>
                  <h1>{e}</h1>
                  <div className="tilesCont win11Scroll">
                    {(data as any)[e].map((item: any, i: number) => {
                      switch (item.type) {
                        case "sysTop":
                          return (
                            <div key={i} className={item.type}>
                              <div className="left">
                                <img
                                  src={dark ? wallpapers.night : wallpapers.day}
                                  alt=""
                                  className="device_img"
                                />
                                <div className="column_device">
                                  <p className="device_name">Computer</p>
                                  <p className="device_model">Portfolio</p>
                                  <p className="device_rename">Rename</p>
                                </div>
                              </div>
                              <div className="right">
                                <div className="column">
                                  <img
                                    src="https://upload.wikimedia.org/wikipedia/commons/2/25/Microsoft_icon.svg"
                                    height={20}
                                    alt=""
                                  />
                                  <p>
                                    Microsoft 365
                                    <br />
                                    <span className="column_lower">
                                      View benefits
                                    </span>
                                  </p>
                                </div>
                                <div
                                  className="column"
                                  onClick={() => setPage("Windows Update")}
                                >
                                  <img
                                    src="/img/settings/Windows Update.webp"
                                    alt=""
                                    height={20}
                                    onError={(e:any) => e.target.style.display='none'}
                                  />
                                  <p>
                                    Windows Update
                                    <br />
                                    <span className="column_lower">
                                      You're up to date
                                    </span>
                                  </p>
                                </div>
                              </div>
                            </div>
                          );
                        case "netTop":
                          return (
                            <div key={i} className="netTop">
                              <div>
                                <img
                                  src="/img/settings/wifi.png"
                                  alt=""
                                  height={100}
                                  onError={(e:any) => e.target.style.display='none'}
                                />
                                <div>
                                  <h2 className="font-medium text-lg">WiFi</h2>
                                  <p>Connected, secured</p>
                                </div>
                              </div>
                              <div className="box">
                                <span className="settingsIcon"></span>
                                <div>
                                  <h3>Properties</h3>
                                  <p>Public network 5 Ghz</p>
                                </div>
                              </div>
                              <div className="box">
                                <span className="settingsIcon"></span>
                                <div>
                                  <h3>Data Usage</h3>
                                  <p>
                                    {Math.round(Math.random() * 100)}GB, last 30
                                    days
                                  </p>
                                </div>
                              </div>
                            </div>
                          );
                        case "personaliseTop":
                          return (
                            <div key={i} className="personaliseTop">
                              <img
                                className="mainImg"
                                src={dark ? wallpapers.night : wallpapers.day}
                                alt=""
                              />
                              <div>
                                <h3>Select a theme to apply</h3>
                                <div className="bgBox flex">
                                  <div className={`w-1/3 p-1 cursor-pointer border-2 ${!dark ? 'border-blue-500' : 'border-transparent'}`} onClick={() => dark && toggleDark()}>
                                    <img src={wallpapers.day} className="w-full h-full object-cover rounded" alt="Light Theme" />
                                  </div>
                                  <div className={`w-1/3 p-1 cursor-pointer border-2 ${dark ? 'border-blue-500' : 'border-transparent'}`} onClick={() => !dark && toggleDark()}>
                                    <img src={wallpapers.night} className="w-full h-full object-cover rounded" alt="Dark Theme" />
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        case "accountsTop":
                          return (
                            <div key={i} className="accountsTop ">
                              <img
                                src="/img/settings/defAccount.webp"
                                alt=""
                                width={90}
                                onError={(e:any) => e.target.style.display='none'}
                              />
                              <div>
                                <p>{userName.toUpperCase()}</p>
                                <p>Local Account</p>
                                <p>Administrator</p>
                              </div>
                            </div>
                          );
                        case "timeTop":
                          return (
                            <div key={i} className="timeTop">
                              <h1>
                                {new Date().toLocaleTimeString("en-US", {
                                  hour: "numeric",
                                  minute: "numeric",
                                  hour12: true,
                                })}
                              </h1>
                            </div>
                          );
                        case "langSwitcher":
                          return (
                            <div key={i} className="tile langSwitcherTile">
                              <span className="settingsIcon"></span>
                              <div className="tile_content">
                                <p>Windows display language</p>
                                <p className="tile_desc">
                                  Windows features like Settings and File
                                  Explorer will appear in this language
                                </p>
                              </div>
                            </div>
                          );
                        case "updateTop":
                          return (
                            <div key={i} className="updateTop">
                              <div className="left">
                                <img
                                  src="/img/settings/update.png"
                                  width={90}
                                  alt=""
                                  onError={(e:any) => e.target.style.display='none'}
                                />
                                <div>
                                  <h2>You're up to date</h2>
                                  <p>Last checked: Today</p>
                                </div>
                              </div>
                              <div className="right">
                                <div
                                  className="btn cursor-pointer bg-[var(--clrPrm)] text-[var(--alt-txt)] px-4 py-2 rounded"
                                  onClick={() => {
                                    setUpdating(true);
                                    setTimeout(() => {
                                      setUpdating(false);
                                      setUpmodalOpen(true);
                                    }, Math.random() * 2000);
                                  }}
                                >
                                  {updating
                                    ? "Checking for updates..."
                                    : "Check for updates"}
                                </div>
                              </div>
                            </div>
                          );

                        case "subHeading":
                        case "spacer":
                          return (
                            <div key={i} className={item.type}>
                              {item.name}
                            </div>
                          );
                        case "tile":
                        case "tile square":
                        case "tile thin-blue":
                          return (
                            <div key={i} className={item.type}>
                              <span className="settingsIcon">{item.icon}</span>
                              <div>
                                <p>{item.name}</p>
                                <p className="tile_desc">{item.desc}</p>
                              </div>
                            </div>
                          );
                        default:
                          return null;
                      }
                    })}
                  </div>
                </main>
              )
            );
          })}

          {upmodalOpen && (
            <>
              <div className="absolute z-30 bg-black bg-opacity-60 h-full w-full top-0 left-0"></div>

              <div
                className="absolute top-[50%] left-[50%] z-50 rounded"
                style={{
                  transform: `translateX(-50%) translateY(-50%)`,
                  background: `var(--wintheme)`,
                  padding: `1.5rem`,
                }}
              >
                <h1
                  style={{
                    marginBottom: `10px`,
                  }}
                  className="text-2xl font-semibold"
                >
                  Restart required
                </h1>
                <p>
                  Some changes will not take effect until you restart your
                  device.
                </p>

                <div
                  className="flex"
                  style={{
                    marginTop: `14px`,
                  }}
                >
                  <button
                    style={{
                      padding: "10px",
                      backgroundColor: "var(--clrPrm)",
                      color: "var(--alt-txt)",
                      marginRight: "10px",
                    }}
                    onClick={() => {
                      window.location.reload();
                    }}
                    className="flex-1 rounded border-none hover:opacity-95 cursor-pointer"
                  >
                    Restart now
                  </button>
                  <button
                    style={{
                      padding: "10px",
                      color: "var(--sat-txt)",
                    }}
                    className="flex-1 rounded border border-gray-400 cursor-pointer"
                    onClick={() => {
                      setUpmodalOpen(false);
                    }}
                  >
                    Restart later
                  </button>
                </div>
              </div>
            </>
          )}

          <div className="navMenuBtn" onClick={() => setNav(nav ? "" : "open")}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="currentColor"
              viewBox="0 0 48 48"
              width={24}
              height={24}
            >
              <path d="M5.5 9a1.5 1.5 0 1 0 0 3h37a1.5 1.5 0 1 0 0-3h-37zm0 13.5a1.5 1.5 0 1 0 0 3h37a1.5 1.5 0 1 0 0-3h-37zm0 13.5a1.5 1.5 0 1 0 0 3h37a1.5 1.5 0 1 0 0-3h-37z" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
