{
const root=document.documentElement,{vid:VID,key:KEY,title:TITLE,top:TOP}=root.dataset;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const load=k=>{try{return localStorage.getItem(KEY+'-'+k)}catch(e){return null}};
const save=(k,v)=>{try{localStorage.setItem(KEY+'-'+k,v)}catch(e){}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const ytUrl=t=>`https://www.youtube.com/watch?v=${VID}&t=${Math.floor(t)}s`;

/* ---------- contents: part of the page on the left, the right or both sides; a drawer on small screens; or opened from the side whose rail you point at, on top of the notes or beside them */
const toc=$('#toc'),tocbtn=$('#tocbtn'),tochide=$('#tochide'),wide=matchMedia('(min-width:680px)'),one=(v,L)=>L.includes(v)?v:L[0];
let asked=load('toc')!==null,tocW=+load('tocw')||264,peeking=false,home0=null,closeT=0,shut=false,toc2=null,links2=[],side=one(load('side'),['left','right','both']),onHover=one(load('hover'),['over','room','off']);
const isPinned=()=>wide.matches&&root.classList.contains('pin');
/* two panels only where the notes keep enough room between them */
const roomy=()=>innerWidth-2*toc.offsetWidth>=640,two=()=>isPinned()&&side==='both'&&roomy();
const press=(k,v)=>{for(const b of $$(`[data-${k}]`,toc))b.setAttribute('aria-pressed',b.dataset[k]===v)};
const dress=()=>{if(!asked)root.classList.toggle('pin',innerWidth>=1100);const w=wide.matches?Math.min(tocW,Math.round(innerWidth*.38)):tocW;root.style.setProperty('--tocw',w+'px');$('#tocgrip').setAttribute('aria-valuenow',w);$('#tocgrip').setAttribute('aria-valuetext',w+' pixels');
 const on=isPinned(),t=two();if(on)root.classList.toggle('right',side==='right');root.classList.toggle('both',t);if(t&&!toc2)mirror();if(toc2)toc2.hidden=!t;
 /* one switch says when they show; below it stands only what belongs to that choice */
 const when=on?'shown':onHover==='off'?'hidden':'hover';const tight2=wide.matches&&!roomy();press('when',when);press('side',tight2&&side==='both'?(root.classList.contains('right')?'right':'left'):side);$('[data-side=both]',toc).disabled=tight2;$('.ln.b',toc).classList.toggle('say',tight2&&when==='shown');press('how',onHover);for(const b of $$('[data-when=shown],[data-how=room]',toc))b.disabled=!wide.matches;$('.seg.sd',toc).hidden=when!=='shown';$('.seg.hv',toc).hidden=when!=='hover'};
/* the second panel is a copy of the first, without the settings */
const mirror=()=>{toc2=document.createElement('nav');toc2.id='toc2';toc2.setAttribute('aria-label','Contents, right side');toc2.innerHTML='<div class="tochead"><a href="#top"></a><button type="button">Hide</button></div><div class="grip" aria-hidden="true"></div>';
 $('a',toc2).textContent=$('.tochead a',toc).textContent;$('.tochead',toc2).after($('.toclist',toc).cloneNode(true));toc.after(toc2);links2=$$('.toclist a',toc2);
 $('button',toc2).onclick=()=>pin(true,'left');drag($('.grip',toc2),()=>ev=>setW(innerWidth-ev.clientX))};
const openToc=(s,peek)=>{clearTimeout(closeT);closeT=0;const r=s==='right',room=!!peek&&onHover==='room'&&wide.matches;
 const go=()=>{/* put it behind the right edge first, unseen, or it would slide in across the page from the other side */
  if(root.classList.contains('right')!==r){toc.style.transition='none';root.classList.remove('open');root.classList.toggle('right',r);toc.offsetWidth;toc.style.transition=''}
  root.classList.add('open');root.classList.toggle('push',room)};
 const y=scrollY,was=root.classList.contains('push');room||was?steady(go):go();if(room&&!was)home0=[y,scrollY];peeking=!!peek;dress();if(room||was)place();tocbtn.setAttribute('aria-expanded','true')};
const backToBtn=()=>tocbtn.focus({preventScroll:true});
const closeToc=(back=true)=>{const had=toc.contains(document.activeElement),go=()=>root.classList.remove('open','push');clearTimeout(closeT);closeT=0;if(!root.classList.contains('push'))go();else if(home0&&Math.abs(scrollY-home0[1])<2){go();scrollTo(0,home0[0])}else steady(go);home0=null;peeking=false;dress();place();tocbtn.setAttribute('aria-expanded','false');if(back&&had)backToBtn()};
/* the panel stays visibility:hidden until its slide has begun, and can't take focus before then */
const enter=(n=0)=>{if(!root.classList.contains('open')||n&&document.activeElement?.tagName==='IFRAME')return;const a=$('a',toc);a.focus({preventScroll:true});if(document.activeElement!==a&&n<20)requestAnimationFrame(()=>enter(n+1))};
/* a press outside moves focus by itself; only if it landed on nothing, hand it back */
const ifLost=f=>addEventListener('click',()=>{if(document.activeElement===document.body)f()},{once:true});
/* part of the page or not, and on which side. What you were reading stays where it was */
const pin=(on,s)=>{asked=true;const had=toc.contains(document.activeElement);if(s)save('side',side=s);clearTimeout(closeT);closeT=0;
 steady(()=>{root.classList.remove('open','push');peeking=false;root.classList.toggle('pin',on);dress()});tocbtn.setAttribute('aria-expanded','false');if(!on&&had)backToBtn();save('toc',on?'on':'off');refit()};
tocbtn.onclick=()=>{if(wide.matches&&(asked||innerWidth>=1100))return pin(true);root.classList.contains('open')?closeToc():(openToc('left'),enter())};
/* with two panels, hiding one leaves the other */
tochide.onclick=()=>two()?pin(true,'right'):isPinned()?(pin(false),tocbtn.focus()):closeToc();
for(const b of $$('[data-side]',toc))b.onclick=()=>pin(true,b.dataset.side);
const setHover=v=>{save('hover',onHover=v);if(v!=='off')save('how',v);dress()},here=()=>root.classList.contains('right')?'right':'left';
for(const b of $$('[data-how]',toc))b.onclick=()=>{setHover(b.dataset.how);if(peeking)openToc(here(),true)};
/* shown: they stay where they are now. On hover: they are open until you leave them. Hidden: only the Contents button brings them back */
for(const b of $$('[data-when]',toc))b.onclick=()=>{const v=b.dataset.when,s=here(),was=isPinned();
 if(v==='shown'){if(!was)pin(true,root.classList.contains('open')?s:undefined)}
 else if(v==='hover'){if(onHover==='off')setHover(one(load('how'),['over','room']));if(was){pin(false);openToc(s,true);b.focus({preventScroll:true})}}
 else{setHover('off');was?pin(false):closeToc()}};
{const ly=$('#ly');ly.open=load('ly')==='on';ly.ontoggle=()=>save('ly',ly.open?'on':'off')}
/* the rails sit beside the notes. Next to a docked video its resize handle is close by, so there only the thin strip at the screen's edge opens contents */
const rails=$$('.rail'),strips=[...rails,...$$('.edge')];let wakeT=0;
const opens=t=>{const e=t.closest('.rail,.edge');return e&&(e.classList.contains('edge')||!$('#dock').classList.contains('m-'+e.dataset.side))};
for(const e of strips){e.addEventListener('pointerenter',ev=>{clearTimeout(wakeT);if(ev.pointerType==='mouse'&&opens(e))wakeT=setTimeout(()=>{if(onHover!=='off'&&!isPinned()&&(peeking||!root.classList.contains('open')))openToc(e.dataset.side,true)},110)});e.addEventListener('pointerleave',()=>clearTimeout(wakeT))}
const setRail=s=>{if(!['none','left','right','both'].includes(s))s='both';/* without a rail the screen's edges still open contents */for(const e of strips){const only=s==='none',edge=e.classList.contains('edge');e.hidden=only?!edge:s!=='both'&&e.dataset.side!==s;if(edge)e.classList.toggle('alone',only)}for(const b of $$('[data-rail]'))b.setAttribute('aria-pressed',b.dataset.rail===s);return s};
setRail(load('rail'));for(const b of $$('[data-rail]'))b.onclick=()=>{save('rail',setRail(b.dataset.rail));measure()};
/* a panel opened by hovering closes once the mouse is clearly away, whether or not it ever got inside */
const stay=()=>{clearTimeout(closeT);closeT=0},leave=()=>{if(peeking&&!closeT)closeT=setTimeout(()=>{closeT=0;if(peeking&&!root.classList.contains('moving'))closeToc()},300)};
const track=e=>{if(!peeking||e.pointerType!=='mouse')return;const x=e.clientX,l=toc.offsetLeft,d=Math.max(l-x,x-l-toc.offsetWidth);
 /* the video's frame swallows later moves, so entering it anywhere outside the panel counts */
 root.classList.contains('moving')||opens(e.target)||d<=(e.target.tagName==='IFRAME'?0:24)?stay():leave()};
document.addEventListener('pointermove',track);document.addEventListener('pointerover',track);root.addEventListener('pointerleave',leave);
toc.addEventListener('click',e=>{if(e.target.closest('a')&&!isPinned())closeToc(false)});
document.addEventListener('pointerdown',e=>{shut=root.classList.contains('open')&&!isPinned()&&!e.target.closest('#toc,#tocbtn');if(shut){const had=toc.contains(document.activeElement);closeToc(false);if(had)ifLost(backToBtn)}});
wide.addEventListener('change',()=>{closeToc();place()});addEventListener('resize',()=>dress());
const setW=w=>{w=clamp(Math.round(w),220,460);save('tocw',tocW=w);dress();place()};
const drag=(el,move,end)=>el.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button,a'))return;e.preventDefault();el.setPointerCapture(e.pointerId);root.classList.add('moving');const m=move(e),up=()=>{root.classList.remove('moving');el.removeEventListener('pointermove',m);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);end&&end()};el.addEventListener('pointermove',m);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)});
const grip=$('#tocgrip');
drag(grip,()=>ev=>setW(root.classList.contains('right')?innerWidth-ev.clientX:ev.clientX));
grip.addEventListener('keydown',e=>{const d={ArrowLeft:-20,ArrowRight:20}[e.key];if(d){e.preventDefault();setW(toc.offsetWidth+(root.classList.contains('right')?-d:d))}});
dress();

/* ---------- where am I */
const links=$$('.toclist a',toc),marks=(i,f)=>{for(const L of [links,links2])if(L[i])f(L[i])},secs=links.map(a=>$(a.getAttribute('href'))),where=$('#where');
/* the rail is the whole page from top to bottom: a dot for each part, filled in as far as you have read. Dots of short parts are kept apart, so places on the rail and in the page are matched dot by dot */
for(const r of rails)r.innerHTML='<i></i>'+links.map((a,i)=>`<span data-i="${i}"${$('time',a)?'':' class="ref"'} data-n="${$('span',a).textContent}"></span>`).join('');
const dots=rails.map(r=>$$('span',r)),far=()=>Math.max(1,root.scrollHeight-innerHeight);let inPage=[0,1],onRail=[0,1];
const match=(x,a,b)=>{let i=1;while(i<a.length-1&&a[i]<x)i++;const d=a[i]-a[i-1];return b[i-1]+(d?clamp((x-a[i-1])/d,0,1):1)*(b[i]-b[i-1])};
const measure=()=>{const h=(rails.find(r=>!r.hidden)||{offsetHeight:innerHeight-90}).offsetHeight,gap=Math.min(12,h/(secs.length+1)),m=far(),at=secs.map(s=>clamp((s.getBoundingClientRect().top+scrollY-innerHeight*.35)/m,0,1)),y=at.map(v=>v*h);
 for(let i=1;i<y.length;i++)y[i]=Math.max(y[i],y[i-1]+gap);for(let i=y.length-1,b=h;i>=0;i--,b-=gap)y[i]=Math.min(y[i],b);
 inPage=[0,...at,1];onRail=[0,...y,h];for(const d of dots)d.forEach((b,i)=>b.style.top=y[i]+'px');fill()};
const fill=()=>{const h=onRail.at(-1),y=match(clamp(scrollY/far(),0,1),inPage,onRail);for(const r of rails)r.firstChild.style.transform=`scaleY(${y/h})`};
/* a press that has just closed contents does nothing more */
for(const r of rails)r.onclick=e=>{clearTimeout(wakeT);if(shut)return;if(!matchMedia('(hover:hover)').matches)return openToc(r.dataset.side);const b=e.target.closest('span');b?secs[b.dataset.i].scrollIntoView():scrollTo(0,far()*match(e.clientY-r.getBoundingClientRect().top,onRail,inPage))};
let cur=-1,tick=0;
const spot=()=>{tick=0;let n=-1;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.35)n=i});
 fill();
 if(n===cur)return;marks(cur,a=>a.removeAttribute('aria-current'));cur=n;for(const d of dots)d.forEach((b,i)=>{b.classList.toggle('on',i===n);b.classList.toggle('past',i<n)});const a=links[n];
 where.textContent=a?$('span',a).textContent:'';marks(n,a=>{a.setAttribute('aria-current','true');const L=a.closest('.toclist'),r=a.getBoundingClientRect(),b=L.getBoundingClientRect();if(r.top<b.top||r.bottom>b.bottom)L.scrollTop+=r.top-b.top-b.height/2})};
