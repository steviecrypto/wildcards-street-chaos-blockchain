"""Keep V8's clean punches/walk frames while restoring V7's preferred kick cells."""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SPRITES = ROOT / "assets" / "sprites"
V7 = SPRITES / "wetguy_player_v7_fixed_atlas.png"
V8 = SPRITES / "wetguy_player_v8_clean_atlas.png"
TARGET = SPRITES / "wetguy_player_v9_walkfix_atlas.png"
CELL = 320


def frame_box(index: int) -> tuple[int, int, int, int]:
    x = (index % 6) * CELL
    y = (index // 6) * CELL
    return x, y, x + CELL, y + CELL


def main() -> None:
    preferred = Image.open(V7).convert("RGBA")
    atlas = Image.open(V8).convert("RGBA")

    # kick_0 and kick_1 are indices 16 and 17 in the shared 24-frame layout.
    # Copy the exact V7 pixels the player approved; every other cell remains V8.
    for index in (16, 17):
        box = frame_box(index)
        atlas.paste(preferred.crop(box), box[:2])
    atlas.save(TARGET)

    metadata = json.loads(V8.with_suffix(".json").read_text())
    metadata["meta"] = {
        **metadata["meta"],
        "app": "Wildcards Street Chaos Wet Guy V9 walk animator",
        "version": "1.0",
        "image": TARGET.name,
        "kickSource": V7.name,
        "otherFrameSource": V8.name,
    }
    TARGET.with_suffix(".json").write_text(json.dumps(metadata, indent=2) + "\n")
    print("Built Wet Guy V9: V8 punches/clean walk plus exact V7 kicks.")


if __name__ == "__main__":
    main()
