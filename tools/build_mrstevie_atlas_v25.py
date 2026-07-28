"""Build MrStevie's fighter atlas from his new green-screen sheet.

MrStevie is the only Wildcard without a full combat atlas, so his punches,
kicks, and knockdowns were missing. This slices his new 6x4 sheet
(assets/sprites/incoming/mrstevie_v25.png) the same way the other fighters
were packed:

  1. Key out the green background to transparent (with light despill).
  2. Slice the 24 cells in the standard frame order.
  3. Uniformly scale so the idle pose reaches a common height, then
     bottom-center every frame in a roomy 320px cell (feet on the floor; the
     engine lifts jump/jumpkick frames via z-height at runtime).
  4. Emit mrstevie_v25_atlas.png + .json with the frame names the game's
     animations reference.

Only MrStevie is touched. Run: python tools/build_mrstevie_atlas_v25.py
"""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
SPRITES = ROOT / "assets" / "sprites"
INCOMING = SPRITES / "incoming"

KEY = "mrstevie"
COLS, ROWS = 6, 4
CELL = 320
PAD_BOTTOM = 4          # match gully/wetguy (origin 316/320)
MAX_CONTENT = CELL - 8
TARGET_IDLE_H = 203     # gully/wetguy idle body height, measured from their atlases
FEET_BAND = 0.15        # bottom fraction of a frame used as the horizontal anchor

FRAME_NAMES = [
    "idle_0", "idle_1", "idle_2", "idle_3", "walk_0", "walk_1",
    "walk_2", "walk_3", "walk_4", "walk_5", "punch1_0", "punch1_1",
    "punch2_0", "punch2_1", "punch3_0", "punch3_1", "kick_0", "kick_1",
    "jump_0", "jumpkick_0", "hurt_0", "hurt_1", "down_0", "getup_0",
]


def key_green(cell: Image.Image) -> Image.Image:
    arr = np.asarray(cell.convert("RGBA")).astype(np.int16)
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    is_green = (g > 90) & (g - r > 40) & (g - b > 40)
    alpha = arr[..., 3].copy()
    alpha[is_green] = 0
    keep = ~is_green
    leak = keep & (g > (r + b) // 2 + 12)
    g[leak] = (r[leak] + b[leak]) // 2 + 12
    return Image.fromarray(np.dstack([r, g, b, alpha]).astype(np.uint8), "RGBA")


def drop_low_strays(img: Image.Image) -> Image.Image:
    """Remove detached blobs sitting at/below the body's midline.

    The source frames occasionally leave a floating speck near the feet that,
    once bottom-aligned, reads as a stray head at the character's feet. Keep the
    main silhouette and any effect above its midline (e.g. hit-sparks); drop the
    low detached bits.
    """
    a = np.asarray(img.getchannel("A"))
    labels, count = ndimage.label(a > 30)
    if count <= 1:
        return img
    sizes = ndimage.sum(np.ones_like(labels), labels, range(1, count + 1))
    main = int(np.argmax(sizes)) + 1
    main_rows = np.where(labels == main)[0]
    main_mid = (main_rows.min() + main_rows.max()) / 2

    out = np.array(img)
    for label in range(1, count + 1):
        if label == main:
            continue
        rows = np.where(labels == label)[0]
        if rows.min() > main_mid:  # component lies entirely below the midline
            out[labels == label, 3] = 0
    return Image.fromarray(out, "RGBA")


def build() -> None:
    src = Image.open(INCOMING / f"{KEY}_v25.png").convert("RGBA")
    cell_w, cell_h = src.width // COLS, src.height // ROWS

    # Crop each frame to content and remember where its feet sit, so we can
    # anchor by the feet (stable) instead of the bounding-box center (which
    # slides sideways whenever a limb extends).
    frames = []
    for index in range(len(FRAME_NAMES)):
        col, row = index % COLS, index // COLS
        raw = src.crop((col * cell_w, row * cell_h, (col + 1) * cell_w, (row + 1) * cell_h))
        keyed = drop_low_strays(key_green(raw))
        bbox = keyed.getchannel("A").getbbox()
        if not bbox:
            raise RuntimeError(f"{KEY}:{FRAME_NAMES[index]} is empty after keying")
        subject = keyed.crop(bbox)
        alpha = np.asarray(subject.getchannel("A"))
        ys, xs = np.where(alpha > 30)
        cutoff = ys.max() - FEET_BAND * (ys.max() - ys.min())
        feet_x = float(xs[ys >= cutoff].mean())  # horizontal anchor within the crop
        frames.append((subject, feet_x))

    # Uniform scale so the idle body matches the reference fighters, clamped so
    # no frame overflows the cell.
    scale = TARGET_IDLE_H / frames[0][0].height
    for subject, _ in frames:
        scale = min(scale, MAX_CONTENT / subject.width, MAX_CONTENT / subject.height)

    atlas = Image.new("RGBA", (CELL * COLS, CELL * ROWS), (0, 0, 0, 0))
    for index, (subject, feet_x) in enumerate(frames):
        w = max(1, round(subject.width * scale))
        h = max(1, round(subject.height * scale))
        scaled = subject.resize((w, h), Image.Resampling.LANCZOS)
        col, row = index % COLS, index // COLS
        # Place the feet anchor at the cell's horizontal center, feet on the floor.
        cell_center = col * CELL + CELL // 2
        x = round(cell_center - feet_x * scale)
        x = max(col * CELL, min(x, col * CELL + CELL - w))  # keep inside the cell
        y = row * CELL + CELL - h - PAD_BOTTOM
        atlas.alpha_composite(scaled, (x, y))

    out_png = SPRITES / f"{KEY}_v25_atlas.png"
    atlas.save(out_png)

    meta_frames = {
        name: {
            "frame": {"x": (i % COLS) * CELL, "y": (i // COLS) * CELL, "w": CELL, "h": CELL},
            "rotated": False,
            "trimmed": False,
            "spriteSourceSize": {"x": 0, "y": 0, "w": CELL, "h": CELL},
            "sourceSize": {"w": CELL, "h": CELL},
        }
        for i, name in enumerate(FRAME_NAMES)
    }
    out_png.with_suffix(".json").write_text(
        json.dumps(
            {
                "frames": meta_frames,
                "meta": {
                    "app": "Wildcards Street Chaos MrStevie V25 atlas builder",
                    "version": "1.0",
                    "image": out_png.name,
                    "format": "RGBA8888",
                    "size": {"w": CELL * COLS, "h": CELL * ROWS},
                    "scale": "1",
                },
            },
            indent=2,
        )
        + "\n"
    )
    print(f"{KEY}: idle {frames[0][0].height}px -> scale {scale:.3f}, wrote {out_png.name}")


if __name__ == "__main__":
    build()
