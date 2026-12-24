# The reader page

For step 6 when the notes get a website of their own. The video plays inside the page and stays with
the reader: in its place, floating, docked to any side or in cinema view, with the transcript beside
it following along. Every picture opens large, with zoom, a strip and a gallery. Contents, progress
rail and the width of the notes are the reader's choice, and choices are remembered.

It needs a real web address (GitHub Pages, any static host, or a local server). YouTube's player
doesn't start from a file opened by double-click or inside a sandboxed page viewer; there, build the
single page described in step 6 instead.

## Contents

- Files
- Build it, step by step
- What step 5 asks for, on this page
- Blocks for the notes
- Writing for this page
- Its own look
- Rules for controls
- Checks
- Traps

## Files

`assets/reader/` is the page, `scripts/page/` what builds and checks it.

| File | What it is |
| --- | --- |
| `content.py` | title, short version, prompts, mistakes, checklist, glossary, sources. Every place to fill in says `FILL` |
| `chapters.py` | the notes themselves, block by block |
| `cuts.py` | pictures cut out of a frame, pairs to compare, the large opening picture |
| `slides.txt` | the chosen screenshots, one `seconds\|caption` per line. The third line is picture `F(3)` |
| `captions.json` | the transcript as sentences with times |
| `build.py`, `page.html` | make `index.html` and a Markdown archive, `README.md` |
| `page.js`, `style.css` | the reader: player, layouts, pictures, contents. In the published folder; change the look here, the behaviour rarely |

## Build it, step by step

Paths below are relative to the skill folder; `WORK` is a folder outside the published one, `PAGE` the
published folder.

1. `python3 scripts/page/new_page.py WORK PAGE` copies the files.
2. Captions with a time for every word: add `--sub-format json3` to the yt-dlp command of step 1, or
   run it again with `--skip-download --sub-format json3`. Then
   `python3 scripts/page/captions.py CAPTIONS.json3 WORK/captions.json`. Read its output: names heard
   wrongly go into `FIXCAP` in `content.py`.
3. Choose screenshots from `frames.py`'s contact sheets and write `slides.txt`, in the order of the
   video: every slide that says something, once, at the moment it is complete.
4. `python3 scripts/page/slides.py grab VIDEO WORK` takes them again without loss and in true colours.
   `python3 scripts/page/slides.py check VIDEO WORK` names the ones caught in the middle of a change,
   blurred, or there twice. Look at each before moving its time a few tenths back or on: in fast-cut
   videos the complete slide is usually the moment before.
5. Write `cuts.py`: `hero` (the first thing a reader sees), an `open-…` picture for the parts that
   deserve one, and pairs to compare. Two pictures of a pair must lie on each other exactly. The title
   stands on the hero and on `cover` pictures, so choose ones without words of their own there.
6. `python3 scripts/page/pictures.py WORK VIDEO` makes every picture in three sizes as WebP. With
   Node and `sharp` the files are smaller. `--cuts` redoes only `cuts.py`. Keep the thumbnail next to
   the video under the same name (`video.mp4`, `video.webp`): it becomes the poster.
7. Give the page its own look (below): the colours in the first rule of `style.css`, the typeface in
   `content.py` and on `body`.
8. Fill in `content.py`, write `chapters.py`, then `python3 WORK/build.py`. Every part that belongs to
   the short version needs a number, and a line in `STEPS`.
9. `python3 scripts/page/check_page.py WORK`, then the browser checks below.
10. Look at every screen (`look.js`, below) and fix what you see. This finds more than any test.

For notes on a stretch of a video, cut that stretch out first
(`ffmpeg -ss FROM -t LENGTH -i VIDEO -c copy PART.mp4`) and use only its captions. Say in `LENGTH` and in
the lead which part is covered. If it doesn't begin at 0:00, keep the whole video instead, so the times
stay true: write parts and slides for that stretch only, and leave out all other sentences in
`captions.json`, because every sentence must belong to a part.

## What step 5 asks for, on this page

| Step 5 or 6 | Here |
| --- | --- |
| learning goals, "In 30 seconds" | the short version: `STEPS`, one sentence per part |
| video map | the contents: every part with its time, and the rail that fills up while reading |
| details table | the line above the title, and `SRC` at the end |
| cheat sheet | `PROMPTS`, `code(…)` and a `table(…)`; "All the prompts" collects them |
| glossary | `GLOSS`; explain a term in the text where it first appears |
| diagram of the main thing | only if no frame shows it: `drawing(…)` with your own SVG |
| light and dark themes | one dark theme, made for looking at pictures |

## Blocks for the notes

`chapters.py` ends with an example of each. A part begins with
`part(id, short name, title, from, to, step, open=…, how=…)`; `how` is `cover` (the title lies on the
picture), `under` or `plain`.