addEventListener('scroll',()=>{tick=tick||requestAnimationFrame(spot)},{passive:true});addEventListener('resize',()=>{measure();spot()});new ResizeObserver(measure).observe($('main'));measure();spot();

/* ---------- copy */
const card=e=>e.closest('.prompt,.pf');
const title=p=>{const h=$('summary,h3,h4',p).cloneNode(true);$('.pm',h)?.remove();return h.textContent.trim()};
const copy=async(b,text)=>{const was=b.dataset.w||(b.dataset.w=b.textContent);try{await navigator.clipboard.writeText(text);b.textContent='Copied'}catch(e){const p=card(b);if(p){const d=$('details',p);if(d)d.open=true;const r=document.createRange();r.selectNodeContents($('.px',p));const s=getSelection();s.removeAllRanges();s.addRange(r)}b.textContent=p?'Selected':'Not allowed'}clearTimeout(b.tm);b.tm=setTimeout(()=>b.textContent=was,1800)};
for(const b of $$('.copy'))b.onclick=()=>copy(b,$('.px',card(b)).textContent);
$('#copyall').onclick=e=>copy(e.currentTarget,$$('.plist .pf,.plist .prompt').filter(p=>p.dataset.mine?p.dataset.mine==='0':!$('.mine',p)).map(p=>title(p)+'\n'+$('.px',p).textContent).join('\n\n'));

/* ---------- checklist */
const boxes=$$('.checks input');let done={};try{done=JSON.parse(load('checks'))||{}}catch(e){}
const count=()=>$('#cnt').textContent=`${boxes.filter(b=>b.checked).length} of ${boxes.length} done`;
for(const b of boxes){const k=b.nextElementSibling.textContent;b.checked=!!done[k];b.onchange=()=>{b.checked?done[k]=1:delete done[k];save('checks',JSON.stringify(done));count()}}
$('#reset').onclick=()=>{done={};boxes.forEach(b=>b.checked=false);save('checks','{}');count()};count();

/* ---------- the preview window: any picture or slide, large. Zoom, pan, scrub along the strip, or see them all */
const lb=$('#lb'),lbi=$('#lbi'),lbs=$('#lbs'),lbt=$('#lbt'),film=$('#film'),trk=$('#trk'),sbar=$('#sbar'),wall=$('#wall'),behind=()=>$$('main,#bar,#toc,#toc2,.rail,.edge,.wd');
const pic=(el,im,big,cap,t)=>{const s=el.closest('section'),src=im.src;return {el,src,big,cap,t,tiny:src.startsWith('data:')?src:src.replace('/frames/','/').replace('/img/','/img/t/'),r:im.getAttribute('width')/im.getAttribute('height'),part:s?$(`.toclist a[href="#${s.id}"] span`).textContent:TOP}};
/* the six small ones at the top are the six at the end, so they count once */
const pics=$$('main a.shot:not(.again)').map(a=>pic(a,$('img',a),a.href,a.dataset.cap,+a.dataset.at));
const slides=$$('.gal button').map(b=>pic(b,$('img',b),$('img',b).src.replace('/frames/','/big/'),$('span',b).textContent,+b.dataset.t));
let list=null,at=0,pull=null,looked=false,opener=null,openedAt=0,loadT=0;

