"""Tile PNG frames into one contact sheet for review.

usage: python3 contact-sheet.py <frames_dir_or_glob> <out.png> [cols=4] [thumb_width=480]
Frames are sorted by the number in their file name (f-12.5.png sorts before f-100.png).
"""
import glob, os, re, sys
from PIL import Image, ImageDraw

src, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4
tw = int(sys.argv[4]) if len(sys.argv) > 4 else 480
files = glob.glob(os.path.join(src, '*.png')) if os.path.isdir(src) else glob.glob(src)
num = lambda f: float((re.findall(r'[\d.]+(?=\.png$)', os.path.basename(f)) or ['0'])[0].strip('.') or 0)
files.sort(key=num)
if not files: sys.exit('no frames found')
first = Image.open(files[0]); th = round(tw * first.height / first.width)
rows = -(-len(files) // cols)
sheet = Image.new('RGB', (cols * tw, rows * (th + 22)), (20, 20, 20))
d = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    x, y = (i % cols) * tw, (i // cols) * (th + 22)
    im = Image.open(f).convert('RGB').resize((tw, th))
    sheet.paste(im, (x, y))
    d.text((x + 6, y + th + 4), os.path.basename(f), fill=(200, 200, 200))
sheet.save(out)
print(f'{len(files)} frames -> {out} {sheet.size}')
