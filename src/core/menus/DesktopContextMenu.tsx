import React, { useEffect, useRef, useState } from "react";
import { useStore } from "~/shared/stores";

interface DesktopContextMenuProps {
  x: number;
  y: number;
  show: boolean;
  closeMenu: () => void;
  openApp: (id: string) => void;
}

interface MenuItemProps {
  label?: string;
  icon?: string;
  action?: () => void;
  divider?: boolean;
  disabled?: boolean;
  opts?: MenuItemProps[];
  check?: boolean;
}

export default function DesktopContextMenu({ x, y, show, closeMenu, openApp }: DesktopContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [activeSubMenu, setActiveSubMenu] = useState<string | null>(null);
  const hoverTimeout = useRef<NodeJS.Timeout | null>(null);

  const autoArrangeIcons = useStore((state) => state.autoArrangeIcons);
  const alignToGrid = useStore((state) => state.alignToGrid);
  const toggleAutoArrange = useStore((state) => state.toggleAutoArrange);
  const toggleAlignToGrid = useStore((state) => state.toggleAlignToGrid);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        closeMenu();
      }
    };

    if (show) {
      document.addEventListener("mousedown", handleClickOutside);
      setActiveSubMenu(null);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [show, closeMenu]);

  if (!show) return null;

  const handleRefresh = () => {
    window.dispatchEvent(new Event("refresh-desktop-icons"));
    closeMenu();
  };

  const alignGridLabel = "Align icons to grid";
  const autoArrangeLabel = "Auto arrange icons";

  const menuItems: MenuItemProps[] = [
    {
      label: "View",
      icon: "i-mdi:eye-outline",
      opts: [
        { label: "Large icons", disabled: true },
        { label: "Medium icons", disabled: true },
        { label: "Small icons", disabled: true },
        { divider: true },
        {
          label: autoArrangeLabel,
          check: autoArrangeIcons,
          action: () => { toggleAutoArrange(); closeMenu(); }
        },
        {
          label: alignGridLabel,
          check: alignToGrid,
          action: () => { toggleAlignToGrid(); closeMenu(); }
        },
        { divider: true },
        { label: "Show desktop icons", disabled: true }
      ],
    },
    {
      label: "Sort by",
      icon: "i-mdi:sort-variant",
      opts: [
        { label: "Name", disabled: true },
        { label: "Size", disabled: true },
        { label: "Item type", disabled: true },
        { label: "Date modified", disabled: true },
      ],
    },
    { label: "Refresh", icon: "i-mdi:refresh", action: handleRefresh },
    { divider: true },
    {
      label: "New",
      icon: "i-mdi:plus-box-outline",
      opts: [
        { label: "Folder", disabled: true },
        { label: "Shortcut", disabled: true },
        { label: "Text Document", disabled: true },
      ],
    },
    { divider: true },
    { label: "Display settings", icon: "i-mdi:monitor", action: () => openApp("settings") },
    { label: "Personalize", icon: "i-mdi:palette-outline", action: () => openApp("settings") },
    { divider: true },
    { label: "Open in Terminal", icon: "i-mdi:console", action: () => openApp("terminal") }
  ];

  const menuWidth = 260;
  const menuHeight = menuItems.length * 28 + 20;

  const displayX = x + menuWidth > window.innerWidth ? window.innerWidth - menuWidth - 5 : x;
  const displayY = y + menuHeight > window.innerHeight ? window.innerHeight - menuHeight - 5 : y;
  const isLeft = displayX < x;

  return (
    <div
      id="desktop-context-menu"
      ref={menuRef}
      className="fixed z-[9999] py-1.5 rounded-lg shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] border border-slate-200/60 dark:border-white/10 bg-white/95 dark:bg-[#1a1c24]/95 backdrop-blur-3xl text-[#1a1a1a] dark:text-[#f3f3f3] text-[13px]"
      style={{ left: displayX, top: displayY, width: menuWidth }}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      {menuItems.map((item, index) => {
        if (item.divider) {
          return <div key={`divider-${index}`} className="h-px bg-slate-200 dark:bg-white/10 my-1 mx-3" />;
        }

        const hasSubMenu = item.opts && item.opts.length > 0;

        return (
          <div
            key={item.label}
            className="relative"
            onMouseEnter={() => {
              if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
              hoverTimeout.current = setTimeout(() => {
                if (hasSubMenu) {
                  setActiveSubMenu(item.label!);
                } else {
                  setActiveSubMenu(null);
                }
              }, 300);
            }}
            onMouseLeave={() => {
              if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
            }}
          >
            <div
              className={`px-3 mx-1.5 py-1.5 flex items-center rounded-md transition-colors ${
                item.disabled
                  ? "text-gray-400 dark:text-gray-500 cursor-default"
                  : "cursor-default hover:bg-slate-100 dark:hover:bg-white/10"
              }`}
              onClick={(e) => {
                if (!item.disabled && item.action) {
                  item.action();
                  closeMenu();
                } else if (hasSubMenu) {
                  e.stopPropagation();
                }
              }}
            >
              <div className="w-5 flex justify-center mr-3 opacity-80 text-base">
                {item.check && <span className="i-mdi:check" />}
                {item.icon && !item.check && <span className={item.icon} />}
              </div>
              <div className="flex-grow">{item.label}</div>
              {hasSubMenu && (
                <span className="i-mdi:chevron-right opacity-60 ml-2" />
              )}
            </div>

            {hasSubMenu && activeSubMenu === item.label && (
              <div
                className={`absolute top-0 py-1.5 rounded-lg shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] border border-slate-200/60 dark:border-white/10 bg-white/95 dark:bg-[#1a1c24]/95 backdrop-blur-3xl text-[#1a1a1a] dark:text-[#f3f3f3] text-[13px] w-52`}
                style={{
                  left: isLeft ? "-100%" : "100%",
                  marginLeft: isLeft ? "-4px" : "4px"
                }}
              >
                {item.opts!.map((subItem, subIndex) => (
                  <div key={`sub-${subIndex}`}>
                    {subItem.divider ? (
                      <div className="h-px bg-slate-200 dark:bg-white/10 my-1 mx-3" />
                    ) : (
                      <div
                        className={`px-3 mx-1.5 py-1.5 flex items-center rounded-md ${
                          subItem.disabled
                            ? "text-gray-400 dark:text-gray-500 cursor-default"
                            : "cursor-default hover:bg-slate-100 dark:hover:bg-white/10"
                        }`}
                        onClick={() => {
                          if (!subItem.disabled && subItem.action) {
                            subItem.action();
                            closeMenu();
                          }
                        }}
                      >
                        <div className="w-5 flex justify-center mr-3 opacity-80 text-base">
                          {subItem.check && <span className="i-mdi:check" />}
                          {subItem.icon && !subItem.check && <span className={subItem.icon} />}
                        </div>
                        <div className="flex-grow">{subItem.label}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
