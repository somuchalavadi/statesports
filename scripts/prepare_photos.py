"""Prepare the four event photos and generate the social card with Pillow."""

from argparse import ArgumentParser
from pathlib import Path
import re
from shutil import copy2

from PIL import Image, ImageDraw, ImageFont, ImageOps


ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
PHOTOS = ("hero-throw.png", "hero-medal.png", "champion-1.jpg", "champion-2.jpg")


def social_card(hero: Path | None, font_path: str | None) -> None:
    config = (ROOT / "src/config/event.ts").read_text(encoding="utf-8")
    name = re.search(r'^  name: "([^"]+)"', config, re.M).group(1)
    city = re.search(r'^  city: "([^"]+)"', config, re.M).group(1)
    year = re.search(r'^  day: "(\d{4})', config, re.M).group(1)
    image = Image.new("RGB", (1200, 630), "#00035A")
    draw = ImageDraw.Draw(image)
    for y in range(image.height):
        t = y / (image.height - 1)
        draw.line((0, y, image.width, y), fill=(round(42 * t), round(3 + 23 * t), round(90 + 30 * t)))
    if hero:
        with Image.open(hero) as original:
            photo = ImageOps.fit(ImageOps.exif_transpose(original).convert("RGB"), (376, 470))
            mask = Image.new("L", photo.size)
            ImageDraw.Draw(mask).rounded_rectangle((0, 0, 375, 469), 26, fill=255)
            image.paste(photo, (760, 80), mask)
    else:
        for inset in (0, 25, 50, 75):
            draw.ellipse((743 + inset, 135 + inset, 1150 - inset, 510 - inset), outline="#6554AE", width=3)
        draw.line((770, 424, 1127, 180), fill="#F2B705", width=8)
        draw.line((1072, 181, 1127, 180, 1100, 226), fill="#F2B705", width=8)
    font = ImageFont.truetype(font_path, 79) if font_path else ImageFont.load_default(size=79)
    kicker = ImageFont.truetype(font_path, 42) if font_path else ImageFont.load_default(size=42)
    draw.text((64, 105), f"{city} {year}".upper(), font=kicker, fill="#F2B705")
    lines = [""]
    for word in name.upper().split():
        candidate = f"{lines[-1]} {word}".strip()
        if lines[-1] and draw.textlength(candidate, font=font) > 650:
            lines.append(word)
        else:
            lines[-1] = candidate
    draw.multiline_text((60, 173), "\n".join(lines), font=font, fill="white", spacing=9)
    image.save(PUBLIC / "event-social.png", optimize=True)


def main() -> None:
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--photos", type=Path, help="Directory with all four supplied photo originals")
    parser.add_argument("--font", help="Optional path to the Barlow Condensed Bold TTF")
    args = parser.parse_args()
    hero = None
    if args.photos:
        missing = [name for name in PHOTOS if not (args.photos / name).is_file()]
        if missing:
            parser.error("Missing originals: " + ", ".join(missing))
        output = PUBLIC / "images"
        output.mkdir(parents=True, exist_ok=True)
        for name in PHOTOS:
            source = args.photos / name
            stored_source = output / name
            if source.resolve() != stored_source.resolve():
                copy2(source, stored_source)
            with Image.open(stored_source) as original:
                photo = ImageOps.exif_transpose(original).convert("RGB")
                if photo.width != 800:
                    photo = photo.resize((800, round(photo.height * 800 / photo.width)), Image.Resampling.LANCZOS)
                photo.save(output / f"{source.stem}.webp", quality=79, method=6)
                photo.save(output / f"{source.stem}.avif", quality=62)
        hero = output / PHOTOS[0]
    social_card(hero, args.font)


if __name__ == "__main__":
    main()
