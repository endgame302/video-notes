# builds index.html and README.md from content.py, chapters.py, slides.txt, captions.json and the pictures
import re,html,json,os,sys
import functools
open=functools.partial(open,encoding='utf-8')     # Windows would otherwise use its own code page
sys.dont_write_bytecode=True
sys.path.insert(0,os.path.dirname(__file__))
from chapters import *
W=os.path.dirname(os.path.abspath(__file__))+'/'; OUT=os.path.join(W,PAGE_DIR,'')
from cuts import CUTS
from PIL import Image
VIDEO=f'[{VTITLE}](https://www.youtube.com/watch?v={VID}), {CHANNEL}, {DATE}, {LENGTH}'
YT=f'https://www.youtube.com/watch?v={VID}'
sec=lambda t:int(t.split(':')[0])*60+int(t.split(':')[1])
clock=lambda s:f'{int(s//60)}:{int(s%60):02d}'
e=lambda s:html.escape(s,quote=False)
def tl(t,cls='t'): return f'<a class="{cls}" href="{YT}&amp;t={sec(t)}s" data-t="{sec(t)}" target="_blank" rel="noopener">{t}</a>'
def inl(s):
    codes=[]
    def keep(m): codes.append(f'<code>{e(m[1])}</code>'); return f'\0{len(codes)-1}\0'
    s=re.sub(r'`([^`]+)`',keep,s); s=e(s)
    s=re.sub(r'\[\[(\d+:\d\d)\]\]',lambda m:tl(m[1]),s)
    def link(m):
        u=m[2]; k=re.match(re.escape(YT)+r'&(?:amp;)?t=(\d+)s$',u)
        if k: return f'<a href="{YT}&amp;t={k[1]}s" data-t="{k[1]}" target="_blank" rel="noopener">{m[1]}</a>'
        return f'<a href="{u}">{m[1]}</a>' if u[0]=='#' else f'<a href="{u}" target="_blank" rel="noopener">{m[1]}</a>'
    s=re.sub(r'\[([^\]]+)\]\(([^)]+)\)',link,s)
    s=re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',s); s=re.sub(r'~~(.+?)~~',r'<span class="wp">\1</span>',s)
    s=re.sub(r'“[^“”]*”(?![^<>]*>)',r'<span class="q">\g<0></span>',s)
    return re.sub('\0(\\d+)\0',lambda m:codes[int(m[1])],s)
def mdl(s): return re.sub(r'~~','',re.sub(r'\[\[(\d+:\d\d)\]\]',lambda m:f'[{m[1]}]({YT}&t={sec(m[1])}s)',s))
SIZE={}
def img(n,alt,extra=''):
    if n not in SIZE: SIZE[n]=Image.open(f'{OUT}img/{n}.webp').size
    w,h=SIZE[n]; return f'<img src="img/{n}.webp" width="{w}" height="{h}" alt="{html.escape(alt)}" loading="lazy"{extra}>'
def timed(cap,t=None):
    m=re.search(r'\s*\[\[(\d+:\d\d)\]\]',cap)
    return (m[1],cap.replace(m[0],'').strip()) if m else (t,cap)
# each picture knows its moment in the video: slides from their list, cut-outs from the frame they were cut from
FT=[float(l.split('|')[0]) for l in open(W+'slides.txt') if l.strip()]
# slides on a dark ground of their own can melt into the page: give their corner colour in SLIDE_GROUND. Large they keep it
SL={}
def isslide(n):
    if not SLIDE_GROUND or not n.startswith('frames/'): return False
    if n not in SL:
        im=Image.open(f'{OUT}img/{n}.webp').convert('RGB'); w,h=im.size
        px=[im.crop((x,2,x+24,26)).resize((1,1),Image.BOX).getpixel((0,0)) for x in (2,w-26)]
        SL[n]=all(abs(c-g)<=7 for p in px for c,g in zip(p,SLIDE_GROUND))
    return SL[n]
