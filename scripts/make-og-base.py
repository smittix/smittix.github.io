#!/usr/bin/env python3
"""Draw the 1200x630 terminal chrome used as the social-card background.

Used at build time by layouts/partials/og-image.html (Hugo images.Text).
Regenerate assets/images/og-base.png if you change the padding: the
partial's x/y offsets assume this layout.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1200, 630
BG = (13, 17, 23)
PANEL = (22, 27, 34)
LINE = (43, 51, 61)
DIM = (163, 172, 180)
BLUE = (121, 192, 255)
GREEN = (126, 231, 135)

MARGIN_X, MARGIN_Y = 48, 40
RADIUS = 18
BAR_H = 58
DOT_R = 8

ROOT = Path(__file__).resolve().parents[1]
FONT_DIR = ROOT / "assets" / "fonts"
OUT = ROOT / "assets" / "images" / "og-base.png"


def main() -> None:
    img = Image.new("RGBA", (W, H), BG + (255,))
    box = [MARGIN_X, MARGIN_Y, W - MARGIN_X, H - MARGIN_Y]

    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle(
        [MARGIN_X + 2, MARGIN_Y + 8, W - MARGIN_X + 2, H - MARGIN_Y + 10],
        radius=RADIUS,
        fill=(0, 0, 0, 160),
    )
    img = Image.alpha_composite(img, shadow.filter(ImageFilter.GaussianBlur(22)))

    bloom = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(bloom).rounded_rectangle(
        [MARGIN_X - 2, MARGIN_Y - 2, W - MARGIN_X + 2, H - MARGIN_Y + 2],
        radius=RADIUS + 2,
        fill=GREEN + (28,),
    )
    img = Image.alpha_composite(img, bloom.filter(ImageFilter.GaussianBlur(10)))

    panel = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(panel).rounded_rectangle(
        box, radius=RADIUS, fill=PANEL + (255,), outline=LINE + (255,), width=2
    )
    img = Image.alpha_composite(img, panel)

    scan = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(scan)
    for y in range(MARGIN_Y, H - MARGIN_Y, 4):
        sd.line([(MARGIN_X, y), (W - MARGIN_X, y)], fill=(0, 0, 0, 18))
    mask = Image.new("L", (W, H), 0)
    ImageDraw.Draw(mask).rounded_rectangle(box, radius=RADIUS, fill=255)
    scan.putalpha(Image.composite(scan.split()[-1], Image.new("L", (W, H), 0), mask))
    img = Image.alpha_composite(img, scan)

    draw = ImageDraw.Draw(img)
    y_div = MARGIN_Y + BAR_H
    draw.line([(MARGIN_X + 2, y_div), (W - MARGIN_X - 2, y_div)], fill=LINE, width=1)

    dot_y = MARGIN_Y + BAR_H // 2
    dot_x0 = MARGIN_X + 30
    for i in range(3):
        cx = dot_x0 + i * 28
        draw.ellipse(
            [cx - DOT_R, dot_y - DOT_R, cx + DOT_R, dot_y + DOT_R], fill=LINE
        )

    font_bar = ImageFont.truetype(str(FONT_DIR / "JetBrainsMono-Regular.ttf"), 22)
    ascent, descent = font_bar.getmetrics()
    text_y = MARGIN_Y + (BAR_H - (ascent + descent)) // 2
    draw.text(
        (dot_x0 + 3 * 28 + 8, text_y),
        "smittix@M7JZS: ~",
        fill=DIM,
        font=font_bar,
    )

    font_foot = ImageFont.truetype(str(FONT_DIR / "JetBrainsMono-Regular.ttf"), 26)
    draw.text(
        (MARGIN_X + 40, H - MARGIN_Y - 52),
        "smittix.net",
        fill=BLUE,
        font=font_foot,
    )

    OUT.parent.mkdir(parents=True, exist_ok=True)
    img.convert("RGB").save(OUT, "PNG", optimize=True)
    print(f"wrote {OUT} ({OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
