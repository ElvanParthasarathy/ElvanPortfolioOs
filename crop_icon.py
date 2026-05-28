import base64
from PIL import Image, ImageDraw
import os

input_path = r'D:\KOPPURAI\MADE BY ELVAN\LOGOS\Jai\JV2\JV2(W) (Large).png'
output_path = r'd:\Projects\Portfolio\public\img\icons\portfolio_legacy.svg'
temp_png_path = r'd:\Projects\Portfolio\public\img\icons\temp_circle.png'

try:
    img = Image.open(input_path).convert('RGBA')
    
    # Crop to a square first
    min_dim = min(img.width, img.height)
    left = (img.width - min_dim) / 2
    top = (img.height - min_dim) / 2
    right = (img.width + min_dim) / 2
    bottom = (img.height + min_dim) / 2
    
    img_cropped = img.crop((left, top, right, bottom))
    
    # Resize to small
    size = 128
    img_resized = img_cropped.resize((size, size), Image.Resampling.LANCZOS)
    
    # Create circular mask
    mask = Image.new('L', (size, size), 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse((0, 0, size, size), fill=255)
    
    # Apply mask
    output = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    output.paste(img_resized, (0, 0), mask)
    
    # Save as temp PNG to get base64
    output.save(temp_png_path, format='PNG')
    
    with open(temp_png_path, 'rb') as f:
        img_data = f.read()
        
    b64_data = base64.b64encode(img_data).decode('utf-8')
    
    # Create SVG
    svg_content = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="100%" height="100%">
        <image href="data:image/png;base64,{b64_data}" width="{size}" height="{size}" />
    </svg>'''
    
    with open(output_path, 'w') as f:
        f.write(svg_content)
        
    # Clean up temp file
    if os.path.exists(temp_png_path):
        os.remove(temp_png_path)
        
    print('Successfully created SVG icon')
except Exception as e:
    print('Error:', str(e))