def when(n): return clock(FT[int(n[-3:])-1]) if n.startswith('frames/') else CUTS[n][2]
def big(n):
    b='big/'+n.replace('frames/','')
    return b if os.path.exists(f'{OUT}img/{b}.webp') else n
# a picture opens large when pressed; the button beside it plays the video from that moment
def shot(n,alt,t,cap='',extra='',cls=''):
    c='shot'+(' sl' if isslide(n) else '')+(' '+cls if cls else '')
    return f'<a class="{c}" href="img/{big(n)}.webp" data-at="{sec(t)}" data-cap="{html.escape(plain(cap) or alt)}" aria-haspopup="dialog">{img(n,alt,extra)}</a>'
def plain(s): return re.sub(r'\*\*|`','',re.sub(r'\[([^\]]+)\]\([^)]+\)',r'\1',s))
def go(t,word=''): return f'<a class="t go" href="{YT}&amp;t={sec(t)}s" data-t="{sec(t)}" target="_blank" rel="noopener"{"" if word else f' aria-label="Play the video from {t}"'}>{word}{t}</a>'
def capt(t,cap): return f'<figcaption>{go(t)}'+(f'<span>{inl(cap)}</span>' if cap else '')+'</figcaption>'
def figure(f,t=None,cls=''):
    t,cap=timed(f['cap'],t); t=t or when(f['img']); cls=cls or f['cls']
    return '<figure'+(f' class="{cls}"' if cls else '')+'>'+shot(f['img'],f['alt'],t,cap)+capt(t,cap)+'</figure>'
def mdimg(n,alt,w=None):
    W,H=Image.open(f'{OUT}img/{n}.webp').size
    return f'<img src="img/{n}.webp" width="{w or min(W,260 if H>W else 600)}" alt="{html.escape(alt)}">'
def mdcap(cap):
    t,x=timed(cap); c=' '.join(y for y in (f'[[{t}]]' if t else '',x) if y)
    return f'*{mdl(c)}*' if c else ''
def mdfig(f,w=None): return '\n\n'.join(x for x in (mdimg(f['img'],f['alt'],w),mdcap(f['cap'])) if x)
def body(x): return re.sub(r'\[([^\]]+)\]',r'<mark>[\1]</mark>',e(x))
COPY='<button class="copy" type="button">Copy</button>'
def promptcard(k):
    t,x,video,at=PROMPTS[k]
    return f'<div class="prompt"><div class="ph"><h4>{e(t)}</h4><span class="pm">{(tl(at) if at else "From the description") if video else "From these notes"}</span>{COPY}</div><p class="px">{body(x)}</p></div>'
def promptfold(k):
    t,x,video,at=PROMPTS[k]
    return f'<div class="pf" data-mine="{0 if video else 1}"><details><summary>{e(t)} <span class="pm">{(at or "From the description") if video else "From these notes"}</span></summary><p class="px">{body(x)}</p></details>{COPY}</div>'
def mdprompt(k):
    t,x,video,at=PROMPTS[k]; return f'**{t}**'+((f' ([{at}]({YT}&t={sec(at)}s))' if at else ' (from the description)') if video else ' (from these notes)')+f'\n\n```text\n{x}\n```'
def items(L): return ''.join(f'<li>{inl(i)}</li>' for i in L)
def tab(head,rows,cap=''):
    h=''.join(f'<th scope="col">{inl(x)}</th>' if x else '<td></td>' for x in head)
    b=''.join('<tr>'+''.join(f'<td data-l="{html.escape(re.sub(r"[*`]","",head[i]))}">{inl(c)}</td>' for i,c in enumerate(r))+'</tr>' for r in rows)
    return f'<div class="tw"><table class="c{len(head)}"><thead><tr>{h}</tr></thead><tbody>{b}</tbody></table></div>'+(f'<p class="note">{inl(cap)}</p>' if cap else '')
def mdtab(head,rows,cap=''):
    q=lambda c:mdl(c).replace('|','\\|')
    return '\n'.join(['| '+' | '.join(map(q,head))+' |','|'+'---|'*len(head)]+['| '+' | '.join(map(q,r))+' |' for r in rows])+(f'\n\n*{mdl(cap)}*' if cap else '')

