#!/usr/bin/env python3
"""Build the MrStevie-only V26 Phaser atlas from the supplied 6x4 sheet.

The source artwork is a 1536x1024 green-screen image containing six poses per
row.  Frames are segmented by connected foreground components rather than by
blind 256px crops, because long punches and kicks cross the nominal cell edge.
Every output frame uses an untrimmed 320x320 canvas and the same ground line.
That fixed source size is what prevents texture wrapping, vertical bouncing,
and the character's head appearing below his feet.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage


ATLAS_COLUMNS = 6
ATLAS_ROWS = 4
# The first three visual rows are regular 256px bands.  The final row begins
# higher than the nominal 768px grid line; cutting at 768 amputates the heads
# of its jump/recovery poses and leaks those pixels into the row above.
SOURCE_ROW_BOUNDS = (0, 256, 500, 734, 1024)
FRAME_SIZE = 320
GROUND_Y = 316

# Physical cells in reading order.  idle_3 intentionally aliases idle_1 below.
FRAME_NAMES = (
    "idle_0", "idle_1", "idle_2", "walk_0", "walk_1", "walk_2",
    "walk_3", "walk_4", "walk_5", "walk_6", "punch1_0", "punch1_1",
    "punch2_0", "punch2_1", "punch3_0", "punch3_1", "kick_0", "kick_1",
    "jump_0", "jumpkick_0", "hurt_0", "hurt_1", "down_0", "getup_0",
)


def foreground_alpha(rgb: np.ndarray) -> np.ndarray:
    """Return a clean alpha channel with a narrow anti-aliased green edge."""
    red = rgb[..., 0].astype(np.int16)
    green = rgb[..., 1].astype(np.int16)
    blue = rgb[..., 2].astype(np.int16)
    dominance = green - np.maximum(red, blue)

    # The background clusters around RGB(8,239,8).  Artwork contains no green,
    # so dominance is a reliable chroma signal even around antialiased pixels.
    alpha = np.full(red.shape, 255, dtype=np.uint8)
    # JPEG-style chroma spill darkens the green around black suit edges, so the
    # cutoff also covers low-luminance green-dominant pixels.
    chroma = green > 35
    alpha[chroma & (dominance >= 30)] = 0
    feather = chroma & (dominance > 16) & (dominance < 30)
    alpha[feather] = np.clip(
        (30 - dominance[feather]) * (255.0 / 14.0),
        0,
        255,
    ).astype(np.uint8)
    return alpha


def six_subject_regions(alpha_row: np.ndarray) -> list[tuple[int, int]]:
    """Find six horizontal frame regions from the row's six main subjects."""
    labels, count = ndimage.label(alpha_row > 24, structure=np.ones((3, 3)))
    objects = ndimage.find_objects(labels)
    subjects: list[tuple[float, int, int]] = []
    for label_id in range(1, count + 1):
        slices = objects[label_id - 1]
        if slices is None:
            continue
        pixels = int(np.count_nonzero(labels[slices] == label_id))
        if pixels < 7_000:
            continue
        y_slice, x_slice = slices
        center_x = (x_slice.start + x_slice.stop) / 2
        subjects.append((center_x, x_slice.start, x_slice.stop))

    subjects.sort()
    if len(subjects) != ATLAS_COLUMNS:
        raise RuntimeError(
            f"Expected six main subjects in row, found {len(subjects)}: {subjects}"
        )

    boundaries = [0]
    for left, right in zip(subjects, subjects[1:]):
        boundaries.append(round((left[0] + right[0]) / 2))
    boundaries.append(alpha_row.shape[1])
    return list(zip(boundaries[:-1], boundaries[1:]))


def stable_anchor_x(alpha: np.ndarray, frame_name: str) -> float:
    """Anchor upright poses on the head/torso rather than an extended limb."""
    ys, xs = np.nonzero(alpha > 24)
    if not len(xs):
        return alpha.shape[1] / 2
    if frame_name == "down_0":
        return float((xs.min() + xs.max()) / 2)

    top = ys.min()
    bottom = ys.max() + 1
    head_band = (ys >= top) & (ys < top + max(20, int((bottom - top) * 0.32)))
    if np.count_nonzero(head_band) >= 20:
        return float(np.median(xs[head_band]))
    return float(np.median(xs))