/* zoom 1 fits the window. zx and zy are how far the picture's middle has been moved */
const MOST=5;let z=1,zx=0,zy=0;
const size=()=>{const it=list[at],W=lbs.clientWidth,H=lbs.clientHeight,w=Math.min(W,H*it.r);return [W,H,w,w/it.r]};
const draw=()=>{const [W,H,w,h]=size(),mx=Math.max(0,(w*z-W)/2),my=Math.max(0,(h*z-H)/2);zx=clamp(zx,-mx,mx);zy=clamp(zy,-my,my);
 lbi.style.transform=z===1?'':`translate(${zx}px,${zy}px) scale(${z})`;lbs.classList.toggle('zoomed',z>1);$('#zv').textContent=z===1?'Fit':(z<10?z.toFixed(1):z)+'×';$('#zr').value=Math.log(z)/Math.log(MOST)*100;$('#zo').disabled=z===1;$('#zi').disabled=z===MOST};
/* the point x,y (from the middle of the window) stays under the finger or the mouse */
const zoom=(v,x=0,y=0)=>{v=clamp(v,1,MOST);if(v<1.02)v=1;const k=v/z;zx=x-(x-zx)*k;zy=y-(y-zy)*k;z=v;draw()};

/* a small copy at once, the full one when you stop on it, so scrubbing stays quick */
const show=i=>{at=(i+list.length)%list.length;looked=true;const it=list[at],own=$('img',it.el);z=1;zx=zy=0;
 lbi.src=it.full?it.big:own.complete&&own.naturalWidth?it.src:it.tiny;lbi.alt=it.cap;draw();
 clearTimeout(loadT);const get=(p,n)=>{const m=new Image();m.onload=()=>{p.full=true;if(n)n(p.big)};m.onerror=()=>n&&n(p.src);m.src=p.big};
 if(!it.full)loadT=setTimeout(()=>get(it,s=>{if(list[at]===it)lbi.src=s;const nx=list[(at+1)%list.length];if(!nx.full)get(nx)}),110);
 $('#lbc').textContent=it.cap;$('#lbk').innerHTML=`<b>${at+1} of ${list.length}</b> <span></span>`;$('#lbk span').textContent=it.part;
 lbt.href=ytUrl(it.t);lbt.dataset.t=it.t;lbt.textContent='Play from '+clock(it.t);
 $('.cur',trk)?.classList.remove('cur');trk.children[at].classList.add('cur');if(!pull)film.style.setProperty('--at',at);sbar.style.setProperty('--sp',(at+.5)/list.length);sbar.setAttribute('aria-valuenow',at+1);sbar.setAttribute('aria-valuetext',`${at+1} of ${list.length}: ${it.cap}`)};
const use=set=>{if(list===set)return;list=set;at=0;sbar.setAttribute('aria-valuemax',set.length);
 const first=(p,i)=>i&&p.part!==set[i-1].part;trk.replaceChildren(...set.map((p,i)=>{const m=new Image();m.src=p.tiny;m.alt='';m.draggable=false;if(first(p,i))m.className='new';return m}));
 sbar.replaceChildren(...set.flatMap((p,i)=>{if(!first(p,i))return [];const b=document.createElement('b');b.style.left=i/set.length*100+'%';return [b]}),document.createElement('i'))};

/* the gallery: everything at once, part by part */
const tiles=()=>{wall.replaceChildren();const tabs=document.createElement('div');tabs.className='tabs';
 for(const [set,n] of [[pics,'In the notes'],[slides,'Every slide']]){const b=document.createElement('button');b.type='button';b.textContent=`${n} (${set.length})`;b.setAttribute('aria-pressed',set===list);b.onclick=()=>{use(set);tiles();$('.tabs [aria-pressed=true]',wall).focus()};tabs.append(b)}
 wall.append(tabs);let part,box;
 list.forEach((p,i)=>{if(p.part!==part){part=p.part;const h=document.createElement('h3');h.textContent=part;box=document.createElement('div');box.className='tiles';wall.append(h,box)}
  const b=document.createElement('button'),m=new Image();b.type='button';b.className='tile';b.dataset.i=i;b.dataset.t=p.t;b.title=p.cap;b.style.setProperty('--r',p.r);m.loading='lazy';m.src=p.tiny;m.alt=p.cap;b.append(m);box.append(b)});wall.scrollTop=0};
const setWall=on=>{lb.classList.toggle('all',on);$('#lbg').textContent=on?'Back':'Gallery';$('#lbg').hidden=on&&!looked;hideHp();if(!on)return;tiles();$('#lbk').innerHTML='<b>Gallery</b>';const t=looked&&$(`.tile[data-i="${at}"]`,wall);if(t){t.scrollIntoView({block:'center'});t.focus({preventScroll:true})}else $('button',wall).focus({preventScroll:true})};

/* not a modal dialog: the video has to stay usable beside the picture */
const openLb=()=>{opener=document.activeElement;openedAt=performance.now();closeLay();closePv();if(!isPinned())closeToc(false);looked=false;lb.show();root.classList.add('viewing');for(const e of behind())e.inert=true};
const view=(set,el)=>{openLb();use(set);setWall(false);const i=set.findIndex(p=>p.el===el);show(i<0?set.findIndex(p=>p.big===el.href):i);lb.focus()};
const gallery=()=>{if(!lb.open){openLb();use(pics)}setWall(true)};
$('#lbp').onclick=()=>show(at-1);$('#lbn').onclick=()=>show(at+1);$('#lbx').onclick=()=>lb.close();$('#seeall').onclick=gallery;
$('#lbg').onclick=()=>{if(!lb.classList.contains('all'))return gallery();setWall(false);show(at);lb.focus()};
$('#zi').onclick=()=>zoom(z*1.5);$('#zo').onclick=()=>zoom(z/1.5);$('#zv').onclick=()=>zoom(1);$('#zr').oninput=e=>zoom(MOST**(e.target.value/100));

/* wheel or pinch to zoom, drag to move. A press zooms in and out with a mouse; on a touch screen it takes a double tap, and a swipe goes on */
const from=e=>{const r=lbs.getBoundingClientRect();return [e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2]};
lbs.addEventListener('wheel',e=>{e.preventDefault();if(!e.ctrlKey&&Math.abs(e.deltaX)>Math.abs(e.deltaY)){zx-=e.deltaX;return draw()}zoom(z*Math.exp(-e.deltaY*(e.deltaMode?24:1)*(e.ctrlKey?.012:.0022)),...from(e))},{passive:false});
const pts=new Map;let go0=null,moved=false,pinched=false,tapAt=0;
lbs.onpointerdown=e=>{if(e.button)return;e.preventDefault();lb.focus({preventScroll:true});lbs.setPointerCapture(e.pointerId);const p=from(e);pts.set(e.pointerId,p);if(pts.size===1){go0=p;moved=pinched=false}else pinched=true};
lbs.onpointermove=e=>{const o=pts.get(e.pointerId);if(!o)return;const n=from(e);pts.set(e.pointerId,n);
 if(pts.size===2){const q=[...pts].find(([k])=>k!==e.pointerId)[1],d=p=>Math.max(1,Math.hypot(p[0]-q[0],p[1]-q[1]));zx+=(n[0]-o[0])/2;zy+=(n[1]-o[1])/2;return zoom(z*d(n)/d(o),(n[0]+q[0])/2,(n[1]+q[1])/2)}
 if(!moved&&Math.hypot(n[0]-go0[0],n[1]-go0[1])<6)return;moved=true;if(z>1){lbs.classList.add('held');zx+=n[0]-o[0];zy+=n[1]-o[1];draw()}};
