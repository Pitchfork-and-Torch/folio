# -*- coding: utf-8 -*-
"""Build Folio share cards.

Default (and --restamp) paints the version line onto the lectern card.
The scene is the saved base in assets/masters/og-card-base.png.
The line reads "Folio <version> Return to lectern". Version comes from
the VERSION file unless --version is set.

--compose crops assets/masters/hall-wide.jpg into an older, simpler card
and also rewrites the poster, hive still, and app icons. Do not use it
when the lectern card should stay.
"""
import argparse
import io
import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
MASTERS = ROOT / "assets" / "masters"
CARD_SIZE = (1200, 630)
BASE = MASTERS / "og-card-base.png"
STAMP_FONT = PUBLIC / "fonts" / "fontshare" / "satoshi" / "otf" / "Satoshi-Bold.otf"
STAMP_SIZE = 19
STAMP_FILL = (232, 224, 213)
# Top-left of the painted ink on the 1200x630 card.
STAMP_INK = (17, 603)
# Footer band the line may occupy. Rows just outside are the bar sample.
# y1 is exclusive. Ink for a normal version ends near x=255; the box leaves room.
STAMP_BOX = (8, 598, 340, 624)
# Pixels this far from the bar are the old line (fill and soft edge), not the bar.
STAMP_INK_DISTANCE = 18


def read_version(explicit=None):
    if explicit:
        version = explicit.strip()
    else:
        found = []
        for path in (ROOT / "VERSION", PUBLIC / "VERSION"):
            if path.exists():
                found.append(path.read_text(encoding="utf-8").strip())
        if not found:
            raise SystemExit("missing VERSION")
        if len(set(found)) != 1:
            raise SystemExit("VERSION files disagree")
        version = found[0]
    if not re.fullmatch(r"\d+\.\d+\.\d+", version):
        raise SystemExit("version must look like 1.5.1")
    return version


def bar_color(above, below, t):
    return tuple(int(round(above[i] * (1.0 - t) + below[i] * t)) for i in range(3))


def clear_stamp(im):
    """Lift the footer line off the bar. Leave the rest of the card alone."""
    x0, y0, x1, y1 = STAMP_BOX
    px = im.load()
    above_y = y0 - 1
    below_y = y1
    span = float(below_y - above_y)
    for y in range(y0, y1):
        t = (y - above_y) / span
        for x in range(x0, x1):
            above = px[x, above_y]
            below = px[x, below_y]
            bar = bar_color(above, below, t)
            cur = px[x, y]
            dist = abs(cur[0] - bar[0]) + abs(cur[1] - bar[1]) + abs(cur[2] - bar[2])
            if dist > STAMP_INK_DISTANCE:
                px[x, y] = bar
    return im


def load_base():
    if BASE.exists():
        im = Image.open(BASE).convert("RGB")
        if im.size != CARD_SIZE:
            raise SystemExit("card base is not 1200x630")
        return im
    src = PUBLIC / "og.png"
    if not src.exists():
        raise SystemExit("missing card base and public/og.png")
    im = Image.open(src).convert("RGB")
    if im.size != CARD_SIZE:
        raise SystemExit("public/og.png is not 1200x630")
    clear_stamp(im)
    MASTERS.mkdir(parents=True, exist_ok=True)
    im.save(BASE, "PNG", optimize=True)
    return im


def paint_stamp(im, version):
    if not STAMP_FONT.exists():
        raise SystemExit("missing Satoshi Bold font")
    font = ImageFont.truetype(str(STAMP_FONT), STAMP_SIZE)
    text = "Folio %s Return to lectern" % version
    probe = Image.new("L", (900, 160), 0)
    ImageDraw.Draw(probe).text((0, 0), text, font=font, fill=255)
    bb = probe.getbbox()
    if not bb:
        raise SystemExit("stamp text produced no pixels")
    origin = (STAMP_INK[0] - bb[0], STAMP_INK[1] - bb[1])
    ink_left = origin[0] + bb[0]
    ink_top = origin[1] + bb[1]
    ink_right = origin[0] + bb[2]
    ink_bottom = origin[1] + bb[3]
    x0, y0, x1, y1 = STAMP_BOX
    if ink_left < x0 or ink_top < y0 or ink_right >= x1 or ink_bottom >= y1:
        raise SystemExit("stamp does not fit in the footer band")
    ImageDraw.Draw(im).text(origin, text, font=font, fill=STAMP_FILL)
    return im


def write_bytes(path, data):
    path.write_bytes(data)