| Block | For |
| --- | --- |
| `p(time, …)` | plain passages |
| `row(picture, (time, text), …, side='l')` | words beside a picture, a prompt or a comparison; the block to use most |
| `cards(…)` | two or three moments side by side |
| `compare(a, b, …)`, `pairs(…)` | before and after: one line to drag, or next to each other |
| `wide(…)`, `table(…)`, `ul(…)`, `h3(…)` | what they say |
| `code(title, time, text)` | settings, commands and code from the screen, with a button to copy |
| `drawing(svg, caption)` | your own diagram, for what no frame shows |
| `timeline(…)`, `band(…)` | what happened when; a short rule in two to four big words |
| `idea(title, …)` | a thought that goes further than the video, marked as yours |
| `fold(title, …)` | detail that would slow most readers down |

`[[7:49]]` in any text links to that moment. `PR('id')` places a prompt from `content.py`.

## Writing for this page

- A part's title says what the reader learns ("Ask what your computer can finish in one night"), its
  short name what it is about ("Check the computer").
- Explain why something works or failed, not only what was done. That is what a reader comes for.
- Curly quotes only for words said or shown in the video. `check_page.py` looks up every one; words
  read on screen go into `SCREEN`.
- Pictures come first, and each belongs to the words beside it. A caption adds something: what to look
  at, not what is obvious.
- Use the video's own frames. Don't redraw what a frame already shows.
- Keep additions apart from the video: `idea` blocks, and prompts marked as yours.

## Its own look

Two pages must not look alike. Take the colours and the typeface from the video's subject. All colours
stand in the first rule of `style.css`, and everything else follows them: ground (`--bg`, `--deep`, `--up`, `--line`), text (`--ink`, `--soft`,
`--mute`), one accent for "play, and where you are" (`--saf`), one light colour for cards to copy
(`--cream`), one for words said in the video (`--quote`). Keep the sizes: text 17 to 19 pixels, nothing
under 13.5, lines up to about 620 pixels wide. If the slides stand on a dark ground of their own, give
that colour as `SLIDE_GROUND` and they melt into the page; the large view shows them as they are.

## Rules for controls

Each of these was learned from a reader of a finished page. Keep to them when you add or move a control.

- A setting stands with the setting it belongs to, and only the choices that matter now are visible.
- While someone reads, nothing asks for attention: handles and extras appear when the pointer is near.
- A control that can't work here stays visible, greyed out, and says why. One that vanishes looks like
  a bug.
- Everything exists at every width. Check 640 to 1000 pixels too: previews and split screens are often
  that narrow.
- Every jump has a way back, and every state a way out.
- Switching something on or off never moves the line being read.
- A click on a picture shows the picture; a separate button beside it plays the video.
- On touch screens a target is about 44 pixels high, and nothing depends on hovering.

## Checks

The browser checks need Node and Playwright; the accessibility rules also need axe-core
(`npm install playwright axe-core`, then `npx playwright install chromium webkit firefox`).
`check_deps.py` doesn't look for these.

```
node scripts/page/test_page.js PAGE              # what a reader does, and accessibility in every state
node scripts/page/test_page.js PAGE webkit       # the same in Safari's engine
node scripts/page/test_page.js PAGE firefox
node scripts/page/test_page.js PAGE firefox video   # only the tests with this in their name
node scripts/page/look.js PAGE OUT               # every screen on contact sheets, 1440 and 390 pixels wide
node scripts/page/look.js --diff OLD PAGE OUT    # after a change: only the blocks that look different
```

The tests use a stand-in for YouTube's player: in screenshots the video is a plain blue box. Play the real one once at the page's final address: it
sometimes refuses automated browsers, so a failed start there isn't proof of a fault. WebKit on
Linux or Windows is Safari's engine, not Safari; say in your report that real phones weren't tested
unless they were.

If something fails, find out whether the page or the test is wrong before changing either. Tests that
click or drag outside the window pass only in Chromium, and a busy machine makes slow steps look like
faults: run the failing one alone, by its name.

## Traps

- Colours: take frames with `slides.py`. A plain ffmpeg grab reads YouTube's 1080p with the wrong
  colour matrix.
- A part's `id` must not be an id the reader's script uses, such as `film` or `slot`.
  `check_page.py` says so.
- A class that `page.js` switches on the page or the player must not also name a component:
  `open`, `both` or `n` would then style both.
- Firefox sends the page no event when the video is clicked, and Safari scrolls lists by itself when a
  layout changes. Both are handled in `page.js` and `style.css`; keep the comments that say so.
- Don't put a cookies file, a key or a private name into the published folder. Cookies are a login:
  hand them to yt-dlp only.
