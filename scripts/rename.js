import fs from 'fs';
import path from 'path';

const replacements = [
  // Filename refs
  { regex: /TopBar/g, replace: 'StatusBar' },
  { regex: /AppleMenu/g, replace: 'StartMenu' },
  { regex: /ControlCenterMenu/g, replace: 'QuickPanel' },
  { regex: /ControlCenter/g, replace: 'QuickPanel' },
  { regex: /DockItem/g, replace: 'TaskbarItem' },
  { regex: /Dock/g, replace: 'Taskbar' },
  { regex: /Launchpad/g, replace: 'AppDrawer' },
  { regex: /Spotlight/g, replace: 'Search' },
  { regex: /launchpad/g, replace: 'appdrawer' }, // for config file
  
  // State and prop names
  { regex: /showAppleMenu/g, replace: 'showStartMenu' },
  { regex: /toggleAppleMenu/g, replace: 'toggleStartMenu' },
  { regex: /showControlCenter/g, replace: 'showQuickPanel' },
  { regex: /toggleControlCenter/g, replace: 'toggleQuickPanel' },
  { regex: /showLaunchpad/g, replace: 'showAppDrawer' },
  { regex: /toggleLaunchpad/g, replace: 'toggleAppDrawer' },
  { regex: /dockSize/g, replace: 'taskbarSize' },
  { regex: /dockMag/g, replace: 'taskbarMag' },
  
  // Specific component references
  { regex: /<AppleMenu/g, replace: '<StartMenu' },
  { regex: /<TopBar/g, replace: '<StatusBar' },
  { regex: /<ControlCenterMenu/g, replace: '<QuickPanel' },
  { regex: /<Dock/g, replace: '<Taskbar' },
  { regex: /<DockItem/g, replace: '<TaskbarItem' },
  { regex: /<Launchpad/g, replace: '<AppDrawer' },
  { regex: /<Spotlight/g, replace: '<Search' },
  
  // CSS specific
  { regex: /\.appleBtn/g, replace: '.startBtn' },
];

function processDirectory(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else if (/\.(tsx|ts|scss|css|d\.ts)$/.test(file)) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let originalContent = content;
      
      for (const { regex, replace } of replacements) {
        content = content.replace(regex, replace);
      }
      
      // Additional specific fix:
      // if file is auto-imports.d.ts, let's just let unplugin regenerate it, 
      // but it doesn't hurt to replace.
      
      if (content !== originalContent) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated: ${fullPath}`);
      }
    }
  }
}

processDirectory(path.join(process.cwd(), 'src'));
console.log('Done renaming contents!');
