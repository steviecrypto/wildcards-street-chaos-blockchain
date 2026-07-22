"""Pack Gully's eight Nice Stems poses with their authored vertical offsets."""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage


ROOT = Path(__file__).resolve().parents[1]
SPRITES = ROOT / "assets" / "sprites"
SOURCE = SPRITES / "gully_nice_stems_v11_transparent.png"
TARGET = SPRITES / "gully_nice_stems_v11_atlas.png"
CELL_W = 400
CELL_H = 440
SOURCE_GROUND = 522
TARGET_GROUND = 436


def main() -> None:
    source = Image.open(SOURCE).convert("RGBA")
    rgba = np.asarray(source)
    labels, _ = ndimage.label(rgba[:, :, 3] > 12, structure=np.ones((3, 3), dtype=np.uint8))
    sizes = np.bincount(labels.ravel())
    sizes[0] = 0
    component_ids = [component for component in np.argsort(sizes)[::-1][:8] if sizes[component] > 5000]
    if len(component_ids) != 8:
        raise RuntimeError("Nice Stems must contain exactly eight substantial poses")

    records = []
    for component_id in component_ids:
        core = labels == component_id
        matte = ndimage.binary_dilation(core, iterations=1)
        ys, xs = np.where(core)
        records.append({
            "x": int(xs.min()), "y": int(ys.min()),
            "x2": int(xs.max()) + 1, "y2": int(ys.max()) + 1,
            "matte": matte,
        })
    records.sort(key=lambda record: record["x"])

    atlas = Image.new("RGBA", (CELL_W * 8, CELL_H), (0, 0, 0, 0))
    frames = {}
    for index, record in enumerate(records):
        isolated = rgba.copy()
        isolated[~record["matte"], 3] = 0
        subject = Image.fromarray(isolated, "RGBA").crop(
            (record["x"], record["y"], record["x2"], record["y2"]),
        )
        x = index * CELL_W + (CELL_W - subject.width) // 2
        y = TARGET_GROUND - (SOURCE_GROUND - record["y"])
        atlas.alpha_composite(subject, (x, y))
        name = f"super_{index}"
        frames[name] = {
            "frame": {"x": index * CELL_W, "y": 0, "w": CELL_W, "h": CELL_H},
            "rotated": False,
            "trimmed": False,
            "spriteSourceSize": {"x": 0, "y": 0, "w": CELL_W, "h": CELL_H},
            "sourceSize": {"w": CELL_W, "h": CELL_H},
        }

    atlas.save(TARGET)
    metadata = {
        "frames": frames,
        "meta": {
            "app": "Wildcards Street Chaos Nice Stems V11 repacker",
            "version": "1.0",
            "image": TARGET.name,
            "format": "RGBA8888",
            "size": {"w": CELL_W * 8, "h": CELL_H},
            "scale": "1",
            "groundY": TARGET_GROUND,
        },
    }
    TARGET.with_suffix(".json").write_text(json.dumps(metadata, indent=2) + "\n")
    print("Built eight-frame Gully Nice Stems V11 atlas.")


if __name__ == "__main__":
    main()
