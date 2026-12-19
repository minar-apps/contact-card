#!/usr/bin/env python3
"""Pre-publish privacy, EXIF GPS, personal email, and broken relative link audit."""
import os, re, sys, base64, io
from PIL import Image

errors = []

for root, _, files in os.walk('assets'):
    for fn in sorted(files):
        if fn.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')):
            p = os.path.join(root, fn)
            im = Image.open(p)
            exif = im.getexif()
            if exif and exif.get_ifd(0x8825):
                errors.append(f'EXIF GPS metadata found in {p}')

for path in ['index.html', 'answers/index.html', 'everyone/index.html', '404.html', 'assets/config.js']:
    if not os.path.exists(path):
        continue
    text = open(path, encoding='utf-8').read()
    if re.search(r'[a-zA-Z0-9._%+-]+@gmail\.com', text, re.I):
        errors.append(f'Personal @gmail.com address found in {path}')
    for idx, m in enumerate(re.finditer(r'data:image/[^;]+;base64,([A-Za-z0-9+/=]+)', text)):
        raw = base64.b64decode(m.group(1))
        im = Image.open(io.BytesIO(raw))
        exif = im.getexif()
        if exif and exif.get_ifd(0x8825):
            errors.append(f'Inline base64 image #{idx+1} in {path} contains EXIF GPS metadata')
    html_only = re.sub(r'<script[^>]*>.*?</script>', '', text, flags=re.S)
    base_dir = os.path.dirname(path) or '.'
    for ref in re.findall(r'(?:src|href)="(?!https?://|mailto:|tel:|data:|#|/|\?)([^"]+)"', html_only):
        clean = ref.split('#')[0].split('?')[0]
        if not clean:
            continue
        target = os.path.normpath(os.path.join(base_dir, clean))
        if not os.path.exists(target):
            errors.append(f'Broken relative link in {path}: {ref} -> {target}')

if errors:
    print('AUDIT FAILED:')
    for e in errors:
        print(' -', e)
    sys.exit(1)
print('All privacy, EXIF, and asset checks passed.')
