"""Build V25 player atlases from the new green-screen sprite sheets.

Each source sheet (assets/sprites/incoming/<key>_v25.png) is a 6x4 grid of
frames on a solid green chroma-key background. For every fighter we:

  1. Key out the green background to transparent (with light despill).
  2. Slice the 24 cells in the standard frame order.
  3. Uniformly scale each fighter so the idle pose reaches a common height,
     then bottom-center every frame in a roomy 320px cell (feet on the floor;
     the engine lifts jump/jumpkick frames via z-height at runtime).
  4. Emit <key>_v25_atlas.png + .json with the exact frame names the game's
     animations reference.

Run: python tools/build_v25_atlases.py
"""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SPRITES = ROOT / "assets" / "sprites"
INCOMING = SPRITES / "incoming"

COLS, ROWS = 6, 4
CELL = 320            # output cell size
PAD_BOTTOM = 6        # px gap under the feet
MAX_CONTENT = CELL - 8  # frames must fit within this after scaling
TARGET_IDLE_H = 300   # desired standing height inside the cell

FRAME_NAMES = [
    "idle_0", "idle_1", "idle_2", "idle_3", "walk_0", "walk_1",
    "walk_2", "walk_3", "walk_4", "walk_5", "punch1_0", "punch1_1",
    "punch2_0", "punch2_1", "punch3_0", "punch3_1", "kick_0", "kick_1",
    "jump_0", "jumpkick_0", "hurt_0", "hurt_1", "down_0", "getup_0",
]

FIGHTERS = ["gully", "hemi", "wetguy", "mrstevie"]


def key_green(cell: Image.Image) -> Image.Image:
    """Return an RGBA copy of `cell` with the green screen removed."""
    arr = np.asarray(cell.convert("RGBA")).astype(np.int16)
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    # Green-screen test: green channel clearly dominates red and blue.
    is_green = (g > 90) & (g - r > 40) & (g - b > 40)
    alpha = arr[..., 3].copy()
    alpha[is_green] = 0
    # Despill: on kept pixels where green still leaks, clamp it toward the
    # average of red/blue so bright-green fringes go neutral.
    keep = ~is_green
    leak = keep & (g > (r + b) // 2 + 12)
    g[leak] = (r[leak] + b[leak]) // 2 + 12
    out = np.dstack([r, g, b, alpha]).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def content_bbox(img: Image.Image):
    return img.getchannel("A").getbbox()


def build(key: str) -> None:
    src = Image.open(INCOMING / f"{key}_v25.png").convert("RGBA")
    cell_w, cell_h = src.width // COLS, src.height // ROWS

    # First pass: key + crop every frame to its content, remember bboxes.
    frames = []
    for index in range(len(FRAME_NAMES)):
        col, row = index % COLS, index // COLS
        raw = src.crop((col * cell_w, row * cell_h, (col + 1) * cell_w, (row + 1) * cell_h))
        keyed = key_green(raw)
        bbox = content_bbox(keyed)
        if not bbox:
            raise RuntimeError(f"{key}:{FRAME_NAMES[index]} is empty after keying")
        frames.append(keyed.crop(bbox))

    # Uniform scale so the idle pose (frame 0) reaches TARGET_IDLE_H, but never
    # so large that any frame overflows the cell.
    idle_h = frames[0].height
    scale = TARGET_IDLE_H / idle_h
    for f in frames:
        if f.width * scale > MAX_CONTENT:
            scale = MAX_CONTENT / f.width
        if f.height * scale > MAX_CONTENT:
            scale = MAX_CONTENT / f.height

    atlas = Image.new("RGBA", (CELL * COLS, CELL * ROWS), (0, 0, 0, 0))
    for index, subject in enumerate(frames):
        w = max(1, round(subject.width * scale))
        h = max(1, round(subject.height * scale))
        scaled = subject.resize((w, h), Image.Resampling.LANCZOS)
        col, row = index % COLS, index // COLS
        x = col * CELL + (CELL - w) // 2
        y = row * CELL + CELL - h - PAD_BOTTOM
        atlas.alpha_composite(scaled, (x, y))

    out_png = SPRITES / f"{key}_v25_atlas.png"
    atlas.save(out_png)

    meta_frames = {}
    for index, name in enumerate(FRAME_NAMES):
        meta_frames[name] = {
            "frame": {"x": (index % COLS) * CELL, "y": (index // COLS) * CELL, "w": CELL, "h": CELL},
            "rotated": False,
            "trimmed": False,
            "spriteSourceSize": {"x": 0, "y": 0, "w": CELL, "h": CELL},
            "sourceSize": {"w": CELL, "h": CELL},
        }
    out_png.with_suffix(".json").write_text(
        json.dumps(
            {
                "frames": meta_frames,
                "meta": {
                    "app": "Wildcards Street Chaos V25 player atlas builder",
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
    print(f"{key}: idle {idle_h}px -> scale {scale:.3f}, wrote {out_png.name}")


if __name__ == "__main__":
    for fighter in FIGHTERS:
        build(fighter)
    print("Built V25 fighter atlases.")
