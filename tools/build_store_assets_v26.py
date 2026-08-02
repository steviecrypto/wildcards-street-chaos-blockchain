"""Build the Solana dApp Store listing artwork.

The store needs a 512x512 icon and a 1200x600 banner. Both are derived from
the existing title art so the listing matches the game.

Run: python tools/build_store_assets_v26.py
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
TITLE = ROOT / "assets" / "backgrounds" / "title.png"
PORTRAITS = ROOT / "assets" / "portraits"
OUT = ROOT / "store"


def rounded(image: Image.Image, radius: int) -> Image.Image:
    mask = Image.new("L", image.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, *[v - 1 for v in image.size]], radius, fill=255)
    out = image.copy()
    out.putalpha(mask)
    return out


def build_icon() -> None:
    """512x512 icon: the cast, cropped below the logo so no letters are clipped."""
    title = Image.open(TITLE).convert("RGB").resize((1280, 720), Image.Resampling.LANCZOS)
    # The logo runs to about y=390; start below it so the icon carries no
    # half-cut words.
    # Square crop centred on the capped Wildcard, filling the tile edge to edge
    # so nothing floats in dead space.
    icon = title.crop((340, 408, 652, 720)).resize((512, 512), Image.Resampling.LANCZOS)

    draw = ImageDraw.Draw(icon)
    draw.rounded_rectangle([6, 6, 505, 505], 96, outline=(255, 210, 63), width=10)

    OUT.mkdir(parents=True, exist_ok=True)
    icon.save(OUT / "icon-512.png")
    print("icon-512.png", icon.size)


def build_banner() -> None:
    """1200x600 banner: the logo and cast, cropped 2:1."""
    title = Image.open(TITLE).convert("RGB").resize((1280, 720), Image.Resampling.LANCZOS)
    # 2:1 crop keeping the logo and the characters' heads.
    banner = title.crop((0, 40, 1280, 680)).resize((1200, 600), Image.Resampling.LANCZOS)
    draw = ImageDraw.Draw(banner)
    draw.rectangle([0, 0, 1199, 599], outline=(255, 210, 63), width=6)
    banner.save(OUT / "banner-1200x600.png")
    print("banner-1200x600.png", banner.size)


if __name__ == "__main__":
    build_icon()
    build_banner()
    print("Wrote store artwork to", OUT)
