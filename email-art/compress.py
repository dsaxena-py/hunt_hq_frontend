"""Shrinks the rendered email PNGs (run by render.js; needs Pillow)."""
import os
import sys

from PIL import Image

out = sys.argv[1]
for name in sorted(os.listdir(out)):
    path = os.path.join(out, name)
    im = Image.open(path)
    if name.startswith("hero"):
        # Opaque: median cut keeps the soft background gradient.
        im = im.convert("RGB").quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG)
    else:
        im = im.convert("RGBA").quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    im.save(path, optimize=True)
    print(f"{name}: {os.path.getsize(path) // 1024} KB")
