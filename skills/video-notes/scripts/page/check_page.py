"""check_page.py WORK_FOLDER : what a browser can't tell. Places not filled in, quotations nobody said, broken links and pictures, clashing class names"""
import functools
import html
import os
import re
import sys
from html.parser import HTMLParser

open = functools.partial(open, encoding='utf-8')
W = os.path.abspath(sys.argv[1]) + '/'
sys.path.insert(0, W)
sys.dont_write_bytecode = True
os.chdir(W)
import build as B  # noqa: E402

OUT = B.OUT
h, md, js, css = (open(OUT + f).read() for f in ('index.html', 'README.md', 'page.js', 'style.css'))
bad = 0


def say(name, L):
    global bad
    L = list(L)
    bad += bool(L)
    print('ok  ' if not L else 'FAIL', name, '' if not L else L[:8])


class P(HTMLParser):
    VOID = {'meta', 'link', 'img', 'input', 'br', 'hr'}

    def __init__(self):
        super().__init__()
        self.s, self.e, self.ids, self.cls = [], [], [], set()

    def handle_starttag(self, t, a):
        a = dict(a)
        if a.get('id'):
            self.ids.append(a['id'])
        self.cls |= set((a.get('class') or '').split())
        if t in ('a', 'button') and {'a', 'button'} & set(self.s):
            self.e.append(('a link or button inside another', self.getpos()))
        if t not in self.VOID:
            self.s.append(t)

    def handle_endtag(self, t):
        if t not in self.VOID and (not self.s or self.s.pop() != t):
            self.e.append((t, self.getpos()))


p = P()
p.feed(h)
have = {os.path.relpath(os.path.join(d, f), OUT + 'img').replace(os.sep, '/') for d, _, F in os.walk(OUT + 'img') for f in F}
used = set(re.findall(r'(?:src|href)="img/([^"]+)"', h))
say('nothing left to fill in', re.findall(r'.{30}FILL.{10}', h + md))
say('tags open and close', p.e + p.s)
say('every id once', {i for i in p.ids if p.ids.count(i) > 1})
say('every inner link leads somewhere', {x for x in re.findall(r'href="#([^"]+)"', h) if x not in p.ids})
say('every picture is there', used - have)
say('and so are its tiny and large ones', [x for x in used if x != 'poster.webp' and not x.startswith('big/') and not {'t/' + x.split('/')[-1], 'big/' + x.split('/')[-1]} <= have])
say('no picture the page never shows', {x for x in have if not x.startswith(('t/', 'big/', 'frames/'))} - used)
say('pictures in the archive are there', {x for x in re.findall(r'src="img/([^"]+)"', md) if x not in have})
say('every picture has words for those who can’t see it', re.findall(r'<a class="shot[^>]*><img[^>]*alt=""[^>]*>', h))

# a part's id must not be an id or a class the reader's own script uses: a part called "film" once broke the picture strip
own = set(re.findall(r"\$\('#([\w-]+)'", js)) | set(re.findall(r'id="([\w-]+)"', open(W + 'page.html').read()))
say('part names are free', [c['id'] for c in B.C if c['id'] in own])
# a class that a script switches on the page or the player must not also be the name of a component
switched = set(re.findall(r"(?:root|dock)\.classList\.(?:toggle|add|remove)\('([\w-]+)'", js))
say('class names mean one thing', [c for c in switched & p.cls if [x for x in re.findall(r'(?:^|[},]\s*)\.' + c + r'(?=[{,])[^{]{0,30}', css) if not re.search(r'#toc|#lb|body|\.rail|--', x)]])

n = lambda s: re.sub(r'\s+', ' ', re.sub(r'[^\w\s]', '', s.lower())).strip()
said = [n(' '.join(s for _, s in B.T))] + [n(s) for s in B.SCREEN] + [n(x[1]) for x in B.PROMPTS.values()]
txt = ' '.join(B.block(k, o)[0].replace('</p>', ' ').replace('</li>', ' ').replace('</td>', ' ') for c in B.C if not B.CUR.__setitem__(0, c) for k, o in c['k'])
txt += ' '.join(B.figure(c['open']) for c in B.C if c['open']) + str(B.FIXES) + B.LEAD
Q = re.findall(r'“([^”]+)”', html.unescape(re.sub(r'<[^>]+>', '', txt)))
say(f'{len(Q)} quotations, all said or shown', [q for q in Q if not any(n(q) in s for s in said)])
say('steps are numbered in order', [] if [c['step'] for c in B.C if c['step']] == list(range(1, len(B.STEPS) + 1)) else ['the parts with a step number don’t match STEPS'])
print('all good' if not bad else f'{bad} to look at')
sys.exit(bool(bad))
