"""Repack supplied character art into ground-locked V5 atlases.

This writes only new V5 assets. It removes cross-cell bleed from the generated
Bully grid and gives the original common enemy frames a shared canvas/pivot.
"""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage


ROOT = Path(__file__).resolve().parents[1]
SPRITES = ROOT / "assets" / "sprites"

BULLY_NAMES = [
    "idle_0", "idle_1", "idle_2", "idle_3", "walk_0", "walk_1",
    "walk_2", "walk_3", "walk_4", "walk_5", "charge_0", "charge_1",
    "charge_2", "charge_3", "attack_0", "attack_1", "headbutt_0",
    "headbutt_1", "block_0", "hurt_0", "hurt_1", "down_0", "getup_0",
    "victory_0",
]


def alpha_anchor(mask: np.ndarray, fallback_x: int) -> tuple[int, int]:
    ys, xs = np.where(mask)
    bottom = int(ys.max())
    foot_xs = xs[ys >= bottom - 7]
    anchor_x = int(np.median(foot_xs)) if len(foot_xs) else fallback_x
    return anchor_x, bottom


def paste_grounded(
    canvas: Image.Image,
    source: np.ndarray,
    mask: np.ndarray,
    cell_x: int,
    cell_y: int,
    cell_w: int,
    cell_h: int,
    ground_y: int,
) -> None:
    ys, xs = np.where(mask)
    y1, y2 = int(ys.min()), int(ys.max())
    x1, x2 = int(xs.min()), int(xs.max())
    anchor_x, anchor_y = alpha_anchor(mask, (x1 + x2) // 2)

    isolated = source[y1:y2 + 1, x1:x2 + 1].copy()
    local_mask = mask[y1:y2 + 1, x1:x2 + 1]
    isolated[~local_mask] = 0
    sprite = Image.fromarray(isolated, "RGBA")

    target_x = cell_x + cell_w // 2 - (anchor_x - x1)
    target_y = cell_y + ground_y - (anchor_y - y1)
    canvas.alpha_composite(sprite, (target_x, target_y))


def frame_record(x: int, y: int, w: int, h: int) -> dict:
    return {"frame": {"x": x, "y": y, "w": w, "h": h}}


def repack_bully() -> None:
    source_image = Image.open(SPRITES / "bully_miniboss_v3.png").convert("RGBA")
    source = np.array(source_image)
    alpha = source[:, :, 3]
    labels, _ = ndimage.label(alpha > 30)
    sizes = np.bincount(labels.ravel())
    objects = ndimage.find_objects(labels)

    components = []
    for label_id, bounds in enumerate(objects, 1):
        if bounds is None or sizes[label_id] <= 500:
            continue
        ys, xs = bounds
        components.append({
            "id": label_id,
            "cx": (xs.start + xs.stop - 1) / 2,
            "cy": (ys.start + ys.stop - 1) / 2,
        })
    if len(components) != 24:
        raise RuntimeError(f"Expected 24 Bully poses, found {len(components)}")

    components.sort(key=lambda item: item["cy"])
    ordered = []
    for row in range(4):
        group = components[row * 6:(row + 1) * 6]
        ordered.extend(sorted(group, key=lambda item: item["cx"]))

    cell_w = cell_h = 320
    ground_y = 300
    canvas = Image.new("RGBA", (cell_w * 6, cell_h * 4), (0, 0, 0, 0))
    frames = {}
    for index, (name, component) in enumerate(zip(BULLY_NAMES, ordered, strict=True)):
        row, col = divmod(index, 6)
        core = labels == component["id"]
        mask = ndimage.binary_dilation(core, iterations=2) & (alpha > 0)
        paste_grounded(canvas, source, mask, col * cell_w, row * cell_h, cell_w, cell_h, ground_y)
        frames[name] = frame_record(col * cell_w, row * cell_h, cell_w, cell_h)

    canvas.save(SPRITES / "bully_miniboss_v5.png")
    atlas = {
        "frames": frames,
        "meta": {
            "image": "bully_miniboss_v5.png",
            "size": {"w": canvas.width, "h": canvas.height},
            "groundY": ground_y,
            "scale": "1",
        },
    }
    (SPRITES / "bully_miniboss_v5.json").write_text(json.dumps(atlas, indent=2) + "\n")


def repack_common_enemy() -> None:
    source_image = Image.open(SPRITES / "bully.png").convert("RGBA")
    source = np.array(source_image)
    atlas = json.loads((SPRITES / "bully.json").read_text())
    names = [
        "idle_0", "walk_0", "walk_1", "attack_0",
        "attack_1", "hurt_0", "down_0", "getup_0",
    ]
    cell_w, cell_h, ground_y = 280, 300, 288
    canvas = Image.new("RGBA", (cell_w * 4, cell_h * 2), (0, 0, 0, 0))
    frames = {}

    for index, name in enumerate(names):
        packed = atlas["frames"][name]["frame"]
        x, y, w, h = (packed[key] for key in ("x", "y", "w", "h"))
        crop = source[y:y + h, x:x + w].copy()
        mask = crop[:, :, 3] > 0
        row, col = divmod(index, 4)
        paste_grounded(canvas, crop, mask, col * cell_w, row * cell_h, cell_w, cell_h, ground_y)
        frames[name] = frame_record(col * cell_w, row * cell_h, cell_w, cell_h)

    canvas.save(SPRITES / "common_enemy_v5.png")
    output = {
        "frames": frames,
        "meta": {
            "image": "common_enemy_v5.png",
            "size": {"w": canvas.width, "h": canvas.height},
            "groundY": ground_y,
            "scale": "1",
        },
    }
    (SPRITES / "common_enemy_v5.json").write_text(json.dumps(output, indent=2) + "\n")


if __name__ == "__main__":
    repack_bully()
    repack_common_enemy()
    print("Wrote Bully and common-enemy V5 atlases")