# ---------------------------------------------------------------- special blocks: (html, markdown)
def sp(n,o):
    """blocks of your own: return (html, markdown). These two are made already"""
    if n=='timeline':
        L=o['items']; cap=o.get('cap','')
        h='<div class="in"><ol class="nights">'+''.join(f'<li><b>{e(t)}</b><p>{inl(x)} {go(at)}</p></li>' for t,x,at in L)+'</ol>'+(f'<p class="note">{inl(cap)}</p>' if cap else '')+'</div>'
        m='| When | What happened |\n|---|---|\n'+'\n'.join(f'| **{t}** | {mdl(x)} [{at}]({YT}&t={sec(at)}s) |' for t,x,at in L)+(f'\n\n*{mdl(cap)}*' if cap else '')
    elif n=='band':
        h='<div class="band"><ol>'+''.join(f'<li><b>{e(a)}</b><span>{inl(b)}</span></li>' for a,b in o['items'])+f'</ol><p>{go(o["t"])} {inl(o["cap"])}</p></div>'
        m='\n'.join(f'{i}. **{a}:** {mdl(b)}' for i,(a,b) in enumerate(o['items'],1))+f'\n\n*[{o["t"]}]({YT}&t={sec(o["t"])}s) {mdl(o["cap"])}*'
    elif n=='code':
        h=f'<div class="in"><div class="prompt"><div class="ph"><h4>{e(o["title"])}</h4><span class="pm">{tl(o["t"])}</span>{COPY}</div><pre class="px">{e(o["text"])}</pre></div></div>'
        m=f'**{o["title"]}** ([{o["t"]}]({YT}&t={sec(o["t"])}s))\n\n```{o["lang"]}\n{o["text"]}\n```'
    elif n=='drawing':
        h=f'<div class="wide n1"><figure class="drawing">{o["svg"]}<figcaption><span>{inl(o["cap"])}</span></figcaption></figure></div>'
        m=f'*Drawing on the visual page: {mdl(o["cap"])}*'
    else: raise ValueError(n)
    return h,m
def compare(o,t=None):
    t,cap=timed(o['cap'],t); A,B=o['a'],o['b']; t=t or when(A)
    mini=lambda n,l:f'<span class="mini">{shot(n,l+": "+o["alt"],when(n),l+". "+o["alt"]+".")}<span>{e(l)}</span></span>'
    tall=Image.open(f'{OUT}img/{A}.webp'); tall=' upright' if tall.height>tall.width else ''
    h=(f'<figure class="ba{tall}"><div class="bl" aria-hidden="true"><b>{e(o["la"])}</b><b>{e(o["lb"])}</b></div><div class="bx" style="--x:{o["at"]}%">{img(A,o["la"]+": "+o["alt"])}{img(B,o["lb"]+": "+o["alt"])}<i aria-hidden="true"></i>'
       f'<input type="range" min="0" max="100" value="{o["at"]}" aria-label="Compare: {html.escape(o["la"])} on the left, {html.escape(o["lb"])} on the right"></div>{capt(t,cap)}<p class="minis">Open them large: {mini(A,o["la"])}{mini(B,o["lb"])}</p></figure>')
    m='| '+o['la']+' | '+o['lb']+' |\n|---|---|\n| '+' | '.join(f'<img src="img/{n}.webp" width="400" alt="{l}">' for n,l in ((A,o['la']),(B,o['lb'])))+' |'
    c=mdcap(re.sub(r'^Drag the line\. ','',o['cap'])); return h,m+('\n\n'+c if c else '')
