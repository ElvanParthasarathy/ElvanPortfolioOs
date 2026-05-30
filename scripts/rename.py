import os
import re

def replace_in_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
    except UnicodeDecodeError:
        return False
    
    # regex to replace Admin with Nirvaagi, admin with nirvaagi
    # We don't use strict word boundaries because it might be part of a camelCase word like NeramAdmin -> NeramNirvaagi
    new_content = re.sub(r'Admin', 'Nirvaagi', content)
    new_content = re.sub(r'admin', 'nirvaagi', new_content)
    new_content = re.sub(r'ADMIN', 'NIRVAAGI', new_content)
    
    if new_content != content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)
        return True
    return False

def rename_files_and_dirs(root_dir):
    # Rename from bottom up so directory renames don't mess up traversal
    for root, dirs, files in os.walk(root_dir, topdown=False):
        for name in files + dirs:
            if 'admin' in name.lower():
                old_path = os.path.join(root, name)
                new_name = name.replace('Admin', 'Nirvaagi').replace('admin', 'nirvaagi')
                new_path = os.path.join(root, new_name)
                os.rename(old_path, new_path)
                print(f"Renamed: {old_path} -> {new_path}")

root_src = r'd:\Projects\Portfolio\src'

# First replace in files
for root, dirs, files in os.walk(root_src):
    for name in files:
        if name.endswith(('.js', '.jsx', '.ts', '.tsx', '.css', '.scss', '.html', '.json')):
            filepath = os.path.join(root, name)
            if replace_in_file(filepath):
                print(f"Modified: {filepath}")

# Then rename files/dirs
rename_files_and_dirs(root_src)
