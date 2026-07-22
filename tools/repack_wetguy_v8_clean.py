"""Isolate Wet Guy's 24 real components and lock them to one gameplay origin."""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage


ROOT = Path(__file__).resolve().parents[1]
SPRITES = ROOT / "assets" / "sprites"
SOURCE = SPRITES / "wetguy_player_v7.png"
TARGET = SPRITES / "wetguy_player_v8_clean_atlas.png"
CELL = 320
GROUND_Y = 316
FRAME_NAMES = [
    "idle_0", "idle_1", "idle_2", "idle_3", "walk_0", "walk_1",
    "walk_2", "walk_3", "walk_4", "walk_5", "punch1_0", "punch1_1",
    "punch2_0", "punch2_1", "punch3_0", "punch3_1", "kick_0", "kick_1",
    "jump_0", "jumpkick_0", "hurt_0", "hurt_1", "down_0", "getup_0",
]


def isolated_components(source: Image.Image) -> list[Image.Image]:
    rgba = np.asarray(source.convert("RGBA"))
    labels, _ = ndimage.label(rgba[:, :, 3] > 12, structure=np.ones((3, 3), dtype=np.uint8))
    sizes = np.bincount(labels.ravel())
    sizes[0] = 0
    component_ids = np.argsort(sizes)[::-1][:24]
    if len(component_ids) != 24 or sizes[component_ids[-1]] < 1000:
        raise RuntimeError("Expected exactly 24 substantial Wet Guy components")

    records = []
    for component_id in component_ids:
        core = labels == component_id
        matte = ndimage.binary_dilation(core, iterations=1)
        ys, xs = np.where(core)
        records.append({
            "id": component_id,
            "x": int(xs.min()),
            "y": int(ys.min()),
            "x2": int(xs.max()) + 1,
            "y2": int(ys.max()) + 1,
            "cy": float(ys.mean()),
            "matte": matte,
        })

    records.sort(key=lambda record: record["cy"])
    ordered = []
    for row in range(4):
        ordered.extend(sorted(records[row * 6:(row + 1) * 6], key=lambda record: record["x"]))

    components = []
    for record in ordered:
        rgba_copy = rgba.copy()
        rgba_copy[~record["matte"], 3] = 0
        crop = Image.fromarray(rgba_copy, "RGBA").crop(
            (record["x"], record["y"], record["x2"], record["y2"]),
        )
        components.append(crop)
    return components


def main() -> None:
    source = Image.open(SOURCE).convert("RGBA")
    components = isolated_components(source)
    atlas = Image.new("RGBA", (CELL * 6, CELL * 4), (0, 0, 0, 0))
    frames = {}

    for index, (name, subject) in enumerate(zip(FRAME_NAMES, components, strict=True)):
        col, row = index % 6, index // 6
        if subject.width > CELL - 8 or subject.height > CELL - 8:
            raise RuntimeError(f"{name} does not fit a {CELL}px cell")
        x = col * CELL + (CELL - subject.width) // 2
        y = row * CELL + GROUND_Y - subject.height
        atlas.alpha_composite(subject, (x, y))
        frames[name] = {
            "frame": {"x": col * CELL, "y": row * CELL, "w": CELL, "h": CELL},
            "rotated": False,
            "trimmed": False,
            "spriteSourceSize": {"x": 0, "y": 0, "w": CELL, "h": CELL},
            "sourceSize": {"w": CELL, "h": CELL},
        }

    atlas.save(TARGET)
    metadata = {
        "frames": frames,
        "meta": {
            "app": "Wildcards Street Chaos Wet Guy V8 component isolator",
            "version": "1.0",
            "image": TARGET.name,
            "format": "RGBA8888",
            "size": {"w": CELL * 6, "h": CELL * 4},
            "scale": "1",
            "groundY": GROUND_Y,
        },
    }
    TARGET.with_suffix(".json").write_text(json.dumps(metadata, indent=2) + "\n")
    print("Built Wet Guy V8 with 24 isolated components and one locked ground origin.")


if __name__ == "__main__":
    main()
