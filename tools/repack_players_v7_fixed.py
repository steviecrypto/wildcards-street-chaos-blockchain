"""Create the roomy, final V7 player atlases so aerial frames never clip."""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SPRITES = ROOT / "assets" / "sprites"
CELL = 320
FRAME_NAMES = [
    "idle_0", "idle_1", "idle_2", "idle_3", "walk_0", "walk_1",
    "walk_2", "walk_3", "walk_4", "walk_5", "punch1_0", "punch1_1",
    "punch2_0", "punch2_1", "punch3_0", "punch3_1", "kick_0", "kick_1",
    "jump_0", "jumpkick_0", "hurt_0", "hurt_1", "down_0", "getup_0",
]


def build(name: str) -> None:
    src = Image.open(SPRITES / f"{name}_player_v7.png").convert("RGBA")
    source_w, source_h = src.width // 6, src.height // 4
    out = Image.new("RGBA", (CELL * 6, CELL * 4), (0, 0, 0, 0))

    for index, frame_name in enumerate(FRAME_NAMES):
        col, row = index % 6, index // 6
        frame = src.crop((col * source_w, row * source_h, (col + 1) * source_w, (row + 1) * source_h))
        bbox = frame.getchannel("A").getbbox()
        if not bbox:
            raise RuntimeError(f"{name}:{frame_name} is empty")
        subject = frame.crop(bbox)
        if subject.width > CELL - 8 or subject.height > CELL - 8:
            ratio = min((CELL - 8) / subject.width, (CELL - 8) / subject.height)
            subject = subject.resize(
                (round(subject.width * ratio), round(subject.height * ratio)),
                Image.Resampling.LANCZOS,
            )
        x = col * CELL + (CELL - subject.width) // 2
        y = row * CELL + CELL - subject.height - 4
        out.alpha_composite(subject, (x, y))

    target = SPRITES / f"{name}_player_v7_fixed_atlas.png"
    out.save(target)
    frames = {}
    for index, frame_name in enumerate(FRAME_NAMES):
        frames[frame_name] = {
            "frame": {
                "x": (index % 6) * CELL,
                "y": (index // 6) * CELL,
                "w": CELL,
                "h": CELL,
            },
            "rotated": False,
            "trimmed": False,
            "spriteSourceSize": {"x": 0, "y": 0, "w": CELL, "h": CELL},
            "sourceSize": {"w": CELL, "h": CELL},
        }
    metadata = {
        "frames": frames,
        "meta": {
            "app": "Wildcards Street Chaos roomy V7 player repacker",
            "version": "1.0",
            "image": target.name,
            "format": "RGBA8888",
            "size": {"w": CELL * 6, "h": CELL * 4},
            "scale": "1",
        },
    }
    target.with_suffix(".json").write_text(json.dumps(metadata, indent=2) + "\n")


if __name__ == "__main__":
    for fighter in ("wetguy", "gully", "hemi"):
        build(fighter)
    print("Built roomy V7 fixed-origin atlases with unclipped aerial frames.")
