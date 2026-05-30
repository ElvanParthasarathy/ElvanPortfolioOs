const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

const mappings = [
  // Directories
  { from: 'components/apps/admin', to: 'features/admin' },
  { from: 'components/apps/portfolio', to: 'features/portfolio' },
  { from: 'components/apps/projects', to: 'features/projects' },
  { from: 'components/apps/system', to: 'features/system-apps' },
  
  { from: 'components/dock', to: 'core/dock' },
  { from: 'components/menus', to: 'core/menus' },
  
  { from: 'components/AppDrawer.tsx', to: 'core/desktop/AppDrawer.tsx' },
  { from: 'components/AppWindow.tsx', to: 'core/window/AppWindow.tsx' },
  { from: 'components/DesktopIcons.tsx', to: 'core/desktop/DesktopIcons.tsx' },
  { from: 'components/Search.tsx', to: 'core/search/Search.tsx' },
  
  { from: 'hooks', to: 'shared/hooks' },
  { from: 'utils', to: 'shared/utils' },
  { from: 'configs', to: 'shared/configs' },
  { from: 'types', to: 'shared/types' },
  { from: 'context', to: 'shared/context' },
  { from: 'stores', to: 'shared/stores' },
  { from: 'data', to: 'shared/data' },
  { from: 'services', to: 'shared/services' },
  
  { from: 'styles', to: 'app/styles' },
  
  { from: 'firebase.js', to: 'shared/firebase.js' },
  { from: 'pages', to: 'core/pages' },
  
  { from: 'index.tsx', to: 'app/index.tsx' },
];

// Helper to recursively find all files
function walk(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(filePath));
    } else {
      if (/\.(tsx?|jsx?|scss|css)$/.test(filePath)) {
        results.push(filePath);
      }
    }
  });
  return results;
}

const allFiles = walk(srcDir);

// Build string replacement mapping for `~/` imports
const importReplacements = mappings.map(m => {
  return {
    from: `~/${m.from.replace(/\\/g, '/')}`,
    to: `~/${m.to.replace(/\\/g, '/')}`
  };
});
// Sort by longest 'from' path first to avoid partial replacements
importReplacements.sort((a, b) => b.from.length - a.from.length);

// Also need to handle relative imports if any? Very few, but we can't reliably regex them all. 
// Mostly absolute `~/` is used.

// 1. Process all file contents in memory
const fileContents = new Map();
allFiles.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let modified = false;
  
  // Apply all import replacements
  importReplacements.forEach(rep => {
    // We want to replace exactly `~/from/...` or `~/from`
    // Example: `~/components/apps/admin` -> `~/features/admin`
    const regex = new RegExp(`['"]${rep.from.replace(/\./g, '\\.')}(/?.*)['"]`, 'g');
    if (regex.test(content)) {
      content = content.replace(regex, (match, p1) => {
        // match starts and ends with quote
        const quote = match[0];
        // Special case: if we are mapping a file like `~/components/Search.tsx`, p1 might be empty or `.tsx`.
        // Usually imports drop the extension.
        if (rep.from.endsWith('.tsx')) {
           const fromBase = rep.from.replace(/\.tsx$/, '');
           const toBase = rep.to.replace(/\.tsx$/, '');
           const rx = new RegExp(`['"]~/${fromBase}['"]`, 'g');
           content = content.replace(rx, `${quote}~/${toBase}${quote}`);
        }
        return `${quote}${rep.to}${p1}${quote}`;
      });
      modified = true;
    }
  });

  // Specifically for individual files like Search.tsx
  mappings.filter(m => m.from.endsWith('.tsx')).forEach(rep => {
      const fromBase = rep.from.replace(/\.tsx$/, '');
      const toBase = rep.to.replace(/\.tsx$/, '');
      const rx = new RegExp(`['"]~/${fromBase}['"]`, 'g');
      if (rx.test(content)) {
          content = content.replace(rx, `\"~/${toBase}\"`);
          modified = true;
      }
  });
  
  if (modified) {
    fileContents.set(file, content);
  }
});

// 2. Write modified contents back to original files (before moving)
for (const [file, content] of fileContents) {
  fs.writeFileSync(file, content);
}

console.log(`Updated imports in ${fileContents.size} files.`);

// 3. Move files/directories
// Ensure target directories exist
const targetDirs = ['app', 'core', 'features', 'shared', 'core/desktop', 'core/window', 'core/search'];
targetDirs.forEach(d => {
  const p = path.join(srcDir, d);
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
});

mappings.forEach(m => {
  const fromPath = path.join(srcDir, m.from);
  const toPath = path.join(srcDir, m.to);
  
  if (fs.existsSync(fromPath)) {
    // ensure parent dir of toPath exists
    const toDir = path.dirname(toPath);
    if (!fs.existsSync(toDir)) fs.mkdirSync(toDir, { recursive: true });
    
    fs.cpSync(fromPath, toPath, { recursive: true });
    fs.rmSync(fromPath, { recursive: true, force: true });
    console.log(`Moved ${m.from} -> ${m.to}`);
  } else {
    console.warn(`Warning: ${m.from} does not exist`);
  }
});

// Clean up empty directories
function removeEmptyDirs(dir) {
  if (!fs.existsSync(dir)) return;
  const list = fs.readdirSync(dir);
  if (list.length === 0) {
    fs.rmdirSync(dir);
    return;
  }
  list.forEach(file => {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      removeEmptyDirs(filePath);
    }
  });
  // Check again after removing children
  if (fs.readdirSync(dir).length === 0) {
    fs.rmdirSync(dir);
  }
}

removeEmptyDirs(path.join(srcDir, 'components'));

console.log("Restructure complete.");