def pairh(o):
    side=lambda n,l,k:f'<div class="{k}"><b>{e(l)}</b>{shot(o[n],l+": "+o["alt"],o["t"] if o["name"] else when(o[n]),(o["name"]+", "+("before" if k=="was" else "after")+": "+l.lower() if o["name"] else l)+". "+o["cap"])}</div>'
    h=f'<figure class="two">{"<h4>"+e(o["name"])+"</h4>" if o["name"] else ""}{side("a",o["la"],"was")}{side("b",o["lb"],"now")}{capt(o["t"],o["cap"])}</figure>'
    m=(f'**{o["name"]}**\n\n' if o['name'] else '')+'| '+o['la']+' | '+o['lb']+' |\n|---|---|\n| '+' | '.join(f'<img src="img/{o[n]}.webp" width="400" alt="{o[l]}">' for n,l in (('a','la'),('b','lb')))+f' |\n\n*[{o["t"]}]({YT}&t={sec(o["t"])}s) {o["cap"]}*'
    return h,m
# the strip under the video: a few pictures that show the whole of it at a glance
def film():
    if not STRIP: return ''
    return '<figure class="strip"><ol>'+''.join(f'<li>{shot(n,t,when(n),cls="again")}<p>{tl(when(n))} <a href="#{to}">{e(t)}</a></p></li>' for n,t,to in STRIP)+f'</ol><figcaption>{go(STRIPCAP[0])}<span>{inl(STRIPCAP[1])}</span></figcaption></figure>'
def mdfilm():
    if not STRIP: return ''
    return '| '+' | '.join(t for _,t,_ in STRIP)+' |\n|'+'---|'*len(STRIP)+'\n| '+' | '.join(f'<img src="img/{n}.webp" width="{800//len(STRIP)}" alt="{html.escape(t)}">' for n,t,_ in STRIP)+' |'

def rich(b):
    """one item inside a fold or an idea"""
    if isinstance(b,str): return f'<p>{inl(b)}</p>',mdl(b)
    if b[0]=='ul': return '<ul class="pts">'+''.join(f'<li>{inl(i)}</li>' for i in b[1])+'</ul>','\n'.join(f'- {mdl(i)}' for i in b[1])
    if b[0]=='table': return tab(b[1],b[2]),mdtab(b[1],b[2])
    if b[0]=='ol': return f'<ol class="steps">{items(b[1])}</ol>','\n'.join(f'{n}. {mdl(i)}' for n,i in enumerate(b[1],1))
    if b[0]=='note': return f'<p class="note">{inl(b[1])}</p>',f'*{mdl(b[1])}*'
    if b[0]=='h': return f'<h3>{inl(b[1])}</h3>',f'### {b[1]}'
    if b[0]=='prompt': return promptcard(b[1]),mdprompt(b[1])
    if b[0]=='figs': return f'<div class="wide n{len(b[1])}">'+''.join(map(figure,b[1]))+'</div>','\n\n'.join(mdfig(f,420) for f in b[1])
    raise ValueError(b[0])
TIME=re.compile(r'\d+:\d\d$')
def media(x,t):
    if 'prompt' in x: return promptcard(x['prompt']),mdprompt(x['prompt'])
    if 'la' in x: return compare(x,t)
    return figure(x,t),mdfig(x,420)