def clean_frame(
    rgb_row: np.ndarray,
    alpha_row: np.ndarray,
    x0: int,
    x1: int,
    frame_name: str,
) -> Image.Image:
    rgb = rgb_row[:, x0:x1].copy()
    alpha = alpha_row[:, x0:x1].copy()

    # Suppress isolated compression specks while preserving the deliberately
    # detached impact stars on the hurt poses.
    if not frame_name.startswith("hurt"):
        labels, count = ndimage.label(alpha > 24, structure=np.ones((3, 3)))
        for label_id in range(1, count + 1):
            if np.count_nonzero(labels == label_id) < 60:
                alpha[labels == label_id] = 0

    # Remove green spill from semitransparent outline pixels.
    spill = (alpha > 0) & (alpha < 255)
    max_rb = np.maximum(rgb[..., 0], rgb[..., 2])
    rgb[..., 1][spill] = np.minimum(
        rgb[..., 1][spill],
        max_rb[spill] + 20,
    )

    ys, xs = np.nonzero(alpha > 24)
    if not len(xs):
        raise RuntimeError(f"No artwork found for {frame_name}")
    crop_x0, crop_x1 = int(xs.min()), int(xs.max()) + 1
    crop_y0, crop_y1 = int(ys.min()), int(ys.max()) + 1

    rgba = np.dstack((rgb, alpha))
    crop = Image.fromarray(
        rgba[crop_y0:crop_y1, crop_x0:crop_x1],
        mode="RGBA",
    )
    scaled_w = round(crop.width * 1.25)
    scaled_h = round(crop.height * 1.25)
    crop = crop.resize((scaled_w, scaled_h), Image.Resampling.NEAREST)

    anchor_source_x = stable_anchor_x(alpha, frame_name) - crop_x0
    anchor_scaled_x = anchor_source_x * 1.25
    paste_x = round(FRAME_SIZE / 2 - anchor_scaled_x)
    paste_y = GROUND_Y - scaled_h

    canvas = Image.new("RGBA", (FRAME_SIZE, FRAME_SIZE), (0, 0, 0, 0))
    canvas.alpha_composite(crop, (paste_x, paste_y))
    return canvas


def atlas_frame(x: int, y: int) -> dict:
    return {
        "frame": {"x": x, "y": y, "w": FRAME_SIZE, "h": FRAME_SIZE},
        "rotated": False,
        "trimmed": False,
        "spriteSourceSize": {
            "x": 0, "y": 0, "w": FRAME_SIZE, "h": FRAME_SIZE,
        },
        "sourceSize": {"w": FRAME_SIZE, "h": FRAME_SIZE},
    }


def build(source_path: Path, png_path: Path, json_path: Path) -> None:
    source = Image.open(source_path).convert("RGB")
    if source.size != (1536, 1024):
        raise ValueError(
            f"Expected the supplied 1536x1024 sheet, got {source.size}"
        )

    source_rgb = np.asarray(source)
    source_alpha = foreground_alpha(source_rgb)
    atlas = Image.new(
        "RGBA",
        (ATLAS_COLUMNS * FRAME_SIZE, ATLAS_ROWS * FRAME_SIZE),
        (0, 0, 0, 0),
    )
    frames: dict[str, dict] = {}

    for row in range(ATLAS_ROWS):
        y0 = SOURCE_ROW_BOUNDS[row]
        y1 = SOURCE_ROW_BOUNDS[row + 1]
        rgb_row = source_rgb[y0:y1]
        alpha_row = source_alpha[y0:y1]
        regions = six_subject_regions(alpha_row)
        for column, (x0, x1) in enumerate(regions):
            index = row * ATLAS_COLUMNS + column
            name = FRAME_NAMES[index]
            frame = clean_frame(rgb_row, alpha_row, x0, x1, name)
            atlas_x = column * FRAME_SIZE
            atlas_y = row * FRAME_SIZE
            atlas.alpha_composite(frame, (atlas_x, atlas_y))
            frames[name] = atlas_frame(atlas_x, atlas_y)

    # Fourth idle timing beat reuses a real stance frame without inventing art.
    frames["idle_3"] = dict(frames["idle_1"])

    png_path.parent.mkdir(parents=True, exist_ok=True)
    json_path.parent.mkdir(parents=True, exist_ok=True)
    # PNG-8 is lossless at the game's pixel-art scale and keeps the deployable
    # atlas compact without browser resampling or JPEG blur.
    indexed = atlas.quantize(
        colors=256,
        method=Image.Quantize.FASTOCTREE,
        dither=Image.Dither.NONE,
    )
    indexed.save(png_path, optimize=True)
    json_path.write_text(
        json.dumps(
            {
                "frames": frames,
                "meta": {
                    "app": "Wildcards Street Chaos V26",
                    "version": "1.0",
                    "image": png_path.name,
                    "format": "RGBA8888",
                    "character": "mrstevie",
                    "scope": "mrstevie-only",
                    "groundY": GROUND_Y,
                    "size": {
                        "w": ATLAS_COLUMNS * FRAME_SIZE,
                        "h": ATLAS_ROWS * FRAME_SIZE,
                    },
                    "scale": "1",
                },
            },
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path)
    parser.add_argument("png", type=Path)
    parser.add_argument("json", type=Path)
    args = parser.parse_args()
    build(args.source, args.png, args.json)


if __name__ == "__main__":
    main()