lbs.onpointerup=lbs.onpointercancel=e=>{const o=pts.get(e.pointerId);if(!o)return;pts.delete(e.pointerId);lbs.classList.remove('held');if(pts.size||pinched||e.type==='pointercancel')return;const mouse=e.pointerType==='mouse',[,,w,h]=size();
 if(moved){const dx=o[0]-go0[0],dy=o[1]-go0[1];if(z===1&&!mouse&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))show(at+(dx<0?1:-1));return}
 if(z===1&&(Math.abs(o[0])>w/2||Math.abs(o[1])>h/2))return;if(!mouse&&e.timeStamp-tapAt>330){tapAt=e.timeStamp;return}tapAt=0;zoom(z>1?1:2.5,...o)};
new ResizeObserver(()=>{if(lb.open&&looked&&!lb.classList.contains('all'))draw()}).observe(lbs);

/* the line: every picture has its place on it, and dragging along it runs through them */
let scrub=false;const pick=e=>{const r=sbar.getBoundingClientRect(),i=clamp(Math.floor((e.clientX-r.left)/r.width*list.length),0,list.length-1);if(i!==at||!looked)show(i)};
sbar.onpointerdown=e=>{if(e.button)return;e.preventDefault();lb.focus({preventScroll:true});sbar.setPointerCapture(e.pointerId);scrub=true;film.classList.add('quick');pick(e)};sbar.onpointermove=e=>scrub&&pick(e);sbar.onpointerup=sbar.onpointercancel=()=>{scrub=false;film.classList.remove('quick')};
/* the strip: press a small picture to open it, or pull the strip along under the middle */
film.onpointerdown=e=>{if(e.button)return;e.preventDefault();lb.focus({preventScroll:true});film.setPointerCapture(e.pointerId);pull={x:e.clientX,at,on:false,step:$('img:not(.cur)',trk).offsetWidth+4}};
film.onpointermove=e=>{if(!pull)return;const d=e.clientX-pull.x;if(!pull.on&&Math.abs(d)<6)return;pull.on=true;film.classList.add('quick','held');const n=clamp(pull.at-d/pull.step,0,list.length-1);film.style.setProperty('--at',n);if(Math.round(n)!==at)show(Math.round(n))};
film.onpointerup=film.onpointercancel=e=>{if(!pull)return;const was=pull;pull=null;film.classList.remove('quick','held');if(was.on)return film.style.setProperty('--at',at);
 if(e.type==='pointerup'){const i=[...trk.children].findIndex(m=>{const r=m.getBoundingClientRect();return e.clientX>=r.left-2&&e.clientX<=r.right+2});if(i>=0&&i!==at)show(i)}};
/* two fingers sideways, or the wheel, move the strip too */
let rolled=0;film.addEventListener('wheel',e=>{e.preventDefault();rolled+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode?24:1);const n=Math.trunc(rolled/50);if(n){rolled-=n*50;const i=clamp(at+n,0,list.length-1);if(i!==at)show(i)}},{passive:false});

/* hold a side button of the mouse, back or forward, and scroll: one picture for each notch, over the picture and over the strip alike.
   The browser goes back when such a button is let go, so that is stopped after scrolling or a longer hold. A short press stays the browser's own.
   Not every browser says in its scroll events that the button is down, so the press itself is remembered until the button is let go */
const SIDES=8|16,isSide=e=>e.button===3||e.button===4;let thumb=null,small=0;
addEventListener('mousedown',e=>{thumb=isSide(e)&&lb.open?{since:e.timeStamp,used:false,seen:false}:null},true);
/* let go somewhere the page couldn't notice: the next move without the button tells */
addEventListener('mousemove',e=>{if(!thumb)return;if(e.buttons&SIDES)thumb.seen=true;else if(thumb.seen)thumb=null},true);
addEventListener('blur',()=>thumb=null);lb.addEventListener('close',()=>thumb=null);
addEventListener('mouseup',e=>{if(!isSide(e)||!thumb)return;if(thumb.used||e.timeStamp-thumb.since>350)e.preventDefault();thumb=null},true);
lb.addEventListener('wheel',e=>{if(!thumb&&!(e.buttons&SIDES)||lb.classList.contains('all'))return;e.preventDefault();e.stopPropagation();if(thumb)thumb.used=true;
 const v=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode?33:1);
 /* a wheel with notches sends one large step each time, a smooth one many small ones */
 small=Math.abs(v)>=40?v:small+v;if(Math.abs(small)>=40){show(at+Math.sign(small));small=0}},{capture:true,passive:false});

addEventListener('keydown',e=>{if(!lb.open||!lay.hidden||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('#dock')||e.target.id==='zr')return;const k=e.key,d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[k];
 if(lb.classList.contains('all')){const t=e.target.closest('.tile'),n=t&&/Left|Right/.test(k)&&$(`.tile[data-i="${+t.dataset.i+d}"]`,wall);if(n){e.preventDefault();n.focus()}return}
 if(d){e.preventDefault();if(z>1){/Left|Right/.test(k)?zx-=d*90:zy-=d*90;draw()}else if(/Left|Right/.test(k))show(at+d)}
 else if(k==='Home'||k==='End'){e.preventDefault();show(k==='Home'?0:list.length-1)}
 else if(k==='+'||k==='=')zoom(z*1.5);else if(k==='-')zoom(z/1.5);else if(k==='0')zoom(1)});
/* closing goes back to the picture you were looking at */
lb.addEventListener('close',()=>{root.classList.remove('viewing');lb.classList.remove('all');hideHp();clearTimeout(loadT);for(const e of behind())e.inert=false;check();
 if(!looked)return (opener&&opener.isConnected&&opener!==document.body?opener:picbtn).focus({preventScroll:true});
 const b=opener?.classList.contains('again')&&opener.href===list[at].big?opener:list[at].el,d=b.closest('details:not([open])'),o=b.closest('.nopics'),f=d?$('summary',d):o&&list===pics?[$('.ptog',o),picbtn].find(e=>e&&e.getClientRects().length):b;f.focus({preventScroll:true});f.scrollIntoView({block:'nearest'})});

/* pointing at a picture offers its video, in the corner */
const hp=$('#hp');let hot=null;const hideHp=()=>{hp.hidden=true;hot=null};
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||e.target.closest('#hp'))return;const s=e.target.closest('a.shot,.gal button,.tile');if(s===hot)return;hideHp();if(!s||pts.size)return;
 const r=$('img',s).getBoundingClientRect(),y=Math.min(r.bottom,innerHeight-pad.b)-50,top=lb.open?lb.getBoundingClientRect().top+48:pad.t+58;if(y<top||r.width<64)return;
 const t=+(s.dataset.at||s.dataset.t);hot=s;hp.href=ytUrl(t);hp.dataset.t=t;hp.title='Play from '+clock(t);hp.style.left=r.right-50+'px';hp.style.top=y+'px';hp.hidden=false});
addEventListener('scroll',hideHp,{passive:true,capture:true});root.addEventListener('pointerleave',hideHp);

/* ---------- two versions of one picture, with a line you can drag */
for(const r of $$('.bx input'))r.oninput=()=>r.parentNode.style.setProperty('--x',r.value+'%');

/* ---------- pictures on or off: everywhere, or in one part */
const pv=$('#pv'),picbtn=$('#picbtn'),parts=[[$('#top'),'At the top'],...$$('main>section').filter(s=>$('.shot',s)).map(s=>[s,$(`.toclist a[href="#${s.id}"] span`).textContent])];
let off=new Set;try{off=new Set(JSON.parse(load('pics'))||[])}catch(e){}
pv.innerHTML='<button type="button" id="pgal">Open the gallery</button><label class="all"><input type="checkbox" id="pall"> <span>All pictures</span></label><div class="each">'+parts.map(([s,n])=>`<label><input type="checkbox" data-part="${s.id}"> <span>${n}</span></label>`).join('')+'</div><label class="all"><input type="checkbox" id="pgo"> <span>Play buttons by the pictures</span></label>';
for(const [s] of parts){const l=$('header .lab',s);if(!l)continue;const b=document.createElement('button');b.type='button';b.className='ptog';b.innerHTML='<i class="ic pic" aria-hidden="true"></i>';b.onclick=()=>setPics([s.id],off.has(s.id),b);l.append(b)}
const paint=()=>{for(const [s] of parts){const o=off.has(s.id),b=$('.ptog',s);s.classList.toggle('nopics',o);if(b){b.title=(o?'Show':'Hide')+' the pictures of this part';b.setAttribute('aria-label',b.title);b.firstChild.classList.toggle('off',o)}$(`[data-part="${s.id}"]`,pv).checked=!o}
 const all=$('#pall');all.checked=!off.size;all.indeterminate=!!off.size&&off.size<parts.length};