def save_cards(im):
    if im.size != CARD_SIZE or im.mode != "RGB":
        raise SystemExit("card must be 1200x630 RGB")
    png = io.BytesIO()
    im.save(png, "PNG", optimize=True)
    png_bytes = png.getvalue()
    write_bytes(PUBLIC / "og.png", png_bytes)
    write_bytes(PUBLIC / "share-card.png", png_bytes)
    jpg = io.BytesIO()
    im.save(jpg, "JPEG", quality=90, optimize=True)
    jpg_bytes = jpg.getvalue()
    write_bytes(PUBLIC / "og.jpg", jpg_bytes)
    write_bytes(PUBLIC / "share-card.jpg", jpg_bytes)


def restamp(version=None):
    version = read_version(version)
    card = paint_stamp(load_base().copy(), version)
    save_cards(card)
    print("restamp", version, "1200x630")


def font(path_list, size):
    for p in path_list:
        fp = Path(p)
        if fp.exists():
            try:
                return ImageFont.truetype(str(fp), size)
            except OSError:
                pass
    return ImageFont.load_default()


def cover(src, size):
    im = Image.open(src).convert("RGB")
    return ImageOps.fit(im, size, method=Image.Resampling.LANCZOS, centering=(0.5, 0.45))


def compose_hall():
    """Older card: a crop of the wide hall photo, not the lectern scene."""
    MASTERS.mkdir(parents=True, exist_ok=True)
    PUBLIC.mkdir(parents=True, exist_ok=True)
    hall = MASTERS / "hall-wide.jpg"
    if not hall.exists():
        raise SystemExit("missing assets/masters/hall-wide.jpg")
    font_dir = PUBLIC / "fonts" / "fontshare"
    clash = [
        font_dir / "clash-display/otf/ClashDisplay-Bold.otf",
        font_dir / "clash-display/otf/ClashDisplay-Semibold.otf",
    ]
    satoshi = [
        font_dir / "satoshi/otf/Satoshi-Medium.otf",
        font_dir / "satoshi/otf/Satoshi-Regular.otf",
    ]
    og = cover(hall, CARD_SIZE)
    shade = Image.new("RGB", og.size, (7, 8, 12))
    mask = Image.new("L", og.size, 0)
    md = ImageDraw.Draw(mask)
    md.rectangle((0, 0, 620, 630), fill=210)
    mask = mask.filter(ImageFilter.GaussianBlur(48))
    og = Image.composite(Image.blend(og, shade, 0.55), og, mask)
    draw = ImageDraw.Draw(og)
    draw.text((72, 188), "FOLIO", font=font(clash, 92), fill=(232, 220, 200))
    draw.text((74, 300), "Ongoing research desks", font=font(satoshi, 28), fill=(201, 162, 39))
    draw.text((74, 352), "Liber / Voynich / School / Gauntlet", font=font(satoshi, 20), fill=(183, 162, 122))
    og.save(PUBLIC / "og.jpg", "JPEG", quality=90, optimize=True)
    og.save(PUBLIC / "share-card.jpg", "JPEG", quality=90, optimize=True)
    og.save(PUBLIC / "og.png", "PNG")
    poster = cover(hall, (1920, 1080))
    poster.save(PUBLIC / "poster.jpg", "JPEG", quality=88, optimize=True)
    cover(hall, (1280, 720)).save(MASTERS / "hive-1280x720.jpg", "JPEG", quality=88, optimize=True)
    for size, name in ((192, "icon-192.png"), (512, "icon-512.png")):
        im = Image.new("RGB", (size, size), (7, 8, 12))
        d = ImageDraw.Draw(im)
        pad = int(size * 0.22)
        d.rectangle((pad, int(size * 0.14), size - pad, int(size * 0.86)), fill=(232, 220, 200))
        ink = (26, 20, 14)
        y = int(size * 0.32)
        for _ in range(4):
            d.rectangle((int(size * 0.32), y, int(size * 0.68), y + max(2, size // 64)), fill=ink)
            y += int(size * 0.1)
        im.save(PUBLIC / name, "PNG")
    print("compose hall crop", PUBLIC / "og.jpg", (PUBLIC / "og.jpg").stat().st_size)


def main(argv=None):
    parser = argparse.ArgumentParser(description="Build Folio share cards.")
    parser.add_argument(
        "--compose",
        action="store_true",
        help="Crop the wide hall photo into a simpler card. Replaces the lectern scene.",
    )
    parser.add_argument(
        "--restamp",
        action="store_true",
        help="Repaint the version line on the lectern card. This is the default.",
    )
    parser.add_argument("--version", help="Version text. Defaults to the VERSION file.")
    args = parser.parse_args(argv)
    if args.compose and args.restamp:
        parser.error("pick one of --compose or --restamp")
    if args.compose:
        compose_hall()
        return
    restamp(args.version)


if __name__ == "__main__":
    main()