def at(t): return f'[{t}]({YT}&t={sec(t)}s) · '
IDEAS=[]; CUR=[None]
def block(k,o):
    if k=='p': return f'<div class="row"><div class="tx"><div class="tm">{tl(o["t"])}</div>{"".join(f"<p>{inl(q)}</p>" for q in o["paras"])}</div></div>','\n\n'.join([at(o['t'])+mdl(o['paras'][0])]+[mdl(q) for q in o['paras'][1:]])
    if k=='row':
        # a time stands beside its words unless the button under the picture already says it
        L=o['items']; first=next((i[0] for i in L if isinstance(i,tuple) and TIME.match(i[0])),None); M=o['media']
        said={timed(x['cap'],first)[0] or when(x['img']) for x in M if 'img' in x}
        h=m=''; md=[]
        for i in L:
            if isinstance(i,tuple) and TIME.match(i[0]):
                h+=('' if i[0] in said else f'<div class="at">{tl(i[0])}</div>')+f'<p>{inl(i[1])}</p>'; md.append(at(i[0])+mdl(i[1]))
            else: a,c=rich(i); h+=a; md.append(c)
        g=[media(x,first) for x in M]; card='prompt' in M[0]
        side=''.join(a for a,_ in g); side=side if card else f'<div class="md">{side}</div>'
        return f'<div class="row has {o["side"]}{" pr" if card else ""}"><div class="tx">{h}</div>{side}</div>','\n\n'.join(md+[c for _,c in g])
    if k=='cards':
        H=[]; md=[]
        for t,x,f in o['items']:
            a,c=media(f,t); H.append(f'<div class="card">{a}<p>{inl(x)}</p></div>'); md+=[at(t)+mdl(x),c]
        return f'<div class="cards n{len(H)}">'+''.join(H)+'</div>','\n\n'.join(md)
    if k=='pairs':
        g=[pairh(x) for x in o['items']]; return '<div class="pairs">'+''.join(a for a,_ in g)+'</div>','\n\n'.join(c for _,c in g)
    if k=='compare':
        h,m=compare(o['c']); return f'<div class="wide n1">{h}</div>',m
    if k=='wide': return f'<div class="wide n{len(o["figs"])}{" "+o["cls"] if o["cls"] else ""}">'+''.join(map(figure,o['figs']))+'</div>','\n\n'.join(map(mdfig,o['figs']))
    if k=='fold':
        x=[rich(b) for b in o['blocks']]
        return (f'<details class="fold in"><summary>{inl(o["title"])}</summary>'+''.join(h for h,_ in x)+'</details>',
                f'<details><summary><b>{e(o["title"])}</b></summary>\n\n'+'\n\n'.join(m for _,m in x)+'\n\n</details>')
    if k=='idea':
        # words on the left; beside them the prompt, or else the last thing said; a table goes below, over the full width
        B=o['blocks']; side=[b for b in B if not isinstance(b,str) and b[0]=='prompt']; tabs=[b for b in B if not isinstance(b,str) and b[0]=='table']
        rest=[b for b in B if b not in side and b not in tabs]
        if not side: side=[rest.pop()]
        IDEAS.append((o['title'],CUR[0]))
        j=lambda L:''.join(rich(b)[0] for b in L)
        h=f'<aside class="idea" id="idea-{len(IDEAS)}"><div class="ia"><p class="lab">Taking it further</p><h3>{inl(o["title"])}</h3>{j(rest)}</div><div class="is{" pr" if side[0][0]=="prompt" else ""}">{j(side)}</div>'+(f'<div class="iw">{j(tabs)}</div>' if tabs else '')+'</aside>'
        return h,'\n\n'.join([f'### Taking it further: {o["title"]}']+[rich(b)[1] for b in B])
    if k=='table': return f'<div class="in">{tab(o["head"],o["rows"],o["cap"])}</div>',mdtab(o['head'],o['rows'],o['cap'])
    if k=='ul': return '<div class="in">'+rich(('ul',o['items']))[0]+'</div>',rich(('ul',o['items']))[1]
    if k=='h3': return f'<h3 class="in">{inl(o["t"])}</h3>','### '+o['t']
    if k=='special': return sp(o['name'],o)
    raise ValueError(k)

# ---------------------------------------------------------------- transcript
S=json.load(open(W+'captions.json')); T=[]
for t,s in S:
    s=re.sub(r'\[[^\]]*\]|>>','',s); s=re.sub(r'\s+',' ',s).strip()
    for a,c in FIXCAP: s=s.replace(a,c)
    if re.search(r'\w',s): T.append((t,s.replace("'",'’')))
FR=[l.rstrip('\n').split('|') for l in open(W+'slides.txt') if l.strip()]
REF=[('ideas','Ideas to think over'),('fixes','What went wrong, and the fix'),('prompts','All the prompts'),('checklist','Checklist'),('glossary','Glossary'),('transcript','Transcript'),('sources','Sources')]
def stepno(c): return f'<b>{c["step"] or ""}</b>'
def nav():
    a=''.join(f'<li{" class=st" if c["step"] else ""}><a href="#{c["id"]}">{stepno(c)}<span>{e(c["nav"])}</span><time>{c["a"]}</time></a></li>' for c in C)
    b=''.join(f'<li><a href="#{i}"><b></b><span>{e(t)}</span></a></li>' for i,t in REF)
    return f'<ol>{a}</ol><p>Look it up</p><ol>{b}</ol>'
