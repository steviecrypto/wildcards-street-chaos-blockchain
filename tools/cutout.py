"""Crop a region from a frame and (optionally) remove its background.

Usage: python tools/cutout.py <frame.png> <x> <y> <w> <h> <out.png> [--no-rembg] [--keep-largest] [--erase X,Y,W,H ...]

--keep-largest: after background removal, keep only the largest connected
alpha region (drops floating specks left by rembg).
--erase X,Y,W,H: zero the alpha in a rectangle (coords relative to the crop);
repeatable, applied before --keep-largest.
"""
import sys
import numpy as np
from PIL import Image


def keep_largest_component(img, alpha_threshold=40):
    a = np.array(img)
    solid = a[..., 3] > alpha_threshold
    labels = np.zeros(solid.shape, dtype=np.int32)
    sizes = {}
    next_label = 0
    h, w = solid.shape
    for sy in range(h):
        for sx in range(w):
            if solid[sy, sx] and labels[sy, sx] == 0:
                next_label += 1
                stack = [(sy, sx)]
                labels[sy, sx] = next_label
                n = 0
                while stack:
                    cy, cx = stack.pop()
                    n += 1
                    for ny, nx in ((cy-1, cx), (cy+1, cx), (cy, cx-1), (cy, cx+1)):
                        if 0 <= ny < h and 0 <= nx < w and solid[ny, nx] and labels[ny, nx] == 0:
                            labels[ny, nx] = next_label
                            stack.append((ny, nx))
                sizes[next_label] = n
    if not sizes:
        return img
    biggest = max(sizes, key=sizes.get)
    a[..., 3] = np.where(labels == biggest, a[..., 3], 0)
    return Image.fromarray(a)


def main():
    src = sys.argv[1]
    x, y, w, h = map(int, sys.argv[2:6])
    out = sys.argv[6]
    img = Image.open(src).convert('RGBA').crop((x, y, x + w, y + h))
    if '--no-rembg' not in sys.argv:
        from rembg import remove
        img = remove(img)
    for i, arg in enumerate(sys.argv):
        if arg == '--erase':
            ex, ey, ew, eh = map(int, sys.argv[i + 1].split(','))
            a = np.array(img)
            a[ey:ey + eh, ex:ex + ew, 3] = 0
            img = Image.fromarray(a)
    if '--keep-largest' in sys.argv:
        img = keep_largest_component(img)
    img.save(out)
    print(f'{out}: {img.size}')


if __name__ == '__main__':
    main()
