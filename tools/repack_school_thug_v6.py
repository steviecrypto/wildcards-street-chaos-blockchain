"""Isolate and ground-lock the 24 generated regular-foe poses."""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage


ROOT = Path(__file__).resolve().parents[1]
SPRITES = ROOT / "assets" / "sprites"
SOURCE_PATH = SPRITES / "school_thug_regular_v6_source.png"
OUTPUT_PATH = SPRITES / "school_thug_regular_v6.png"
JSON_PATH = SPRITES / "school_thug_regular_v6.json"

FRAME_NAMES = [
    "idle_0", "idle_1", "idle_2", "idle_3", "walk_0", "walk_1",
    "walk_2", "walk_3", "walk_4", "walk_5", "attack_0", "attack_1",
    "attack_2", "attack_3", "attack_4", "hurt_0", "hurt_1", "down_0",
    "down_1", "getup_0", "getup_1", "getup_2", "block_0", "block_1",
]

CELL = 320
GROUND_Y = 300


def component_mask(labels: np.ndarray, ids: list[int], alpha: np.ndarray) -> np.ndarray:
    core = np.isin(labels, ids)
    return ndimage.binary_dilation(core, iterations=2) & (alpha > 0)


def paste_grounded(canvas: Image.Image, source: np.ndarray, mask: np.ndarray, col: int, row: int) -> None:
    ys, xs = np.where(mask)
    y1, y2 = int(ys.min()), int(ys.max())
    x1, x2 = int(xs.min()), int(xs.max())
    bottom_xs = xs[ys >= y2 - 7]
    anchor_x = int(np.median(bottom_xs)) if len(bottom_xs) else (x1 + x2) // 2

    isolated = source[y1:y2 + 1, x1:x2 + 1].copy()
    isolated[~mask[y1:y2 + 1, x1:x2 + 1]] = 0
    sprite = Image.fromarray(isolated, "RGBA")
    target_x = col * CELL + CELL // 2 - (anchor_x - x1)
    target_y = row * CELL + GROUND_Y - (y2 - y1)
    canvas.alpha_composite(sprite, (target_x, target_y))


def main() -> None:
    source_image = Image.open(SOURCE_PATH).convert("RGBA")
    source = np.array(source_image)
    alpha = source[:, :, 3]
    labels, _ = ndimage.label(alpha > 30)
    sizes = np.bincount(labels.ravel())
    objects = ndimage.find_objects(labels)

    rows: list[list[dict]] = [[], [], [], []]
    for label_id, bounds in enumerate(objects, 1):
        if bounds is None or sizes[label_id] <= 500:
            continue
        ys, xs = bounds
        cx = (xs.start + xs.stop - 1) / 2
        cy = (ys.start + ys.stop - 1) / 2
        row = min(3, max(0, int(cy // 256)))
        rows[row].append({"ids": [label_id], "cx": cx})

    for row in rows:
        row.sort(key=lambda item: item["cx"])

    # The final knocked-down pose in row three has two disconnected body
    # islands. Treat them as one pose rather than two animation frames.
    if len(rows[2]) == 7:
        rows[2][-2] = {
            "ids": rows[2][-2]["ids"] + rows[2][-1]["ids"],
            "cx": (rows[2][-2]["cx"] + rows[2][-1]["cx"]) / 2,
        }
        rows[2].pop()

    counts = [len(row) for row in rows]
    if counts != [6, 6, 6, 6]:
        raise RuntimeError(f"Expected a 6x4 pose layout after grouping, found {counts}")

    canvas = Image.new("RGBA", (CELL * 6, CELL * 4), (0, 0, 0, 0))
    frames = {}
    index = 0
    for row_index, row in enumerate(rows):
        for col_index, component in enumerate(row):
            name = FRAME_NAMES[index]
            mask = component_mask(labels, component["ids"], alpha)
            paste_grounded(canvas, source, mask, col_index, row_index)
            frames[name] = {
                "frame": {"x": col_index * CELL, "y": row_index * CELL, "w": CELL, "h": CELL},
            }
            index += 1

    canvas.save(OUTPUT_PATH)
    atlas = {
        "frames": frames,
        "meta": {
            "image": OUTPUT_PATH.name,
            "size": {"w": canvas.width, "h": canvas.height},
            "groundY": GROUND_Y,
            "scale": "1",
        },
    }
    JSON_PATH.write_text(json.dumps(atlas, indent=2) + "\n")
    print(f"Wrote {OUTPUT_PATH.name} and {JSON_PATH.name}")


if __name__ == "__main__":
    main()
