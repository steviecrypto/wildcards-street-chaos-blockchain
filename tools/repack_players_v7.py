"""Build fixed-origin V7 player atlases without modifying any earlier assets."""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SPRITES = ROOT / "assets" / "sprites"

PLAYER_FRAME_NAMES = [
    "idle_0", "idle_1", "idle_2", "idle_3", "walk_0", "walk_1",
    "walk_2", "walk_3", "walk_4", "walk_5", "punch1_0", "punch1_1",
    "punch2_0", "punch2_1", "punch3_0", "punch3_1", "kick_0", "kick_1",
    "jump_0", "jumpkick_0", "hurt_0", "hurt_1", "down_0", "getup_0",
]


def write_hash_atlas(image_path: Path, frame_names: list[str], cell_w: int, cell_h: int) -> None:
    frames = {}
    for index, name in enumerate(frame_names):
        x = (index % 6) * cell_w
        y = (index // 6) * cell_h
        frames[name] = {
            "frame": {"x": x, "y": y, "w": cell_w, "h": cell_h},
            "rotated": False,
            "trimmed": False,
            "spriteSourceSize": {"x": 0, "y": 0, "w": cell_w, "h": cell_h},
            "sourceSize": {"w": cell_w, "h": cell_h},
        }
    payload = {
        "frames": frames,
        "meta": {
            "app": "Wildcards Street Chaos V7 fixed-origin repacker",
            "version": "1.0",
            "image": image_path.name,
            "format": "RGBA8888",
            "size": {"w": cell_w * 6, "h": cell_h * ((len(frame_names) + 5) // 6)},
            "scale": "1",
        },
    }
    image_path.with_suffix(".json").write_text(json.dumps(payload, indent=2) + "\n")


def ground_lock_player(name: str) -> None:
    src = Image.open(SPRITES / f"{name}_player_v7.png").convert("RGBA")
    cell_w, cell_h = src.width // 6, src.height // 4
    out = Image.new("RGBA", (cell_w * 6, cell_h * 4), (0, 0, 0, 0))

    for index in range(24):
        col, row = index % 6, index // 6
        frame = src.crop((col * cell_w, row * cell_h, (col + 1) * cell_w, (row + 1) * cell_h))
        bbox = frame.getchannel("A").getbbox()
        if not bbox:
            raise RuntimeError(f"{name} frame {index} is empty")
        subject = frame.crop(bbox)
        x = col * cell_w + (cell_w - subject.width) // 2
        y = row * cell_h + cell_h - subject.height - 3
        out.alpha_composite(subject, (x, y))

    target = SPRITES / f"{name}_player_v7_atlas.png"
    out.save(target)
    write_hash_atlas(target, PLAYER_FRAME_NAMES, cell_w, cell_h)


def ground_lock_mrstevie_super() -> None:
    src = Image.open(SPRITES / "mrstevie_smoke_super_v7_transparent.png").convert("RGBA")
    source_cell_w = src.width // 6
    cell_w, cell_h = 360, 540
    out = Image.new("RGBA", (cell_w * 6, cell_h), (0, 0, 0, 0))

    for index in range(6):
        frame = src.crop((index * source_cell_w, 0, (index + 1) * source_cell_w, src.height))
        bbox = frame.getchannel("A").getbbox()
        if not bbox:
            raise RuntimeError(f"MrStevie super frame {index} is empty")
        subject = frame.crop(bbox)
        x = index * cell_w + (cell_w - subject.width) // 2
        y = cell_h - subject.height - 4
        out.alpha_composite(subject, (x, y))

    target = SPRITES / "mrstevie_smoke_super_v7_atlas.png"
    out.save(target)
    write_hash_atlas(target, [f"super_{i}" for i in range(6)], cell_w, cell_h)


if __name__ == "__main__":
    for fighter in ("wetguy", "gully", "hemi"):
        ground_lock_player(fighter)
    ground_lock_mrstevie_super()
    print("Built fixed-origin V7 atlases for Wet Guy, Gully, Hemi, and MrStevie's smoke super.")
