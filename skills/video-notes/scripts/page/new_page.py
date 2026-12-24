"""Start a reader page: copy the builder into a work folder and the page's own files into the published folder.

usage: new_page.py WORK_FOLDER PAGE_FOLDER

WORK_FOLDER gets build.py, page.html, content.py, chapters.py and cuts.py (write the notes there; it isn't published).
PAGE_FOLDER gets page.js and style.css; build.py adds index.html and README.md, pictures.py adds img/.
Files that already exist are left alone, so it's safe to run again.
"""
import shutil
import sys
from pathlib import Path

if len(sys.argv) != 3:
    sys.exit(__doc__)
SRC = Path(__file__).resolve().parents[2] / "assets" / "reader"
work, page = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
if work == page or page in work.parents:
    sys.exit("new_page.py: keep the work folder outside the published one")
for folder, names in ((work, ("build.py", "page.html", "content.py", "chapters.py", "cuts.py")), (page, ("page.js", "style.css"))):
    folder.mkdir(parents=True, exist_ok=True)
    for n in names:
        to = folder / n
        if to.exists():
            print("kept   ", to)
            continue
        if n == "content.py":
            text = (SRC / n).read_text(encoding="utf-8")
            to.write_text(text.replace("PAGE_DIR = 'FILL'", f"PAGE_DIR = {str(page)!r}", 1), encoding="utf-8")
        else:
            shutil.copyfile(SRC / n, to)
        print("written", to)