/* what you were reading stays where it was */
const steady=(f,el)=>{const a=el?[el,el.getBoundingClientRect().top]:anchor();f();if(a)scrollBy(0,a[0].getBoundingClientRect().top-a[1])};
const setPics=(ids,on,el)=>steady(()=>{for(const i of ids)on?off.delete(i):off.add(i);paint();save('pics',JSON.stringify([...off]))},el);
const allPics=on=>setPics(parts.map(p=>p[0].id),on);
const pgo=$('#pgo');pgo.checked=load('plays')!=='off';root.classList.toggle('noplay',!pgo.checked);
pgo.onchange=()=>steady(()=>{root.classList.toggle('noplay',!pgo.checked);save('plays',pgo.checked?'on':'off')});
$('#pall').onchange=e=>allPics(e.target.checked);for(const i of $$('[data-part]',pv))i.onchange=()=>setPics([i.dataset.part],i.checked);
$('#pgal').onclick=()=>{closePv();gallery()};
const closePv=()=>{if(pv.hidden)return;const had=pv.contains(document.activeElement);pv.hidden=true;picbtn.setAttribute('aria-expanded','false');if(had)picbtn.focus({preventScroll:true})};
picbtn.onclick=()=>{if(!pv.hidden)return closePv();closeLay();pv.hidden=false;picbtn.setAttribute('aria-expanded','true');const r=picbtn.getBoundingClientRect();pv.style.top=r.bottom+6+'px';pv.style.left=clamp(r.right-pv.offsetWidth,8,innerWidth-pv.offsetWidth-8)+'px';$('#pgal').focus({preventScroll:true})};
document.addEventListener('pointerdown',e=>{if(!pv.hidden&&!e.target.closest('#pv,#picbtn')){closePv();ifLost(()=>picbtn.focus({preventScroll:true}))}});

/* ---------- how wide the notes are: pull either side, or use the slider under the contents. All the way out is edge to edge */
const main=$('main'),sides=$$('.wd'),nw=$('#nw'),LEAST=520;let NW=+load('width')||0;
const room=()=>{const b=getComputedStyle(document.body);return document.body.clientWidth-parseFloat(b.paddingLeft)-parseFloat(b.paddingRight)};
const showW=()=>{const R=room(),r=main.getBoundingClientRect(),p=parseFloat(getComputedStyle($('#overview')).paddingLeft),few=R<760;
 const free=(R-r.width)/2+p-8-(R<1000?14:28),z=clamp(free,12,44);sides[0].style.left=r.left+p-8-z+'px';sides[1].style.left=r.right-p+8+'px';for(const e of sides)e.style.width=z+'px';for(const e of sides)e.hidden=few;nw.parentNode.hidden=few&&!wide.matches;nw.disabled=few;$('#nn').hidden=!few;
 const all=!NW||NW>=R;nw.value=all?100:(NW-LEAST)/(R-LEAST)*100;nw.setAttribute('aria-valuetext',all?'Edge to edge':NW+' pixels')};
const putW=w=>{const R=room();NW=w>=R-8?0:Math.round(clamp(w,LEAST,R));root.style.setProperty('--nw',NW?NW+'px':'100%');showW()};
/* the line you were reading stays where it was, however the page gets longer or shorter around it */
const hold=()=>{const a=anchor();return w=>{putW(w);if(a)scrollBy(0,a[0].getBoundingClientRect().top-a[1])}};
const keepW=()=>save('width',NW);
for(const [i,h] of sides.entries()){drag(h,e=>{const set=hold(),r=main.getBoundingClientRect(),mid=(r.left+r.right)/2,off=i?r.right-e.clientX:e.clientX-r.left;h.classList.add('held');
  return ev=>set(2*((i?ev.clientX-mid:mid-ev.clientX)+off))},()=>{h.classList.remove('held');keepW()});
 h.ondblclick=()=>{hold()(1e5);keepW()}}
let sliding=null,seenT=0;nw.oninput=()=>{sliding=sliding||hold();root.classList.add('sizing');clearTimeout(seenT);seenT=setTimeout(()=>root.classList.remove('sizing'),900);const R=room();sliding(+nw.value>=99?1e5:LEAST+(R-LEAST)*nw.value/100)};nw.onchange=()=>{sliding=null;keepW()};
if(NW)root.style.setProperty('--nw',NW+'px');

/* ---------- transcript search */
const tr=$('#tr'),lines=$$('p[data-s]',tr).map(p=>({p,t:+p.dataset.s,s:$('span',p),text:$('span',p).textContent}));
$('#q').addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase().replace(/'/g,'’');let n=0;
 for(const l of lines){const i=q?l.text.toLowerCase().indexOf(q):-1;l.p.hidden=!!q&&i<0;l.s.textContent=l.text;
  if(i>=0){n++;const m=document.createElement('mark');m.textContent=l.text.slice(i,i+q.length);l.s.replaceChildren(l.text.slice(0,i),m,l.text.slice(i+q.length))}}
 for(const h of $$('h3',tr)){let x=h.nextElementSibling,any=false;while(x&&x.tagName==='P'){any=any||!x.hidden;x=x.nextElementSibling}h.hidden=!any}
 $('#qn').textContent=q?(n===1?'1 line':n+' lines'):''});

/* ---------- video
   YouTube's own embed sits in the page from the start, so its picture and play button are there to click.
   The player is one element that is moved around, never re-inserted, because that would restart the video:
   over a picture in the notes, floating, docked to an edge, or in cinema view.
   Where a page can't hold it (a file on disk, or inside another site), every link simply opens YouTube. */
const canPlay=/^https?:$/.test(location.protocol)&&self===top;
const home=$('#slot'),dock=$('#dock'),stage=$('#stage'),msg=$('#plm'),dktr=$('#dktr'),trb=$('#dktrb'),trs=$('#trs'),lay=$('#lay'),zone=$('#zone'),nowb=$('#now'),laybtn=$('#laybtn');
const MODES=[['page','In the page'],['float','Floating'],['left','Dock left'],['right','Dock right'],['top','Dock top'],['bottom','Dock bottom'],['cinema','Cinema'],['full','Full screen']];
let S={pref:'page',away:'',awayN:'',x:null,y:null,w:320,sw:0,swN:200,bh:0,tr:{dock:1,float:0,cinema:0,phone:0},th:0,tw:0,fh:170,cw:380,ph:170};try{S={...S,...JSON.parse(load('video')||'{}')}}catch(e){}
const keep=()=>save('video',JSON.stringify(S)),vw=()=>root.clientWidth,narrow=()=>vw()-(isPinned()?toc.offsetWidth*(root.classList.contains('both')?2:1):0)<760,minW=()=>Math.min(320,vw()-16);
let P=null,ready=false,state=-1,began=false,want=0,tries=0,api=null,stallT=0,mode='page',auto=false,before='page',lineNow=null,tocNow=null;

const getApi=()=>api=api||new Promise((ok,no)=>{window.onYouTubeIframeAPIReady=()=>ok(window.YT);const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{api=null;no()};document.head.append(s)});
const calm=()=>{clearTimeout(stallT);stallT=0};
const note=t=>{$('#plmt').textContent=t;$('#plo').href=ytUrl(want);msg.hidden=!t;place()};
const arm=()=>{if(stallT)return;stallT=setTimeout(()=>{stallT=0;if(state===1||state===2||state===0)return;if(document.hidden)return arm();note('YouTube hasn’t started the video. If an ad is playing, let it finish. Ad blockers and VPNs can cause this.')},10000)};

