# -*- coding: utf-8 -*-
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "assets" / "incoming"
if not SRC.is_dir():
    print("No assets/incoming folder. Shipped plates are left as they are.")
    raise SystemExit(0)
MASTERS = ROOT / "assets" / "masters" / "plates"
PUB = ROOT / "public" / "plates"
MATS = ROOT / "public" / "mats"
MASTERS.mkdir(parents=True, exist_ok=True)
PUB.mkdir(parents=True, exist_ok=True)
MATS.mkdir(parents=True, exist_ok=True)


def save_master(im: Image.Image, name: str) -> Path:
    p = MASTERS / name
    rgb = im.convert("RGB")
    rgb.save(p, "JPEG", quality=92, optimize=True)
    return p


def pub_jpg(im: Image.Image, dest: Path, size: tuple[int, int] | None = None) -> None:
    rgb = im.convert("RGB")
    if size:
        rgb = ImageOps.fit(rgb, size, method=Image.Resampling.LANCZOS)
    dest.parent.mkdir(parents=True, exist_ok=True)
    rgb.save(dest, "JPEG", quality=86, optimize=True)


def crop(im: Image.Image, box):
    w, h = im.size
    l, t, r, b = box
    return im.crop((int(l * w), int(t * h), int(r * w), int(b * h)))


jobs = {
    "liber-slate-tall.jpg": (SRC / "7.jpg", (0.12, 0.04, 0.88, 0.90)),
    "liber-slate-broken.jpg": (SRC / "8.jpg", (0.18, 0.04, 0.82, 0.86)),
    "liber-wax.jpg": (SRC / "4.jpg", (0.12, 0.10, 0.88, 0.90)),
    "voynich-herbal-open.jpg": (SRC / "6.jpg", (0.08, 0.10, 0.78, 0.88)),
    "voynich-study-bulb.jpg": (SRC / "10.jpg", (0.04, 0.02, 0.96, 0.98)),
    "voynich-study-lily.jpg": (SRC / "5.jpg", (0.04, 0.02, 0.96, 0.86)),
    "catalog-star.jpg": (SRC / "3.jpg", (0.04, 0.04, 0.96, 0.96)),
    "catalog-iron.jpg": (SRC / "9.jpg", (0.0, 0.0, 1.0, 1.0)),
}

for name, (src, box) in jobs.items():
    im = Image.open(src)
    cut = crop(im, box)
    save_master(cut, name)
    pub_jpg(cut, PUB / name)

floor = Image.open(SRC / "13.jpg").convert("RGB")
# Clone out the candle blob so the floor can tile.
px, py = int(floor.width * 0.50), int(floor.height * 0.48)
patch = floor.crop((px - 90, py + 70, px + 90, py + 180))
floor.paste(patch, (px - 90, py - 55))
save_master(floor, "flagstone.jpg")
pub_jpg(floor, MATS / "flagstone.jpg", (1024, 1024))

oak = Image.open(SRC / "12.jpg")
save_master(oak, "oak.jpg")
pub_jpg(oak, MATS / "oak.jpg", (1024, 1024))

print("plates", len(list(PUB.glob("*.jpg"))), "ok")
