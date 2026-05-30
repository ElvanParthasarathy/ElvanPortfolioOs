import os
import re

def revert_in_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
    except Exception:
        return False
    
    new_content = re.sub(r'Nirvaagi', 'Admin', content)
    new_content = re.sub(r'nirvaagi', 'admin', new_content)
    new_content = re.sub(r'NIRVAAGI', 'ADMIN', new_content)
    
    if new_content != content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)
        return True
    return False

files_to_revert = [
    r'd:\Projects\Portfolio\src\auto-imports.d.ts',
    r'd:\Projects\Portfolio\src\components\AppWindow.tsx',
    r'd:\Projects\Portfolio\src\components\apps\AboutMe.tsx',
    r'd:\Projects\Portfolio\src\components\apps\FileManager.tsx',
    r'd:\Projects\Portfolio\src\components\apps\MeImage.tsx',
    r'd:\Projects\Portfolio\src\components\apps\Resume.tsx',
    r'd:\Projects\Portfolio\src\components\dock\Taskbar.tsx',
    r'd:\Projects\Portfolio\src\configs\apps.tsx',
    r'd:\Projects\Portfolio\src\components\apps\NeramNirvaagi.tsx' # will be renamed to NeramAdmin.tsx
]

for filepath in files_to_revert:
    if os.path.exists(filepath):
        if revert_in_file(filepath):
            print(f"Reverted: {filepath}")

# Rename NeramNirvaagi.tsx back to NeramAdmin.tsx
old_name = r'd:\Projects\Portfolio\src\components\apps\NeramNirvaagi.tsx'
new_name = r'd:\Projects\Portfolio\src\components\apps\NeramAdmin.tsx'
if os.path.exists(old_name):
    os.rename(old_name, new_name)
    print(f"Renamed {old_name} back to {new_name}")