/* go: start by itself. Without it the embed waits, showing YouTube's own picture and play button. */
const mount=(t,go)=>{want=t;P=null;ready=began=false;state=-1;calm();msg.hidden=true;
 const f=document.createElement('iframe');f.title='YouTube video: '+TITLE;f.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';f.referrerPolicy='strict-origin-when-cross-origin';f.allowFullscreen=true;
 f.src=`https://www.youtube.com/embed/${VID}?enablejsapi=1&playsinline=1&rel=0&start=${Math.floor(t)}${go?'&autoplay=1':''}&origin=${encodeURIComponent(location.origin)}`;
 /* show the player before it loads: YouTube stalls, and picks a tiny picture, when it starts out hidden or without a size */
 dock.hidden=false;place();stage.replaceChildren(f);if(go)arm();
 getApi().then(YT=>{if(!f.isConnected)return;const mine=g=>e=>{if(f.isConnected)g(e)};const p=new YT.Player(f,{events:{
  onReady:mine(()=>{P=p;ready=true;place();if(go&&state!==1)p.playVideo()}),
  onStateChange:mine(e=>{state=e.data;if(state===1){began=true;tries=0;calm();msg.hidden=true}else if(state===-1||state===3)arm();else calm();ui();check()}),
  onAutoplayBlocked:mine(()=>{calm();note('Your browser wants the first play to come from the video itself. Press its play button once.')}),
  /* YouTube sometimes refuses at first. Try once more, then leave its own play button at the right moment. */
  onError:mine(()=>{calm();if(began)return note('YouTube stopped the video.');tries++;
   if(tries===1)mount(want,true);else if(tries===2){mount(want,false);note('YouTube didn’t start it by itself. Press the play button on the video.')}else note('YouTube won’t play the video here right now.')})}})}).catch(()=>{if(go)note('YouTube couldn’t load here.')})};

const play=t=>{want=t;msg.hidden=true;
 if(mode==='page'){if(S.pref!=='page')setMode(S.pref);else if(lb.open||seen()<.3)setMode(away(),true)}
 if(ready&&began){P.seekTo(t,true);P.playVideo()}else{tries=0;mount(t,true)}
 place();ui();label(t)};
const toggle=()=>{if(!ready||!began)play(want);else state===1?P.pauseVideo():P.playVideo()};
$('#plr').onclick=()=>{tries=0;mount(want,true)};

/* a picture opens large; a time or a play button starts the video, and the picture stays */
document.addEventListener('click',e=>{/* the press that opened the window is not a press outside it */
 if(lb.open&&e.timeStamp>openedAt&&!e.composedPath().some(n=>n.matches?.('#lb,#dock,#lay,#hp'))){e.preventDefault();return lb.close()}
 const w=e.target.closest('.tile');if(w){setWall(false);show(+w.dataset.i);return lb.focus()}
 const g=e.target.closest('.gal button');if(g)return view(slides,g);if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 const s=e.target.closest('a.shot');if(s){e.preventDefault();return view(pics,s)}
 const a=e.target.closest('a[data-t]');if(!a||!canPlay)return;e.preventDefault();if(a.closest('#slot')&&mode!=='page')setMode('page',true);play(+a.dataset.t)});

/* ---------- where the video sits */
const away=()=>(narrow()?S.awayN:S.away)||(narrow()?'top':vw()>=1280?'right':'float');
const pad={l:0,r:0,t:0,b:0};
const seen=()=>{const r=home.getBoundingClientRect(),a=Math.max(r.top,pad.t+54),b=Math.min(r.bottom,innerHeight-pad.b);return r.height?Math.max(0,b-a)/r.height:0};
/* the first line you can see, so a change of layout can put it back where it was */
const anchor=()=>{const top=pad.t+58;for(const e of $$('main p,main h2,main h3,main h4,main li,main tr')){const r=e.getBoundingClientRect();if(!e.closest('figure')&&e.checkVisibility?.()!==false&&r.height&&r.top>=top&&r.top<innerHeight)return [e,r.top]}return null};
const inset=k=>parseFloat(getComputedStyle(root).getPropertyValue(k))||0;
const place=()=>{if(dock.hidden)return;const st=dock.style,w=vw(),h=innerHeight,left=inset('--tp'),right=inset('--tq'),n=narrow();const p={l:0,r:0,t:0,b:0};
 st.left=st.top=st.right=st.bottom=st.width='';stage.style.cssText='';const on=hasTr(),bar=$('.dkbar').offsetHeight;for(const [k,v] of [['--fh',n?S.ph:S.fh],['--cw',S.cw]])st.setProperty(k,v+'px');
 if(mode==='page'){const r=home.getBoundingClientRect();st.left=r.left+scrollX+'px';st.top=r.top+scrollY+'px';st.width=r.width+'px';stage.style.height=r.height+'px'}
 else if(mode==='float'){const fw=n&&S.x==null?w-left-right-16:clamp(S.w,minW(),w-16);st.width=fw+'px';root.style.setProperty('--fw',fw+'px');if(S.x!=null){st.left=clamp(S.x,8,Math.max(8,w-fw-8))+'px';st.top=clamp(S.y,8,Math.max(8,h-dock.offsetHeight-8))+'px'}else if(n){st.left=8+left+'px';st.bottom='8px'}else{st.right=30+right+'px';st.bottom='16px'}}
 else if(mode==='left'||mode==='right'){const d=n?clamp(S.swN,200,(w-left-right)*.62):clamp(S.sw||clamp(Math.round(w*.26),320,460),300,Math.max(300,w-left-right-400));/* 200 is the video itself, the smallest YouTube allows; the dock's border comes on top */
  const dw=n?d+dock.offsetWidth-dock.clientWidth:d;st.width=dw+'px';p[mode[0]]=dw;if(on&&S.th)stage.style.height=clamp(S.th,200,Math.max(200,h-bar-90))+'px';st[mode]=(mode==='left'?left:right)+'px'}
 else if(mode==='top'||mode==='bottom'){const full=w-left-right,d=clamp(S.bh||(n?full*9/16:300),200,h*(n?.5:.62));st.left=left+'px';st.right=right+'px';stage.style.height=d+'px';if(on&&!n&&S.tw)stage.style.cssText+=`;aspect-ratio:auto;max-width:none;width:${clamp(S.tw,200,Math.max(200,full-220))}px`;st[mode]='0';p[mode[0]]=dock.offsetHeight}
 for(const k in p)if(p[k]!==pad[k]){pad[k]=p[k];root.style.setProperty('--d'+k,p[k]+'px')}if(p.l||p.r)tell($('#dkrs'),p.l||p.r,w,true);else if(p.t||p.b)tell($('#dkrs'),p.t||p.b,h);trsAt();if(mode==='float')root.style.setProperty('--fg',dock.offsetHeight+'px')};
/* the transcript by the video: on or off for docked, floating and cinema, each remembered. Beside a side dock on a phone there is no room for it */
const kind=()=>narrow()?'phone':mode==='float'||mode==='cinema'?mode:'dock',tight=()=>narrow()&&(mode==='left'||mode==='right'),hasTr=()=>mode!=='page'&&!tight()&&!!S.tr[kind()];
const fit=()=>{const on=hasTr();root.classList.toggle('slim',tight());dock.classList.toggle('withtext',on);dktr.hidden=!on;trb.hidden=tight();trb.setAttribute('aria-pressed',on);if(on)fillLines()};
const setTr=on=>{S.tr={...S.tr,[kind()]:on?1:0};keep();steady(()=>{fit();place();place()});if(lineNow)follow(true)};
/* what a handle says of itself: its share in percent, and whether it is an upright or a flat edge */
const tell=(el,part,all,upright)=>{el.setAttribute('aria-valuenow',Math.round(100*part/Math.max(1,all)));el.setAttribute('aria-orientation',upright?'vertical':'horizontal')};
/* the edge between the two. It lies on the transcript's side, never on YouTube's picture */
const trsAt=()=>{const on=hasTr()&&(!narrow()||mode==='float'),t=trs.style;trs.hidden=!on;if(!on)return;const col=mode==='top'||mode==='bottom'||mode==='cinema';trs.className=col?'col':'';tell(trs,col?dktr.offsetWidth:dktr.offsetHeight,col?dock.clientWidth:dock.clientHeight,col);
 t.cssText=mode==='cinema'?`left:${dktr.offsetLeft-6}px;top:${dktr.offsetTop}px;width:12px;height:${dktr.offsetHeight}px`:col?`left:${stage.offsetLeft+stage.offsetWidth}px;top:${stage.offsetTop}px;width:10px;height:${stage.offsetHeight}px`:`left:0;right:0;top:${stage.offsetTop+stage.offsetHeight}px;height:10px`};
