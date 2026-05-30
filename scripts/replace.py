import os
import re

mapping = {
    'i-mdi:laptop': ('MdLaptop', 'react-icons/md'),
    'i-bx:search': ('MdSearch', 'react-icons/md'),
    'i-mdi:translate': ('MdTranslate', 'react-icons/md'),
    'i-mdi:school': ('MdSchool', 'react-icons/md'),
    'i-mdi:github': ('FaGithub', 'react-icons/fa'),
    'i-mdi:phone': ('MdPhone', 'react-icons/md'),
    'i-mdi:linkedin': ('FaLinkedin', 'react-icons/fa'),
    'i-mdi:file-document-outline': ('MdOutlineDescription', 'react-icons/md'),
    'i-mdi:eye-outline': ('MdOutlineRemoveRedEye', 'react-icons/md'),
    'i-mdi:sort-variant': ('MdSort', 'react-icons/md'),
    'i-mdi:refresh': ('MdRefresh', 'react-icons/md'),
    'i-mdi:plus-box-outline': ('MdOutlineAddBox', 'react-icons/md'),
    'i-mdi:monitor': ('MdMonitor', 'react-icons/md'),
    'i-mdi:palette-outline': ('MdOutlinePalette', 'react-icons/md'),
    'i-mdi:console': ('MdTerminal', 'react-icons/md'),
    'i-mdi:check': ('MdCheck', 'react-icons/md'),
    'i-mdi:chevron-right': ('MdChevronRight', 'react-icons/md'),
    'i-mdi:file-alert': ('MdWarning', 'react-icons/md'),
    'i-mdi:alert-circle-outline': ('MdOutlineErrorOutline', 'react-icons/md'),
    'i-mdi:react': ('FaReact', 'react-icons/fa'),
    'i-mdi:lightning-bolt': ('MdFlashOn', 'react-icons/md'),
    'i-mdi:tailwind': ('MdWindPower', 'react-icons/md'),
    'i-mdi:cube-outline': ('FaCube', 'react-icons/fa'),
    'i-mdi:animation-play': ('MdAnimation', 'react-icons/md'),
    'i-mdi:language-typescript': ('MdCode', 'react-icons/md'),
    'i-mdi:cellphone': ('MdSmartphone', 'react-icons/md'),
    'i-mdi:image-off-outline': ('MdOutlineImageNotSupported', 'react-icons/md'),
    'i-mdi:magnify': ('MdSearch', 'react-icons/md'),
    'i-mdi:microphone': ('MdMic', 'react-icons/md'),
    'i-mdi:wifi-off': ('MdWifiOff', 'react-icons/md'),
    'i-mdi:arrow-left': ('MdArrowBack', 'react-icons/md'),
    'i-mdi:arrow-right': ('MdArrowForward', 'react-icons/md'),
    'i-mdi:home-outline': ('MdOutlineHome', 'react-icons/md'),
    'i-mdi:lock': ('MdLock', 'react-icons/md'),
}

directory = 'd:/Projects/Portfolio/src'

for root, _, files in os.walk(directory):
    for file in files:
        if file.endswith('.tsx') or file.endswith('.ts'):
            filepath = os.path.join(root, file)
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()

            new_content = content
            imports_needed = {}

            # We want to match <span className="... i-mdi:something ..."></span>
            # and optionally self closing <span className="... i-mdi:something ..." />
            
            # This requires careful parsing. 
            # We'll just find all i-xxx:xxx classes
            for unoclass, (react_icon, pkg) in mapping.items():
                if unoclass in new_content:
                    # Let's replace the <span className="unoclass ..."></span> with <Icon className="..." />
                    # It's complex because unoclass could be mixed with other classes.
                    # We'll just leave this file for manual review if it's complex, or do a simple replace.
                    pass

print('Ready')