def levels(h):
    """h4 is the size of a card's title, not its place in the outline: straight under an h2 it counts as level 3"""
    under=2
    def one(m):
        nonlocal under
        n=int(m[1])
        if n<4: under=n; return m[0]
        return m[0] if under==3 else f'<h4 aria-level="3"{m[2]}>'
    return re.sub(r'<h([1-4])([^>]*)>',one,h)
def whence(a,b):
    say=lambda n,x:'' if not n else f'All {n} are {x}.' if not (a and b) else f'{n} {"is" if n==1 else "are"} {x}.'
    return ' '.join(x for x in (say(a,'from the video or its description'),say(b,'from these notes')) if x)
def pnl(c): return (f'{STEPWORD} {c["step"]}, ' if c['step'] else '')+c['nav']
def slides_of(f): return [(j,x) for j,x in enumerate(FR,1) if sec(f['a'])<=float(x[0])<sec(f['b']) or (f is C[-1] and float(x[0])>=sec(f['b']))]
def page():
    P=[]; shown=0; IDEAS.clear()
    for n,c in enumerate(C):
        CUR[0]=c
        num=f'<span class="num" aria-hidden="true">{c["step"]}</span>' if c['step'] else ''
        lab=f'{STEPWORD} {c["step"]} of {len(STEPS)}: {e(c["nav"])}' if c['step'] else e(c['nav']) if c['nav']!=c['title'] else ''
        head=f'<header>{num}<p class="lab"><span>{lab}</span><a href="{YT}&amp;t={sec(c["a"])}s" data-t="{sec(c["a"])}" target="_blank" rel="noopener">Watch {c["a"]} to {c["b"]}</a></p><h2>{inl(c["title"])}</h2></header>'
        top=figure(c['open'],cls='open')+'\n' if c['open'] else ''
        if c['how']=='cover': head,top=f'<div class="cover">{head}{top}</div>',''
        fs=slides_of(c); shown+=len(fs)
        slides=f'<details class="fold slides in"><summary>Show the {str(len(fs))+' slides' if len(fs)!=1 else 'slide'} from this part</summary><ul class="gal">'+''.join(f'<li><button type="button" data-f="{j:03d}" data-t="{int(float(t))}">{img(f"frames/{j:03d}","")}<span>{e(cap)}</span><time>{clock(float(t))}</time></button></li>' for j,(t,cap) in fs)+'</ul></details>'
        prev=f'<a class="prev" href="#{C[n-1]["id"]}">Previous: {e(pnl(C[n-1]))}</a>' if n else '<span></span>'
        to,name=(C[n+1]['id'],pnl(C[n+1])) if n+1<len(C) else REF[0]
        foot=f'<nav class="pn in" aria-label="Previous and next part, from {e(pnl(c))}">{prev}<a class="next" href="#{to}">Next: {e(name)}</a></nav>'
        cls=' '.join(x for x in ('step' if c['step'] else '',{'cover':'cov','under':'under'}.get(c['how'],'') if c['open'] else '') if x); cls=f' class="{cls}"' if cls else ''
        P.append(f'<section id="{c["id"]}"{cls} data-a="{sec(c["a"])}" data-b="{sec(c["b"])}">\n{head}\n{top}'+'\n'.join(block(k,o)[0] for k,o in c['k'])+f'\n{slides}\n{foot}\n</section>')
    assert shown==len(FR),(shown,len(FR))
    ref=['<section id="ideas" class="ref"><header><h2>Ideas to think over</h2></header><div class="in"><p>These notes add one idea to almost every part. They are not from the video.</p><ol class="ideas">'+''.join(f'<li><a href="#idea-{i}"><b>{e(t)}</b><span>{e(pnl(c))}</span></a></li>' for i,(t,c) in enumerate(IDEAS,1))+'</ol></div></section>']
    ref.append('<section id="fixes" class="ref"><header><h2>What went wrong, and the fix</h2></header><div class="in"><p>'+inl(FIXINTRO)+'</p>'+tab(['When','What you see','Why it happens','What fixed it'],[[f'[[{a}]]',b,c,d] for a,b,c,d in FIXES])+'</div></section>')
    ks=[k for k in PROMPTS if PROMPTS[k][2]]; mine=[k for k in PROMPTS if not PROMPTS[k][2]]
    ref.append(f'<section id="prompts" class="ref"><header><h2>All the prompts</h2></header><div class="in"><p>Press a title to read it, or Copy to take it. {whence(len(ks),len(mine))} Replace the parts in square brackets.</p><p><button class="btn2" id="copyall" type="button">Copy {'all '+str(len(ks)) if len(ks)>1 else 'the one'} from the video</button></p><div class="plist">'+''.join(map(promptfold,ks+mine))+'</div></div></section>')
    n=0; ck=''
    for t,L in CHECKS:
        ck+=f'<fieldset><legend>{e(t)}</legend>'
        for l in L: ck+=f'<label for="c{n}"><input type="checkbox" id="c{n}"><span>{e(l)}</span></label>'; n+=1
        ck+='</fieldset>'
    ref.append(f'<section id="checklist" class="ref"><header><h2>{e(CHECKTITLE)}</h2></header><div class="in"><p>Your ticks are saved in this browser. <span id="cnt" role="status">0 of {n} done</span> <button class="btn2" id="reset" type="button">Clear all</button></p><div class="checks">{ck}</div></div></section>')
    ref.append(f'<section id="glossary" class="ref"><header><h2>Glossary</h2></header><div class="in"><details class="fold"><summary>Show {'all '+str(len(GLOSS))+' terms' if len(GLOSS)>1 else 'the term'}</summary><dl class="gloss">'+''.join(f'<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>' for a,b in GLOSS)+'</dl></details></div></section>')
    tr=''
    for c in C:
        L=[(t,s) for t,s in T if sec(c['a'])<=round(t)<sec(c['b']) or (c is C[-1] and t>=sec(c['b']))]
        tr+=f'<h3>{e(c["nav"])}</h3>'+''.join(f'<p data-s="{t}">{tl(clock(t))}<span>{e(s)}</span></p>' for t,s in L)
    assert tr.count('data-s=')==len(T),(tr.count('data-s='),len(T))
    ref.append(f'<section id="transcript" class="ref"><header><h2>Full transcript</h2></header><div class="in"><p>Every sentence, with its time. While the video plays here, the current line is marked.</p><p class="find"><label for="q">Search the transcript</label><input id="q" type="search" autocomplete="off"><span id="qn" role="status"></span></p><div id="tr" tabindex="0" role="region" aria-label="Transcript">{tr}</div></div></section>')
    ref.append('<section id="sources" class="ref"><header><h2>Sources</h2></header><div class="in"><ul class="pts">'+''.join(f'<li>{inl(x)}</li>' for x in SRC+SRCWEB)+'</ul></div></section>')
    over='<ol class="over">'+''.join(f'<li><a href="#{i}"><b>{e(t)}</b><span>{e(x)}</span></a></li>' for i,t,x in STEPS)+'</ol>'
    tpl=open(os.path.dirname(__file__)+'/page.html').read()
    for k,v in dict(NAV=nav(),HERO=figure(dict(HERO,cls='open')),IDEAN=str(len(IDEAS)),H1=e(H1),LEAD=e(LEAD),YT=YT,STRIP=film(),OVER=over,MARK=inl(MARK),MAIN='\n\n'.join(P),REF='\n\n'.join(ref),VID=VID,KEY=KEY,NAME=e(NAME),VTITLE=html.escape(VTITLE),TOPNAME=html.escape(TOPNAME),ABOUT=html.escape(ABOUT),FONT=html.escape(FONT),ROBOTS='index,follow' if IN_SEARCH else 'noindex',CHANNEL=e(CHANNEL),CHANNELURL=CHANNELURL,DATE=e(DATE),LENGTH=e(LENGTH),START=e(START),OVERTITLE=e(OVERTITLE),OVERNOTE=inl(OVERNOTE),BACKNOTE=inl(BACKNOTE.replace('{ideas}',str(len(IDEAS)))),FOOT=inl(FOOT)).items(): tpl=tpl.replace('{{'+k+'}}',v)
    assert '{{' not in tpl; return tpl
