import React from "react";

interface StartMenuProps {
  toggleStartMenu: () => void;
  btnRef: React.RefObject<HTMLDivElement>;
}

export default function StartMenu({
  toggleStartMenu,
  btnRef
}: StartMenuProps) {
  const ref = useRef<HTMLDivElement>(null);

  useClickOutside(ref, toggleStartMenu, [btnRef]);

  return (
    <div className="menu-box left-2 w-56" ref={ref}>
      <MenuItemGroup>
        <MenuItem>About This Mac</MenuItem>
      </MenuItemGroup>
      <MenuItemGroup>
        <MenuItem>System Preferences...</MenuItem>
        <MenuItem>App Store...</MenuItem>
      </MenuItemGroup>
      <MenuItemGroup>
        <MenuItem>Recent Items</MenuItem>
      </MenuItemGroup>
      <MenuItemGroup border={false}>
        <MenuItem>Force Quit...</MenuItem>
      </MenuItemGroup>
    </div>
  );
}
