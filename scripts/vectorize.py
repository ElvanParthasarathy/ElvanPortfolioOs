import vtracer

input_file = r'D:\Projects\Portfolio\public\img\ui\jv2tra.png'
output_file = r'D:\Projects\Portfolio\public\img\ui\jv2tra.svg'

vtracer.convert_image_to_svg_py(
    input_file,
    output_file,
    colormode='color',
    hierarchical='stacked',
    mode='spline',
    filter_speckle=4,
    color_precision=6,
    layer_difference=16,
    corner_threshold=60,
    length_threshold=4.0,
    max_iterations=10,
    splice_threshold=45,
    path_precision=8
)
print("Vectorized SVG created.")
