#!/usr/bin/env python3
"""Convert raw AI-generated PNG/JPG images in tmp-raw-images/ into optimized WebP assets in web/public/images/."""
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RAW_DIR = ROOT / 'tmp-raw-images'
PUBLIC_IMAGES = ROOT / 'web/public/images'
MAX_TOTAL_WEBP_BYTES = 1_150_000  # Keeps full submission .zip comfortably below 2,000,000 bytes

# (stem, target_subdir, width, height, quality, fit_mode)
# Exact identical dimensions per category:
# - Category A (armas):         1000x750 (4:3, contain on #f6f4f0 so barrels/stocks never crop)
# - Category B (banners):       1600x900 (16:9, cover)
# - Category C (institucional): 1120x630 (16:9, cover)
SPECS = (
    ('hero-01-engenharia-nacional', 'banners', 1600, 900, 78, 'cover'),
    ('hero-02-defesa-residencial', 'banners', 1600, 900, 78, 'cover'),
    ('hero-03-tiro-desportivo-cac', 'banners', 1600, 900, 78, 'cover'),
    ('hero-04-logistica-pce-teca', 'banners', 1600, 900, 78, 'cover'),
    ('tau-g3c-380-toro-01', 'armas', 1000, 750, 80, 'contain'),
    ('tau-g3c-380-toro-02', 'armas', 1000, 750, 80, 'contain'),
    ('tau-rt856-38-3in-01', 'armas', 1000, 750, 80, 'contain'),
    ('imb-md2lx-380-01', 'armas', 1000, 750, 80, 'contain'),
    ('cbc-puma-357-20in-01', 'armas', 1000, 750, 80, 'contain'),
    ('cbc-mil30-12ga-19-01', 'armas', 1000, 750, 80, 'contain'),
    ('cbc-7022-way-22lr-01', 'armas', 1000, 750, 80, 'contain'),
    ('glk-g19-gen5-mos-9mm-01', 'armas', 1000, 750, 80, 'contain'),
    ('glk-g19-gen5-mos-9mm-02', 'armas', 1000, 750, 80, 'contain'),
    ('cz-shadow2-9mm-01', 'armas', 1000, 750, 80, 'contain'),
    ('fluxo-rito-legal', 'institucional', 1120, 630, 78, 'cover'),
    ('cofre-guarda-dsa', 'institucional', 1120, 630, 78, 'cover'),
    ('armaria-inspecao-serial', 'institucional', 1120, 630, 78, 'cover'),
)
INPUT_EXTS = ('.png', '.jpg', '.jpeg', '.webp', '.avif')


def find_raw_source(stem: str) -> Path | None:
    for ext in INPUT_EXTS:
        candidate = RAW_DIR / f'{stem}{ext}'
        if candidate.is_file():
            return candidate
    for entry in sorted(RAW_DIR.iterdir()) if RAW_DIR.is_dir() else ():
        if entry.is_file() and entry.stem.lower() == stem.lower() and entry.suffix.lower() in INPUT_EXTS:
            return entry
    return None


def convert_to_webp(src: Path, dst: Path, width: int, height: int, quality: int, fit_mode: str = 'cover') -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    magick = shutil.which('magick') or shutil.which('convert')
    if not magick:
        raise RuntimeError('ImageMagick (convert/magick) is required to encode WebP.')
    resize_arg = f'{width}x{height}' if fit_mode == 'contain' else f'{width}x{height}^'
    cmd = [
        magick, str(src),
        '-auto-orient',
        '-strip',
        '-resize', resize_arg,
        '-gravity', 'center',
        '-background', '#f6f4f0',
        '-extent', f'{width}x{height}',
        '-quality', str(quality),
        '-define', 'webp:method=6',
        str(dst),
    ]
    subprocess.run(cmd, check=True)


def main() -> int:
    converted = []
    missing = []
    for stem, subdir, width, height, quality, fit_mode in SPECS:
        src = find_raw_source(stem)
        dst = PUBLIC_IMAGES / subdir / f'{stem}.webp'
        if src is None:
            if dst.is_file():
                converted.append({'asset': dst.relative_to(ROOT).as_posix(), 'bytes': dst.stat().st_size, 'status': 'existing'})
            else:
                missing.append(stem)
            continue
        convert_to_webp(src, dst, width, height, quality, fit_mode)
        # Re-encode more aggressively if an individual asset is unexpectedly heavy (> 95 KB)
        if dst.stat().st_size > 95_000:
            convert_to_webp(src, dst, width, height, max(58, quality - 16), fit_mode)
        converted.append({'asset': dst.relative_to(ROOT).as_posix(), 'bytes': dst.stat().st_size, 'status': 'converted'})

    total_bytes = sum(item['bytes'] for item in converted)
    report = {
        'processed': len(converted),
        'expected': len(SPECS),
        'missing': missing,
        'total_webp_bytes': total_bytes,
        'budget_bytes': MAX_TOTAL_WEBP_BYTES,
        'within_budget': total_bytes <= MAX_TOTAL_WEBP_BYTES,
        'assets': converted,
    }
    print(json.dumps(report, indent=2))
    if not report['within_budget']:
        print('ERROR: Total WebP size exceeds budget for <2MB submission archive.', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
