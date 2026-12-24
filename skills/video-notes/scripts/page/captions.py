"""captions.py CAPTIONS.json3 WORK_FOLDER/captions.json : YouTube's word-by-word captions as sentences, [[seconds, sentence], ...]"""
import json
import re
import sys

LONGEST = 32    # words. Automatic captions sometimes have no full stops at all; then a pause ends the sentence
PAUSE = 0.9     # seconds without a word


def words(path):
    for ev in json.load(open(path, encoding='utf-8'))['events']:
        if ev.get('aAppend'):
            continue
        for s in ev.get('segs', []):
            t = s['utf8'].replace('\n', ' ')
            if t.strip():
                yield (ev['tStartMs'] + s.get('tOffsetMs', 0)) / 1000, t


def sentences(W):
    out, cur, start, last = [], '', None, None
    for t, w in W:
        n = len(cur.split())
        ended = re.search(r'[.!?]["”’)]?$', cur.strip()) and not re.search(r'\b(?:Mr|Mrs|Dr|vs|e\.g|i\.e)\.$', cur.strip())
        if cur and (ended or n >= LONGEST or (n > 6 and last is not None and t - last > PAUSE and not re.search(r'[.!?]', cur))):
            out.append([round(start, 1), re.sub(r'\s+', ' ', cur).strip()])
            cur = ''
        if not cur:
            start = t
        cur += w if w[0] == ' ' or not cur else ' ' + w
        last = t
    if cur.strip():
        out.append([round(start, 1), re.sub(r'\s+', ' ', cur).strip()])
    return out


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__ + '\nGet the json3 file with yt-dlp: --write-auto-subs --sub-format json3')
    sys.stdout.reconfigure(encoding='utf-8')
    S = sentences(words(sys.argv[1]))
    json.dump(S, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(len(S), 'sentences,', sum(len(s.split()) for _, s in S), 'words')
    for t, s in S:
        print(f'{int(t // 60)}:{int(t % 60):02d}  {s}')