/* close to the video's own shape it snaps to it, so no black bars are left */
const sizeTr=(x,y)=>{const s=stage.getBoundingClientRect(),snap=(v,own)=>Math.abs(v-own)<14?0:Math.round(v);
 if(mode==='float'){const r=dock.getBoundingClientRect(),v=Math.round(clamp(r.bottom-1-y,80,Math.max(80,r.bottom-9-s.height-$('.dkbar').offsetHeight)));if(S.x!=null)S.y=r.bottom-(r.height+v-dktr.offsetHeight);S[narrow()?'ph':'fh']=v}
 else if(mode==='cinema')S.cw=Math.round(clamp(innerWidth-x,240,Math.max(240,innerWidth-420)));
 else if(mode==='top'||mode==='bottom')S.tw=snap(clamp(x-s.left,200,Math.max(200,dock.clientWidth-220)),s.height*16/9);
 else S.th=snap(clamp(y-s.top,200,Math.max(200,innerHeight-$('.dkbar').offsetHeight-90)),Math.max(200,s.width*9/16));place()};
/* a side panel comes in from its own side. Not before the player is ready: YouTube stalls when it loads out of sight */
const slideIn=m=>{const from={left:'-100%,0',right:'100%,0',top:'0,-100%',bottom:'0,100%'}[m];if(from&&ready&&!matchMedia('(prefers-reduced-motion:reduce)').matches)dock.animate([{transform:`translate(${from})`},{transform:'none'}],{duration:160,easing:'ease-out'})};
const setMode=(m,isAuto)=>{closeLay();if(lb.open&&m==='page')lb.close();if(m==='full'){const go=()=>stage.requestFullscreen&&stage.requestFullscreen().catch(()=>setMode('cinema'));return stage.requestFullscreen?go():setMode('cinema')}
 if(m==='cinema'&&mode!=='cinema')before=mode;
 const a=mode==='float'&&m==='page'||mode==='page'&&m==='float'?null:anchor();
 if(m!==mode)slideIn(m);mode=m;auto=!!isAuto;if(!isAuto&&m!=='cinema'){S.pref=m;if(m!=='page')narrow()?S.awayN=m:S.away=m;keep()}
 dock.className='m-'+m+(narrow()?' n':'');root.classList.toggle('docked',m!=='page');root.classList.toggle('corner',m==='float'&&S.x==null);root.classList.toggle('dim',m==='cinema');fit();
 /* the button for layouts shows the one in use; in cinema the other one leads out of it */
 for(const b of [laybtn,$('#dklay')])$('.ic',b).className='ic '+m;{const b=$('#dkback'),c=m==='cinema';$('.w',b).textContent=c?'Leave cinema':'To its place';b.title=c?'Leave cinema':'To its place at the top of the page';b.setAttribute('aria-label',b.title)}
 place();place();if(a)scrollBy(0,a[0].getBoundingClientRect().top-Math.max(a[1],pad.t+70));ui();if(lineNow)follow(true)};
/* scrolled away while it plays: move beside the notes, and return when its place is back in view */
const check=()=>{if(dock.hidden||lb.open)return;if(mode==='page'&&(state===1||state===3&&began)&&seen()<.3)setMode(away(),true);else if(auto&&mode!=='page'&&mode!=='cinema'&&seen()>.55)setMode('page',true)};
let ct=0;addEventListener('scroll',()=>{ct=ct||requestAnimationFrame(()=>{ct=0;check()})},{passive:true});
const refit=()=>{dock.classList.toggle('n',narrow());fit();place()};
addEventListener('resize',()=>{refit();closeLay()});
{const o=new ResizeObserver(()=>{showW();place()});o.observe(main);o.observe(document.body)}
/* its place is far from what you are reading, so there is a way back. It goes once you are there again */
const ret=$('#ret');let leftAt=null;const isBack=()=>{if(ret.hidden)return;const y=leftAt[0].getBoundingClientRect().top;if(y>-300&&y<innerHeight)ret.hidden=true};
ret.onclick=()=>{ret.hidden=true;scrollBy(0,leftAt[0].getBoundingClientRect().top-leftAt[1])};addEventListener('scroll',isBack,{passive:true});
const goHome=()=>{const a=anchor();setMode('page');if(seen()<.6){home.scrollIntoView({block:'center'});if(a){leftAt=a;ret.hidden=false;requestAnimationFrame(isBack)}}};
$('#dkback').onclick=()=>mode==='cinema'?setMode(before==='cinema'?'page':before,before!=='page'&&S.pref==='page'):goHome();
$('#dkx').onclick=()=>{if(ready&&state===1)P.pauseVideo();S.pref='page';keep();setMode('page',true)};
$('#dkplay').onclick=nowb.onclick=toggle;

/* layout menu, shared by the top bar and the player's own bar */
lay.innerHTML='<div role="radiogroup" aria-label="Where the video sits">'+MODES.map(([k,n])=>`<button type="button" role="radio" data-m="${k}"><i class="ic ${k}"></i>${n}</button>`).join('')+'</div><p>Drag the video by its bar, and drop it at a screen edge to dock it there.</p><p class="kt">Keys: K play or pause, J and L ten seconds back or on. All keys, and their switch, are under Page layout in the contents.</p><label class="lt" for="ltr"><input type="checkbox" id="ltr"> <span>Transcript by the video</span></label>';
const keys=$('#keys'),dklay=$('#dklay');keys.checked=load('keys')!=='off';keys.onchange=()=>save('keys',keys.checked?'on':'off');
let layFrom=null;
/* cinema covers the top bar, and some layouts hide one of the two buttons */
const shown=e=>e&&e.getClientRects().length&&(mode!=='cinema'||dock.contains(e));
const layBack=()=>[layFrom,laybtn,dklay].find(shown)?.focus({preventScroll:true});
const closeLay=()=>{if(lay.hidden)return;const had=lay.contains(document.activeElement);lay.hidden=true;layFrom.setAttribute('aria-expanded','false');if(had)layBack()};
const openLay=b=>{if(!lay.hidden&&layFrom===b)return closeLay();closeLay();closePv();layFrom=b;lay.hidden=false;b.setAttribute('aria-expanded','true');for(const x of $$('button',lay))x.setAttribute('aria-checked',x.dataset.m===mode);$('#ltr').checked=!!S.tr[kind()];$('#ltr').disabled=mode==='page';$('.lt span',lay).textContent='Transcript by the video'+(mode==='page'?', once it leaves the page':'');$('.lt',lay).hidden=tight();const r=b.getBoundingClientRect(),w=lay.offsetWidth,h=lay.offsetHeight;lay.style.left=clamp(r.right-w,8,innerWidth-w-8)+'px';lay.style.top=clamp(r.bottom+6+h>innerHeight?r.top-h-6:r.bottom+6,8,Math.max(8,innerHeight-h-8))+'px';$('[aria-checked=true]',lay)?.focus({preventScroll:true})};
laybtn.onclick=()=>openLay(laybtn);dklay.onclick=()=>openLay(dklay);
lay.onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;const m=b.dataset.m;closeLay();dock.hidden=false;if(!stage.firstChild)mount(want,false);m==='page'?goHome():setMode(m);layBack()};
lay.addEventListener('keydown',e=>{const a=$$('button,input:not(:disabled)',lay),i=a.indexOf(document.activeElement),j={ArrowDown:i+1,ArrowRight:i+1,ArrowUp:i-1,ArrowLeft:i-1,Home:0,End:-1}[e.key];if(j!==undefined){e.preventDefault();a.at(j%a.length).focus()}});
document.addEventListener('pointerdown',e=>{if(!lay.hidden&&!e.target.closest('#lay,#laybtn,#dklay')){closeLay();ifLost(layBack)}});
/* a press on the video never reaches this page, but it takes the focus. Firefox sends no event for that, so the page also looks for itself */
let onVid=false;const toVid=()=>{const was=onVid;onVid=document.activeElement?.tagName==='IFRAME';if(!onVid||was)return;closeLay();if(root.classList.contains('open')&&!isPinned())closeToc(false)};
document.addEventListener('focusin',e=>{if(e.target.tagName!=='IFRAME')onVid=false});addEventListener('blur',()=>setTimeout(toVid));setInterval(toVid,200);

