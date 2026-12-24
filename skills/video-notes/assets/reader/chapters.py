# the notes themselves, part by part. Every function here makes one kind of block, on the page and in the Markdown archive
from content import *

C = []


# open: how a part begins. 'cover' = edge to edge with the title on it, 'under' = edge to edge below the title,
# 'plain' = as wide as the notes. Short parts begin with words.
def part(id, nav, title, a, b, step=None, open=None, how='plain'): C.append(dict(id=id, nav=nav, title=title, a=a, b=b, step=step, open=open, how=how, k=[]))
def add(kind, **o): C[-1]['k'].append((kind, o))
def p(t, *paras): add('p', t=t, paras=paras)
def fig(img, alt, cap='', cls=''): return dict(img=img, alt=alt, cap=cap, cls=cls)
def PR(id): return dict(prompt=id)
def CMP(a, b, la, lb, alt, cap, at=50): return dict(a=a, b=b, la=la, lb=lb, alt=alt, cap=cap, at=at)
# a picture (or two, a prompt, a slider) with several passages beside it; side: where the picture is
def row(media, *items, side='r'): add('row', media=media if isinstance(media, list) else [media], items=items, side=side)
# two or three moments next to each other, picture on top
def cards(*items): add('cards', items=items)
def pairs(*items): add('pairs', items=items)
def wide(*figs, cls=''): add('wide', figs=figs, cls=cls)
def compare(*a, **k): add('compare', c=CMP(*a, **k))
def table(head, rows, cap=''): add('table', head=head, rows=rows, cap=cap)
def ul(items): add('ul', items=items)
def h3(t): add('h3', t=t)
def timeline(*items, cap=''): add('special', name='timeline', items=items, cap=cap)
def band(t, cap, *items): add('special', name='band', t=t, cap=cap, items=items)
def code(title, t, text, lang=''): add('special', name='code', title=title, t=t, text=text, lang=lang)
# a drawing of your own, as inline SVG with role="img" and an aria-label; its colours come from the page: currentColor, var(--saf)
def drawing(svg, cap): add('special', name='drawing', svg=svg, cap=cap)
def idea(title, *blocks): add('idea', title=title, blocks=blocks)
def fold(title, *blocks): add('fold', title=title, blocks=blocks)
F = lambda n: f'frames/{n:03d}'


# ------------------------------------------------------------------ write below; this part only shows how
# part('start', 'Short name', 'A title that says what the reader learns', '0:00', '1:04')            # not a step
# part('check', 'Short name', 'Title', '1:04', '2:13', 1, open=fig('open-check', 'alt text', 'What to look at. [[1:10]]'), how='cover')  # step 1
# p('0:04', 'What happens, and why it matters. “Words said in the video stand in curly quotes.”')
# row(fig(F(8), 'alt text', 'Caption. [[0:48]]'), ('0:35', 'What is said here.'), 'What it means for you.', side='l')
# row(PR('ask'), ('2:05', 'Why this prompt works.'))
# cards(('0:12', 'One moment.', fig(F(3), 'alt')), ('0:18', 'The next.', fig(F(4), 'alt')))
# compare('before-a', 'before-b', 'Before', 'After', 'alt text', 'Drag the line. What changed. [[7:49]]')
# pairs(dict(name='The lanterns', a='lan-a', b='lan-b', la='Too bright', lb='Turned down', alt='Two lanterns', t='7:38', cap='Only the wood near them is lit.'))
# wide(fig(F(9), 'alt', 'Edge to edge. [[2:30]]'))      # or two, next to each other
# h3('A heading inside a part')
# ul(['A point', 'Another point'])
# band('9:30', 'Three words from the slide.', ('Watch', 'closely'), ('Trust', 'the feeling'), ('Say it', 'in one sentence'))
# code('The settings', '4:12', 'line one\nline two', 'json')
# drawing('<svg viewBox="0 0 600 200" role="img" aria-label="What it shows">…</svg>', 'What to see in it.')
# table(['Step', 'What it does'], [['One', 'Text'], ['Two', 'Text']])
# timeline(('Monday, 9:00', 'What happened.', '3:25'), cap='Put together from the clock on screen.')
# idea('A thought that goes further than the video', 'Why.', ('ul', ['How to use it']), ('prompt', 'own'))
# fold('For people who want the detail', 'Text.', ('ol', ['First', 'Second']))
