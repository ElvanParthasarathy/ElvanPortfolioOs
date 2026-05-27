import sys
from PIL import Image, ImageDraw

if len(sys.argv) < 4:
    print("Usage: python scale_icon.py <input> <output> <scale>")
    sys.exit(1)

input_path = sys.argv[1]
output_path = sys.argv[2]
scale_factor = float(sys.argv[3])

# Load the original image
img = Image.open(input_path).convert("RGBA")
original_width, original_height = img.size

new_size = int(256 * scale_factor)
scaled_img = img.resize((new_size, new_size), Image.Resampling.LANCZOS)

# Create a new 256x256 image
final_img = Image.new("RGBA", (256, 256))
draw = ImageDraw.Draw(final_img)

# Automatically detect gradient colors from top-left and bottom-right
top_color = img.getpixel((0, 0))
bottom_color = img.getpixel((original_width - 1, original_height - 1))

for y in range(256):
    r = int(top_color[0] + (bottom_color[0] - top_color[0]) * y / 255)
    g = int(top_color[1] + (bottom_color[1] - top_color[1]) * y / 255)
    b = int(top_color[2] + (bottom_color[2] - top_color[2]) * y / 255)
    draw.line([(0, y), (256, y)], fill=(r, g, b, 255))

# Paste the scaled image into the center
offset = (256 - new_size) // 2
final_img.paste(scaled_img, (offset, offset), scaled_img)

# Now apply a circular mask
mask = Image.new("L", (256, 256), 0)
draw_mask = ImageDraw.Draw(mask)
draw_mask.ellipse((0, 0, 256, 256), fill=255)
final_img.putalpha(mask)

final_img.save(output_path)
print(f"Saved to {output_path}")
