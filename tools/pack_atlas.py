"""Pack a folder of cutouts named <anim>_<i>.png into one PNG + Phaser 3 atlas JSON.

Usage: python tools/pack_atlas.py <cuts_dir> <out_basename> [--height 240]

Frames are normalized to a common height (keeping aspect), bottom-aligned,
grid-packed, and written as <out_basename>.png + <out_basename>.json.
Frame names in the JSON = original filename stems.
"""
import sys
import json
import math
from pathlib import Path
from PIL import Image


def main():
    cuts = Path(sys.argv[1])
    out = sys.argv[2]
    target_h = int(sys.argv[sys.argv.index('--height') + 1]) if '--height' in sys.argv else 240
    files = sorted(cuts.glob('*.png'))
    if not files:
        sys.exit(f'no PNGs in {cuts}')
    imgs = []
    for f in files:
        im = Image.open(f).convert('RGBA')
        if target_h > 0:  # --height 0 = frames are already final size
            scale = target_h / im.height
            im = im.resize((max(1, round(im.width * scale)), target_h), Image.LANCZOS)
        imgs.append((f.stem, im))
    cell_w = max(im.width for _, im in imgs) + 4
    cell_h = max(im.height for _, im in imgs) + 4
    cols = math.ceil(math.sqrt(len(imgs)))
    rows = math.ceil(len(imgs) / cols)
    sheet = Image.new('RGBA', (cols * cell_w, rows * cell_h), (0, 0, 0, 0))
    frames = {}
    for i, (name, im) in enumerate(imgs):
        cx, cy = (i % cols) * cell_w, (i // cols) * cell_h
        px = cx + (cell_w - im.width) // 2
        py = cy + (cell_h - im.height)  # bottom-align so feet share a baseline
        sheet.paste(im, (px, py))
        frames[name] = {'frame': {'x': px, 'y': py, 'w': im.width, 'h': im.height}}
    sheet.save(out + '.png')
    with open(out + '.json', 'w') as fh:
        json.dump({'frames': frames, 'meta': {'image': Path(out).name + '.png'}}, fh, indent=1)
    print(f'{out}.png: {sheet.size}, {len(frames)} frames')


if __name__ == '__main__':
    main()
