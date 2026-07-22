"""Create a more generously padded, sharper V18 taco pickup sprite."""

from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets" / "powerups" / "taco_powerup_v15_cutout.png"
OUTPUT = ROOT / "assets" / "powerups" / "taco_powerup_v18.png"


def main() -> None:
    with Image.open(SOURCE) as image:
        rgba = image.convert("RGBA")
        bounds = rgba.getchannel("A").getbbox()
        if bounds is None:
            raise RuntimeError("The taco source has no visible pixels")
        taco = rgba.crop(bounds)

    # Smaller artwork on a larger transparent canvas prevents either the
    # texture or its glow from reading as cropped when rendered in game.
    taco.thumbnail((112, 86), Image.Resampling.NEAREST)
    canvas = Image.new("RGBA", (192, 160), (0, 0, 0, 0))
    canvas.alpha_composite(
        taco,
        ((canvas.width - taco.width) // 2, (canvas.height - taco.height) // 2),
    )
    canvas.save(OUTPUT, optimize=True)


if __name__ == "__main__":
    main()
