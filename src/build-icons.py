#!/usr/bin/env python3
"""Gera todos os ícones do site a partir de src/icon.svg.

Uso (na raiz do repositório):
    python3 src/build-icons.py

Requisitos: rsvg-convert (pacote librsvg2-bin) ou o módulo Python cairosvg, e Pillow.
    sudo apt install librsvg2-bin && pip install pillow
Saída em docs/: favicon.svg, favicon.ico, favicon-96x96.png, apple-touch-icon.png,
web-app-manifest-192x192.png e web-app-manifest-512x512.png.
"""
import io, re, shutil, subprocess
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'src' / 'icon.svg'
OUT = ROOT / 'docs'


def svg_to_png(svg: bytes, size: int) -> Image.Image:
    if shutil.which('rsvg-convert'):
        png = subprocess.run(['rsvg-convert', '-w', str(size), '-h', str(size)],
                             input=svg, capture_output=True, check=True).stdout
    else:
        import cairosvg  # pip install cairosvg
        png = cairosvg.svg2png(bytestring=svg, output_width=size, output_height=size)
    return Image.open(io.BytesIO(png)).convert('RGBA')


def main():
    rounded = SRC.read_bytes()
    # Versão "sangrada" (sem cantos arredondados): o sistema aplica a máscara (Android, iOS).
    full = re.sub(rb'rx="112"', b'rx="0"', rounded, count=1)

    shutil.copyfile(SRC, OUT / 'favicon.svg')
    svg_to_png(rounded, 96).save(OUT / 'favicon-96x96.png', optimize=True)
    svg_to_png(full, 180).convert('RGB').save(OUT / 'apple-touch-icon.png', optimize=True)
    for s in (192, 512):
        svg_to_png(full, s).convert('RGB').save(OUT / f'web-app-manifest-{s}x{s}.png', optimize=True)
    ico = svg_to_png(rounded, 256)
    ico.save(OUT / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])
    print('ícones gerados em', OUT)


if __name__ == '__main__':
    main()
