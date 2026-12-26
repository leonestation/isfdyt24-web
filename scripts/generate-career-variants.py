#!/usr/bin/env python3
"""Genera variantes responsive (-480/-768/-960.webp) de las fotos de carreras.

Uso: python3 scripts/generate-career-variants.py
Requiere Pillow. Las variantes se sirven vía srcset (ver careerImageSrcset
en src/data/careers.ts); el original 1280 queda como variante mayor y og:image.
Correr de nuevo al agregar o reemplazar una foto en public/assets/carreras/.
"""
from pathlib import Path

from PIL import Image

WIDTHS = (480, 768, 960)
DIR = Path(__file__).resolve().parent.parent / "public/assets/carreras"

for src in sorted(DIR.glob("*.webp")):
    if any(src.stem.endswith(f"-{w}") for w in WIDTHS):
        continue
    im = Image.open(src).convert("RGB")
    for w in WIDTHS:
        if w >= im.width:
            continue
        h = round(im.height * w / im.width)
        out = src.with_name(f"{src.stem}-{w}.webp")
        im.resize((w, h), Image.LANCZOS).save(out, quality=80, method=6)
        print(f"{out.name} {w}x{h} {out.stat().st_size} B")
