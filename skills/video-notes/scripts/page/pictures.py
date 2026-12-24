"""pictures.py WORK_FOLDER VIDEO [--cuts] : every picture of the page in three sizes, as WebP, from the lossless frames.
Slides (full/NNN.png) become img/frames, img/big and img/t; the pictures in cuts.py become img, img/big and img/t.
--cuts: only those in cuts.py. With Node and sharp (npm install sharp, or SHARP=path to it) files come out smaller and small coloured letters cleaner; without, Pillow does it"""
import os
import re
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ProcessPoolExecutor

from PIL import Image

if len(sys.argv) < 3:
    sys.exit(__doc__)
W, V = os.path.abspath(sys.argv[1]) + '/', sys.argv[2]
sys.path.insert(0, W)
sys.dont_write_bytecode = True
from content import PAGE_DIR, VID  # noqa: E402
from cuts import CUTS, FULL  # noqa: E402

I = os.path.join(PAGE_DIR, 'img', '')
N = sum(bool(l.strip()) for l in open(W + 'slides.txt', encoding='utf-8'))
TRUE = 'scale=in_color_matrix=bt709:in_range=tv:out_range=pc,format=rgb24'
PAGE, LARGE, TINY = 82, 82, 76      # quality: at 82 WebP is closer to the frame than a JPEG half as large again


def put(im, name, q, M):
    f = f'{M}/{name}@{q}.png'
    os.makedirs(os.path.dirname(f), exist_ok=True)
    im.save(f, compress_level=1)


def three(im, name, small, big, M):
    put(small, name, PAGE, M)
    put(im, big, LARGE, M)
    put(im.resize((round(im.width * 180 / im.height), 180), Image.LANCZOS), 't/' + name.split('/')[-1], TINY, M)


def slide(a):
    f, M = a
    n = f[:-4]
    im = Image.open(f'{W}full/{f}').convert('RGB')
    three(im, 'frames/' + n, im.resize((960, round(im.height * 960 / im.width)), Image.LANCZOS), 'big/' + n, M)


def cut(a):
    name, (src, box, _, k), M = a
    if ':' in src:
        m, s = src.split(':')
        p = f'{W}moments/{re.sub("[:.]", "-", src)}.png'
        if not os.path.exists(p):
            os.makedirs(W + 'moments', exist_ok=True)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(int(m) * 60 + float(s)), '-i', V, '-frames:v', '1', '-vf', TRUE, p], check=True)
    else:
        p = f'{W}full/{src}.png'
    im = Image.open(p).convert('RGB')
    im = im.crop(box) if box else im
    im = im if k == 1 else im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    small = im if im.width <= 1600 or name in FULL else im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
    three(im, name, small, 'big/' + name, M)
    return name, im.size


def poster(M):
    p = next((x for x in (os.path.splitext(os.path.abspath(V))[0] + e for e in ('.webp', '.jpg', '.png')) if os.path.exists(x)), None)
    if p:
        im = Image.open(p).convert('RGB')
        put(im.resize((1280, 720), Image.LANCZOS), 'poster', PAGE, M)
    else:
        print('no poster beside the video: put img/poster.webp (1280 by 720) there yourself')


if __name__ == '__main__':
    M = tempfile.mkdtemp(prefix='masters-', dir=W)
    try:
        with ProcessPoolExecutor(4) as ex:
            if '--cuts' not in sys.argv:
                list(ex.map(slide, [(f'{i:03d}.png', M) for i in range(1, N + 1)]))
                poster(M)
            for x in ex.map(cut, [(n, c, M) for n, c in CUTS.items()]):
                print(*x)
        here = os.path.dirname(os.path.abspath(__file__))
        r = subprocess.run([shutil.which('node') or 'node', here + '/encode.js', M, I]).returncode if shutil.which('node') else 1
        if r:
            print('Node or sharp is not there, so Pillow makes the files')
            for d, _, F in os.walk(M):
                for f in F:
                    n, q = f[:-4].split('@')
                    o = os.path.join(I, os.path.relpath(d, M))
                    os.makedirs(o, exist_ok=True)
                    Image.open(os.path.join(d, f)).save(f'{o}/{n}.webp', quality=int(q), method=5)
        mb = lambda d: sum(os.path.getsize(os.path.join(x, f)) for x, _, F in os.walk(d) for f in F) / 1e6
        print(VID, 'pictures in', I, f'{mb(I):.1f} MB')
    finally:
        shutil.rmtree(M)