def md():
    IDEAS.clear()
    o=[f'# {H1}',f'Archive of the [visual page]({LIVE}).',f'- **Video:** {VIDEO}',MARK,LEAD,mdfilm(),mdcap(f'[[{STRIPCAP[0]}]] {STRIPCAP[1]}') if STRIP else '','## '+OVERTITLE,
     '\n'.join(f'{i}. **[{t}](#{slug(next(c for c in C if c["id"]==k)["title"])}):** {x}' for i,(k,t,x) in enumerate(STEPS,1)),
     '## Contents','\n'.join([f'- [{c["title"]}](#{slug(c["title"])}) ({c["a"]} to {c["b"]})' for c in C]+[f'- [{t}](#{slug(t)})' for _,t in REF]),f'All {len(FR)} slides are on the visual page; this archive shows the main ones.']
    ids={c['id']:slug(c['title']) for c in C}
    for c in C:
        o.append('## '+c['title']); o.append((f'**{STEPWORD} {c["step"]} of {len(STEPS)}** · ' if c['step'] else '')+f'[Watch {c["a"]} to {c["b"]}]({YT}&t={sec(c["a"])}s)')
        if c['open']: o.append(mdfig(c['open']))
        CUR[0]=c
        for k,x in c['k']: o.append(re.sub(r'\]\(#(\w+)\)',lambda m:f'](#{ids[m[1]]})',block(k,x)[1]))
    R=dict(REF)
    o+=['## '+R['ideas'],'\n'.join(f'- [{t}](#{slug("Taking it further: "+t)}) ({pnl(c)})' for t,c in IDEAS)]
    o+=['## '+R['fixes'],mdtab(['When','What you see','Why it happens','What fixed it'],[[f'[[{a}]]',b,c,d] for a,b,c,d in FIXES]),'## '+R['prompts']]+[mdprompt(k) for k in PROMPTS]
    o+=['## '+R['checklist']]+[f'**{t}**\n\n'+'\n'.join(f'- [ ] {l}' for l in L) for t,L in CHECKS]
    o+=['## '+R['glossary'],mdtab(['Term','Meaning'],[[f'**{a}**',b] for a,b in GLOSS]),'## '+R['transcript']]
    for c in C:
        L=[(t,s) for t,s in T if sec(c['a'])<=round(t)<sec(c['b']) or (c is C[-1] and t>=sec(c['b']))]
        o.append(f'<details><summary><b>{c["nav"]}</b> ({c["a"]} to {c["b"]})</summary>\n\n'+'\n'.join(f'- [{clock(t)}]({YT}&t={int(t)}s) {s}' for t,s in L)+'\n\n</details>')
    o+=['## '+R['sources'],'\n'.join('- '+x for x in SRC)]
    return '\n\n'.join(x for x in o if x)+'\n'
def slug(t): return re.sub(r'\s','-',re.sub(r'[^\w\s-]','',t.lower()).strip())
if __name__=='__main__':
    h=levels(page()); open(OUT+'index.html','w',newline='\n').write(h); m=md(); open(OUT+'README.md','w',newline='\n').write(m)
    txt=html.unescape(re.sub(r'<[^>]+>',' ',re.sub(r'<(script|style).*?</\1>','',h,flags=re.S)))
    notes=' '.join(html.unescape(re.sub(r'<[^>]+>',' ',block(k,x)[0])) for c in C for k,x in c['k'])
    print('page words',len(txt.split()),'| chapter words',len(notes.split()),'| imgs',h.count('<img'),'| prompts',len(PROMPTS),'| checks',sum(len(l) for _,l in CHECKS),'| terms',len(GLOSS),'| transcript lines',len(T),'| md',len(m))
