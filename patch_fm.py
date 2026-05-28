import re

with open("d:/Projects/Portfolio/src/components/apps/FileManager.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# We need to replace the React.useEffect part where it seeds default data
effect_regex = r"React\.useEffect\(\(\) => \{.*?\}, \[store\]\);"
effect_replacement = """React.useEffect(() => {
    if (Object.keys(store.fileManager).length === 0) {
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
          store.setFileManager(data);
        } else {
          store.setFileManager({ folders: {}, files: {} });
        }
        setLoading(false);
      }).catch(err => {
        setLoading(false);
      });
    }
  }, [store]);"""
content = re.sub(effect_regex, effect_replacement, content, flags=re.DOTALL)

# Now we need to handle data extraction
# Original: const data = (fileManager as any)[cdir] || [];
# Also replace journeyFiles processing at the top
content = content.replace("let journeyFiles = store.fileManager && store.fileManager[\"Journey\"] ? [...store.fileManager[\"Journey\"]] : [];", "")
content = re.sub(r"// Always inject hardcoded files if they don't exist.*?journeyFiles\.push\({ id: 'hardcoded-certifications', name: \"Certifications\", type: \"folder\", icon: \"folder\" }\);\n  }", "", content, flags=re.DOTALL)

# Original fileManager merge
merge_regex = r"const fileManager = \{.*?};\n"
merge_repl = """const fileManager = {
    ...defaultMockFiles
  };
"""
content = re.sub(merge_regex, merge_repl, content, flags=re.DOTALL)

# State additions
state_regex = r"const \[cdir, setCdir\] = useState\(\"About me\"\);"
state_repl = """const [cdir, setCdir] = useState("About me");
  const [journeyPath, setJourneyPath] = useState([{ id: 'root', name: 'Journey' }]);"""
content = content.replace("const [cdir, setCdir] = useState(\"About me\");", state_repl)

# Data generation
data_regex = r"const data = \(fileManager as any\)\[cdir\] \|\| \[\];"
data_repl = """let data = [];
  let currentTitle = cdir;
  let parentAction = null;

  const getParentDir = (currentDir: string) => {
    for (const [parent, items] of Object.entries(fileManager)) {
      if ((items as any).some((item: any) => item.type === 'folder' && item.name === currentDir)) {
        return parent;
      }
    }
    return null;
  };

  if (cdir === 'Journey') {
    const folders = store.fileManager.folders || {};
    const files = store.fileManager.files || {};
    const currentFolderId = journeyPath[journeyPath.length - 1].id;
    currentTitle = journeyPath[journeyPath.length - 1].name;
    
    const currentFolders = Object.values(folders).filter((f: any) => f.parentId === currentFolderId).map((f: any) => ({ ...f, type: 'folder', icon: 'folder' }));
    const currentFiles = Object.values(files).filter((f: any) => f.parentId === currentFolderId).map((f: any) => ({ ...f, icon: f.type === 'pdf' ? 'pdf' : 'text' }));
    
    data = [...currentFolders, ...currentFiles];

    if (journeyPath.length > 1) {
       parentAction = () => setJourneyPath(journeyPath.slice(0, -1));
    }
  } else {
    data = (fileManager as any)[cdir] || [];
    parentAction = () => {
      const parent = getParentDir(cdir);
      if (parent) setCdir(parent);
    };
  }"""
content = content.replace("const data = (fileManager as any)[cdir] || [];", data_repl)

# Remove the old getParentDir definition
old_parent_regex = r"const getParentDir = \(currentDir: string\) => \{.*?\};\n\n  const parentDir = getParentDir\(cdir\);"
content = re.sub(old_parent_regex, "", content, flags=re.DOTALL)

# Replace rendering of Back button
back_btn_regex = r"className={`px-2 py-1 transition-colors \$\{parentDir \? 'hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer' : 'opacity-40 cursor-default'\}`}\s*onClick=\{.*?\}\s*>"
back_btn_repl = """className={`px-2 py-1 transition-colors ${parentAction ? 'hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer' : 'opacity-40 cursor-default'}`} 
                onClick={() => parentAction && parentAction()}
              >"""
content = re.sub(back_btn_regex, back_btn_repl, content)

# Replace Title
content = content.replace("{cdir}", "{currentTitle}", 1) # First occurrence of {cdir} in the jsx

# Replace Double click
click_regex = r"if \(item\.type === 'folder'\) \{\s*setCdir\(item\.name\);\s*\}"
click_repl = """if (item.type === 'folder') {
                    if (cdir === 'Journey') {
                      setJourneyPath([...journeyPath, { id: item.id, name: item.name }]);
                    } else {
                      setCdir(item.name);
                    }
                  }"""
content = re.sub(click_regex, click_repl, content)

with open("d:/Projects/Portfolio/src/components/apps/FileManager.tsx", "w", encoding="utf-8") as f:
    f.write(content)
