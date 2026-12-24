"""The chosen screenshots of a reader page, taken again without loss, and checked.

usage: slides.py grab  VIDEO WORK_FOLDER     every line of slides.txt (seconds|caption) as full/001.png, 002.png, ...
       slides.py check VIDEO WORK_FOLDER     which of them are caught in the middle of a change, blurred, or there twice

Choose the times from frames.py's contact sheets first; this only takes and checks what was chosen.
"""
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

# without this, colours come out wrong: YouTube's 1080p is bt709 with limited range
TRUE = "scale=in_color_matrix=bt709:in_range=tv:out_range=pc,format=rgb24"
STEP = 0.4      # seconds before and after; a picture that differs from both was caught in the middle of a change
SMALL = (320, 180)


def slides(work):
    lines = (Path(work) / "slides.txt").read_text(encoding="utf-8").splitlines()
    return [(float(l.split("|")[0]), l.split("|")[1]) for l in lines if l.strip()]


def clock(s):
    return f"{int(s // 60)}:{int(s % 60):02d}"


def grab(video, work):
    out = Path(work) / "full"
    out.mkdir(parents=True, exist_ok=True)
    S = slides(work)

    def one(x):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-threads", "1", "-ss", str(x[1][0]), "-i", str(video),
                        "-frames:v", "1", "-vf", TRUE, str(out / f"{x[0]:03d}.png")], check=True)
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(one, enumerate(S, 1)))
    print(len(S), "frames in", out)


def grey(p, size=SMALL):
    return np.asarray(Image.open(p).convert("L").resize(size, Image.BOX), float)


def moment(video, t):
    """a small grey picture of one moment, straight from ffmpeg into memory"""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-threads", "1", "-ss", f"{t:.2f}", "-i", str(video), "-frames:v", "1",
                          "-vf", TRUE.replace("scale=", "scale=320:180:"), "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    return np.asarray(Image.frombytes("RGB", SMALL, raw).convert("L"), float)


def detail(p):
    """fine detail in the sharpest quarter of the picture, so a soft background behind sharp words is fine"""
    im = Image.open(p).convert("L")
    a = np.abs(np.asarray(im, float) - np.asarray(im.filter(ImageFilter.GaussianBlur(1.5)), float))
    h, w = a.shape
    cells = a[:h // 12 * 12, :w // 16 * 16].reshape(12, h // 12, 16, w // 16).mean((1, 3)).ravel()
    return float(np.sort(cells)[-48:].mean())


def check(video, work):
    end = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(video)]))

    def one(x):
        i, (t, _) = x
        p = Path(work) / "full" / f"{i:03d}.png"
        now = grey(p)
        d = [float(np.abs(now - moment(video, s)).mean()) for s in (max(0, t - STEP), min(t + STEP, end - 0.1))]
        return i, t, d, detail(p), grey(p, (32, 18))
    with ThreadPoolExecutor(4) as ex:
        L = list(ex.map(one, enumerate(slides(work), 1)))
    usual = float(np.median([x[3] for x in L]))
    for i, t, d, s, _ in L:
        if min(d) > 4:
            print(f"{i:03d} {clock(t)} in the middle of a change (before {d[0]:.1f}, after {d[1]:.1f}): fading, or moving. "
                  f"Look at {max(0, t - STEP):.1f} and {t + STEP:.1f} s too")
        if s < usual * 0.3:
            print(f"{i:03d} {clock(t)} soft ({s:.1f}, usual {usual:.1f}): blurred, or a picture without detail")
    for k, (i, t, _, _, a) in enumerate(L):
        for j, u, _, _, b in L[k + 1:]:
            if np.abs(a - b).mean() < 2.5:
                print(f"{i:03d} {clock(t)} and {j:03d} {clock(u)} look the same")
    print("checked", len(L), "frames. These are hints: look at each one before changing it")


if __name__ == "__main__":
    if len(sys.argv) != 4 or sys.argv[1] not in ("grab", "check"):
        sys.exit(__doc__)
    {"grab": grab, "check": check}[sys.argv[1]](*sys.argv[2:])
