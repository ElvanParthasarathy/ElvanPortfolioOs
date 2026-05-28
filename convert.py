import base64

input_file = r'D:\Projects\Portfolio\public\img\ui\jv2tra.png'
output_file = r'D:\Projects\Portfolio\public\img\ui\jv2tra.svg'

with open(input_file, 'rb') as f:
    encoded = base64.b64encode(f.read()).decode('utf-8')

svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><image href="data:image/png;base64,{encoded}" width="100%" height="100%"/></svg>'

with open(output_file, 'w') as f:
    f.write(svg)

print("Created SVG via base64 wrapper.")