/* move by the bar (drop at an edge to dock), resize from corners or the inner edge */
const edgeAt=e=>e.clientX<26?'left':e.clientX>innerWidth-26?'right':e.clientY<20?'top':e.clientY>innerHeight-20?'bottom':'';
let drop='';
drag($('.dkbar'),e=>{const r=dock.getBoundingClientRect(),fx=(e.clientX-r.left)/r.width,sx=e.clientX,sy=e.clientY,dy=Math.min(e.clientY-r.top,40);let on=false;drop='';return ev=>{if(mode==='cinema')return;if(!on){if(Math.hypot(ev.clientX-sx,ev.clientY-sy)<10)return;on=true;if(mode!=='float')setMode('float');if(S.x==null)S.w=dock.offsetWidth}S.x=ev.clientX-dock.offsetWidth*fx;S.y=ev.clientY-dy;auto=false;place();drop=edgeAt(ev);zone.hidden=!drop;zone.className=drop}},()=>{zone.hidden=true;if(drop)setMode(drop);else if(mode==='float'&&S.x!=null){const r=dock.getBoundingClientRect();S.x=r.left;S.y=r.top;S.pref='float';narrow()?S.awayN='float':S.away='float';keep()}drop=''});
for(const h of $$('.rs'))drag(h,()=>{const r=dock.getBoundingClientRect(),L=/tl|bl/.test(h.className),T=/ tl| tr/.test(h.className);return ev=>{S.w=clamp(L?r.right-ev.clientX:ev.clientX-r.left,minW(),vw()-16);dock.style.width=S.w+'px';S.x=L?r.right-S.w:r.left;S.y=T?r.bottom-dock.offsetHeight:r.top;place()}},keep);
const grow=(x,y)=>{if(mode==='left'||mode==='right'){const d=mode==='left'?x-inset('--tp'):innerWidth-inset('--tq')-x;narrow()?S.swN=clamp(d,200,(vw()-inset('--tp')-inset('--tq'))*.62):S.sw=Math.max(210,d)}const b=$('.dkbar').offsetHeight;if(narrow()&&hasTr()&&(mode==='top'||mode==='bottom')){S.ph=Math.round(clamp((mode==='top'?y:innerHeight-y)-b-stage.offsetHeight,80,Math.max(80,innerHeight*.45)));return place()}if(mode==='top')S.bh=y-b;if(mode==='bottom')S.bh=innerHeight-y-b;if(S.bh)S.bh=Math.max(200,S.bh);place()};
drag($('#dkrs'),()=>ev=>grow(ev.clientX,ev.clientY),keep);
$('#dkrs').addEventListener('keydown',e=>{const d={ArrowLeft:[-20,0],ArrowRight:[20,0],ArrowUp:[0,-20],ArrowDown:[0,20]}[e.key];if(!d)return;e.preventDefault();const r=dock.getBoundingClientRect();grow((mode==='left'?r.right:r.left)+d[0],(mode==='top'?r.bottom:r.top)+d[1]);keep()});

/* where that edge is now; the spot you took hold of stays under the mouse */
const edgeTr=()=>{const s=stage.getBoundingClientRect();return [mode==='cinema'?dktr.getBoundingClientRect().left:s.right,s.bottom]};
drag(trs,e=>{const [x,y]=edgeTr(),dx=e.clientX-x,dy=e.clientY-y;return ev=>sizeTr(ev.clientX-dx,ev.clientY-dy)},keep);
trs.addEventListener('keydown',e=>{const d={ArrowLeft:[-20,0],ArrowRight:[20,0],ArrowUp:[0,-20],ArrowDown:[0,20]}[e.key];if(!d)return;e.preventDefault();const [x,y]=edgeTr();sizeTr(x+d[0],y+d[1]);keep()});
trs.ondblclick=()=>{Object.assign(S,mode==='float'?{fh:170,ph:170}:mode==='cinema'?{cw:380}:mode==='top'||mode==='bottom'?{tw:0}:{th:0});keep();place()};
trb.onclick=()=>setTr(!hasTr());$('#ltr').onchange=e=>{if(mode==='page')S.tr={...S.tr,[kind()]:e.target.checked?1:0},keep();else setTr(e.target.checked)};

/* ---------- what's playing: chapter in the contents, line in the transcripts */
const label=t=>{const i=secs.findIndex(s=>s.dataset.a&&t>=+s.dataset.a&&t<+s.dataset.b);$('#dkt').textContent=clock(t)+(i<0?'':'  '+$('span',links[i]).textContent);nowb.textContent=clock(t);nowb.setAttribute('aria-label','Play or pause, '+clock(t));
 if(tocNow!==i){marks(tocNow,a=>a.classList.remove('on'));marks(i,a=>a.classList.add('on'));for(const d of dots)d.forEach((b,j)=>b.classList.toggle('live',j===i));tocNow=i}};
const ui=()=>{const live=began||tries||!msg.hidden||state===3;$('.play').hidden=canPlay&&!!live;nowb.hidden=!live;for(const b of [nowb,$('#dkplay')])b.classList.toggle('on',state===1||state===3);root.classList.toggle('playing',state===1);home.classList.toggle('empty',mode!=='page'||slot!==home)};
let twin=null;
const fillLines=()=>{if(twin)return;twin=new Map();const f=document.createDocumentFragment();for(const l of lines){const p=document.createElement('p'),a=$('a',l.p).cloneNode(true),s=document.createElement('span');s.textContent=l.text;p.append(a,s);p.onclick=e=>{if(!e.target.closest('a')&&!String(getSelection()))a.click()};twin.set(l,p);f.append(p)}dktr.append(f);if(lineNow)twin.get(lineNow).classList.add('now')};
const follow=now=>{for(const [b,p] of [[tr,lineNow.p],[dktr,twin&&twin.get(lineNow)]])if(p&&b.clientHeight&&(now||!b.matches(':hover,:focus-within')))b.scrollTop=p.offsetTop-b.clientHeight/2+p.offsetHeight/2};
setInterval(()=>{if(!ready||state!==1||!P.getCurrentTime)return;const t=P.getCurrentTime();want=t;label(t);
 let n=null;for(const l of lines){if(l.t<=t+.2)n=l;else break}
 if(n===lineNow)return;if(lineNow){lineNow.p.classList.remove('now');twin&&twin.get(lineNow).classList.remove('now')}lineNow=n;if(!n)return;n.p.classList.add('now');twin&&twin.get(n).classList.add('now');follow()},300);

paint();
if(canPlay){laybtn.hidden=false;const first=()=>{if(!stage.firstChild){mount(0,false);if(S.pref!=='page'&&!narrow())setMode(S.pref)}};document.readyState==='complete'?first():addEventListener('load',first)}

/* ---------- keys: T contents, P pictures, G gallery, K play or pause, J and L ten seconds (all can be switched off), Esc closes what's open */
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='Escape'){if(!lay.hidden){closeLay();layBack()}else if(!pv.hidden)closePv();else if(mode==='cinema')$('#dkback').click();else if(lb.open)lb.close();else if(root.classList.contains('open'))closeToc();return}
 if(!keys.checked||e.target.matches('input:not([type=checkbox])'))return;const k=e.key.toLowerCase();
 if(k==='t'){if(!lb.open)isPinned()?pin(false):tocbtn.click()}
 else if(k==='p'){if(!lb.open)allPics(off.size>0)}
 else if(k==='g')lb.open?$('#lbg').click():gallery();
 else if(k==='k'&&canPlay)toggle();
 else if((k==='j'||k==='l')&&ready&&began)P.seekTo(Math.max(0,P.getCurrentTime()+(k==='j'?-10:10)),true)});
}
