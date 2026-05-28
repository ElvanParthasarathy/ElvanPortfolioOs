from PIL import Image
import base64

img = Image.open('public/img/ui/jv2tra.png')
bbox = img.getbbox()
cropped = img.crop(bbox)
cropped.save('public/img/ui/jv2tra_cropped.png')

encoded = base64.b64encode(open('public/img/ui/jv2tra_cropped.png', 'rb').read()).decode('utf-8')

svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {cropped.width} {cropped.height}" width="100%" height="100%"><image href="data:image/png;base64,{encoded}" width="{cropped.width}" height="{cropped.height}"/></svg>'

with open('public/img/ui/jv2tra.svg', 'w') as f:
    f.write(svg)

print("Cropped and saved SVG!")
