import urllib.request, re, sys
try:
    req = urllib.request.Request('https://lite.duckduckgo.com/lite/', data=b'q=macOS+TextEdit+document+icon+rtf+transparent+png', headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
    html = urllib.request.urlopen(req).read().decode()
    matches = re.findall(r'src="([^"]+\.png?.*?)"', html)
    if matches:
        for m in matches:
            if 'icon' in m.lower() or 'textedit' in m.lower():
                print(m)
                sys.exit(0)
        print(matches[0])
    else:
        print('No image found')
except Exception as e:
    print('Error:', e)
