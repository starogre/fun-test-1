"""Pack transparent frames into WebP sprite sheets, 8 frames per row.

usage: python3 pack-sheets.py <frames_dir> <out_dir> <seq> [seq ...] [--size 448] [--cols 8] [--q 86]
Expects frames named <seq>-000.png, <seq>-001.png, ... (as render-sprites.cjs writes them).
Writes <out_dir>/ink-<seq>.webp; rename the prefix with --prefix.
"""
import argparse, glob, math, os
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('frames'); ap.add_argument('out'); ap.add_argument('seqs', nargs='+')
ap.add_argument('--size', type=int, default=448); ap.add_argument('--cols', type=int, default=8)
ap.add_argument('--q', type=int, default=86); ap.add_argument('--prefix', default='ink-')
a = ap.parse_args()
os.makedirs(a.out, exist_ok=True)
for seq in a.seqs:
    fs = sorted(glob.glob(os.path.join(a.frames, f'{seq}-*.png')))
    if not fs: print('no frames for', seq); continue
    rows = math.ceil(len(fs) / a.cols)
    sheet = Image.new('RGBA', (a.cols * a.size, rows * a.size), (0, 0, 0, 0))
    for i, f in enumerate(fs):
        sheet.paste(Image.open(f).convert('RGBA').resize((a.size, a.size)), ((i % a.cols) * a.size, (i // a.cols) * a.size))
    path = os.path.join(a.out, f'{a.prefix}{seq}.webp')
    sheet.save(path, 'WEBP', quality=a.q, method=6)
    print(seq, len(fs), 'frames ->', path, sheet.size)
