from PIL import Image, ImageDraw
import os

input_path = r'C:\Users\jaipr\Downloads\ChatGPT Image May 29, 2026, 03_11_11 AM.png'
output_path = r'd:\Projects\Portfolio\public\img\icons\terminal_circle.png'

try:
    img = Image.open(input_path).convert('RGBA')
    
    # Crop to a square first
    min_dim = min(img.width, img.height)
    
    # Crop inward by a certain percentage (e.g., 10% on all sides of the square)
    crop_margin = int(min_dim * 0.10)
    new_dim = min_dim - (crop_margin * 2)
    
    left = (img.width - new_dim) / 2
    top = (img.height - new_dim) / 2
    right = (img.width + new_dim) / 2
    bottom = (img.height + new_dim) / 2
    
    img_cropped = img.crop((left, top, right, bottom))
    
    # Resize to something reasonable for an icon, e.g., 256
    size = 256
    img_resized = img_cropped.resize((size, size), Image.Resampling.LANCZOS)
    
    # Create circular mask
    mask = Image.new('L', (size, size), 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse((0, 0, size, size), fill=255)
    
    # Apply mask
    output = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    output.paste(img_resized, (0, 0), mask)
    
    # Save as PNG
    output.save(output_path, format='PNG')
    
    print('Successfully created inward-cropped circle terminal icon')
except Exception as e:
    print('Error:', str(e))
