"""Build the non-destructive V14 scrolling campaign background strips.

Each output is three 1280x720 panels wide.  The variants keep the original
pixel-art sources intact while giving travel, approach, and boss sections a
clear visual progression.
"""

from pathlib import Path

from PIL import Image, ImageEnhance


ROOT = Path(__file__).resolve().parents[1]
BACKGROUND_DIR = ROOT / "assets" / "backgrounds"
PANEL_SIZE = (1280, 720)


def fit_panel(path: Path, zoom: float = 1.0) -> Image.Image:
    with Image.open(path) as source:
        image = source.convert("RGB")
    target_w = round(PANEL_SIZE[0] * zoom)
    target_h = round(PANEL_SIZE[1] * zoom)
    image = image.resize((target_w, target_h), Image.Resampling.NEAREST)
    left = max(0, (target_w - PANEL_SIZE[0]) // 2)
    top = max(0, (target_h - PANEL_SIZE[1]) // 2)
    return image.crop((left, top, left + PANEL_SIZE[0], top + PANEL_SIZE[1]))


def grade(image: Image.Image, brightness: float, color: float, contrast: float) -> Image.Image:
    result = ImageEnhance.Brightness(image).enhance(brightness)
    result = ImageEnhance.Color(result).enhance(color)
    return ImageEnhance.Contrast(result).enhance(contrast)


def join(output_name: str, panels: list[Image.Image]) -> None:
    strip = Image.new("RGB", (PANEL_SIZE[0] * len(panels), PANEL_SIZE[1]))
    for index, panel in enumerate(panels):
        strip.paste(panel, (index * PANEL_SIZE[0], 0))

    # A narrow transition hides hard image joins while leaving the entire
    # fight lane readable at the camera lock points.
    pixels = strip.load()
    for boundary in range(1, len(panels)):
        center = boundary * PANEL_SIZE[0]
        for x in range(center - 8, center + 8):
            distance = abs(x - center) / 8
            shade = 0.38 + 0.42 * distance
            for y in range(PANEL_SIZE[1]):
                red, green, blue = pixels[x, y]
                pixels[x, y] = (round(red * shade), round(green * shade), round(blue * shade))

    strip.save(BACKGROUND_DIR / output_name, quality=93, subsampling=0)


def main() -> None:
    pier = BACKGROUND_DIR / "pier.png"
    toronto = BACKGROUND_DIR / "toronto_v2.jpg"
    mayor = BACKGROUND_DIR / "mayor_office_v2.jpg"
    nyse = BACKGROUND_DIR / "nyse_v2.jpg"
    vegas = BACKGROUND_DIR / "vegas_strip_v2.jpg"
    caesars = BACKGROUND_DIR / "caesars_palace_v2.jpg"

    join("pier_flow_v14.jpg", [
        grade(fit_panel(pier), 0.76, 0.86, 1.05),
        grade(fit_panel(pier, 1.08), 0.90, 0.98, 1.04),
        grade(fit_panel(pier, 1.14), 1.02, 1.08, 1.08),
    ])
    join("toronto_mayor_flow_v14.jpg", [
        grade(fit_panel(toronto), 0.78, 0.92, 1.08),
        grade(fit_panel(toronto, 1.10), 0.94, 1.06, 1.06),
        grade(fit_panel(mayor), 0.95, 1.04, 1.08),
    ])
    join("nyse_flow_v14.jpg", [
        grade(fit_panel(nyse), 0.73, 0.82, 1.08),
        grade(fit_panel(nyse, 1.08), 0.88, 0.96, 1.08),
        grade(fit_panel(nyse, 1.14), 1.02, 1.08, 1.12),
    ])
    join("vegas_caesars_flow_v14.jpg", [
        grade(fit_panel(vegas), 0.78, 0.92, 1.08),
        grade(fit_panel(vegas, 1.10), 0.96, 1.10, 1.08),
        grade(fit_panel(caesars), 0.98, 1.08, 1.10),
    ])


if __name__ == "__main__":
    main()
