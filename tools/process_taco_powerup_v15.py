"""Crop and scale the generated V15 taco into a game-ready pixel sprite."""

from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets" / "powerups" / "taco_powerup_v15_cutout.png"
OUTPUT = ROOT / "assets" / "powerups" / "taco_powerup_v15.png"


def main() -> None:
    with Image.open(SOURCE) as image:
        rgba = image.convert("RGBA")
        alpha = rgba.getchannel("A")
        bounds = alpha.getbbox()
        if bounds is None:
            raise RuntimeError("The taco cutout has no visible pixels")
        taco = rgba.crop(bounds)

    # Preserve the deliberately chunky generated pixels at arcade scale.
    taco.thumbnail((144, 112), Image.Resampling.NEAREST)
    canvas = Image.new("RGBA", (160, 128), (0, 0, 0, 0))
    x = (canvas.width - taco.width) // 2
    y = (canvas.height - taco.height) // 2
    canvas.alpha_composite(taco, (x, y))
    canvas.save(OUTPUT, optimize=True)


if __name__ == "__main__":
    main()
