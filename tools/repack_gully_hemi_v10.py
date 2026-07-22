"""Build isolated V10 atlases for Gully and Hemi without changing V9 assets."""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage


ROOT = Path(__file__).resolve().parents[1]
SPRITES = ROOT / "assets" / "sprites"
CELL = 320
GROUND_Y = 316
FRAME_NAMES = [
    "idle_0", "idle_1", "idle_2", "idle_3", "walk_0", "walk_1",
    "walk_2", "walk_3", "walk_4", "walk_5", "punch1_0", "punch1_1",
    "punch2_0", "punch2_1", "punch3_0", "punch3_1", "kick_0", "kick_1",
    "jump_0", "jumpkick_0", "hurt_0", "hurt_1", "down_0", "getup_0",
]


def components_in_frame_order(source: Image.Image) -> list[Image.Image]:
    rgba = np.asarray(source.convert("RGBA"))
    labels, _ = ndimage.label(rgba[:, :, 3] > 12, structure=np.ones((3, 3), dtype=np.uint8))
    sizes = np.bincount(labels.ravel())
    sizes[0] = 0
    component_ids = np.argsort(sizes)[::-1][:24]
    if len(component_ids) != 24 or sizes[component_ids[-1]] < 1000:
        raise RuntimeError("Expected 24 substantial character silhouettes")

    records = []
    for component_id in component_ids:
        core = labels == component_id
        matte = ndimage.binary_dilation(core, iterations=1)
        ys, xs = np.where(core)
        records.append({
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

    output = []
    for record in ordered:
        isolated = rgba.copy()
        isolated[~record["matte"], 3] = 0
        output.append(Image.fromarray(isolated, "RGBA").crop(
            (record["x"], record["y"], record["x2"], record["y2"]),
        ))
    return output


def build(fighter: str, preserve_v7_kicks: bool) -> None:
    source = Image.open(SPRITES / f"{fighter}_player_v7.png").convert("RGBA")
    subjects = components_in_frame_order(source)
    atlas = Image.new("RGBA", (CELL * 6, CELL * 4), (0, 0, 0, 0))
    frames = {}

    for index, (name, subject) in enumerate(zip(FRAME_NAMES, subjects, strict=True)):
        col, row = index % 6, index // 6
        if subject.width > CELL - 8 or subject.height > CELL - 8:
            raise RuntimeError(f"{fighter}:{name} exceeds its V10 cell")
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

    if preserve_v7_kicks:
        approved = Image.open(SPRITES / f"{fighter}_player_v7_fixed_atlas.png").convert("RGBA")
        for index in (16, 17):
            x = (index % 6) * CELL
            y = (index // 6) * CELL
            box = (x, y, x + CELL, y + CELL)
            atlas.paste(approved.crop(box), (x, y))

    target = SPRITES / f"{fighter}_player_v10_clean_atlas.png"
    atlas.save(target)
    metadata = {
        "frames": frames,
        "meta": {
            "app": "Wildcards Street Chaos Gully/Hemi V10 isolator",
            "version": "1.0",
            "image": target.name,
            "format": "RGBA8888",
            "size": {"w": CELL * 6, "h": CELL * 4},
            "scale": "1",
            "groundY": GROUND_Y,
            "kickSource": f"{fighter}_player_v7_fixed_atlas.png" if preserve_v7_kicks else target.name,
        },
    }
    target.with_suffix(".json").write_text(json.dumps(metadata, indent=2) + "\n")


if __name__ == "__main__":
    build("gully", preserve_v7_kicks=False)
    build("hemi", preserve_v7_kicks=True)
    print("Built Gully V10 and Hemi V10; Hemi's approved V7 kicks are preserved.")
