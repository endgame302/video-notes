// test_page.js PAGE_FOLDER [chromium|webkit|firefox] [part of a test's name] : what a reader does, and the accessibility rules in every state. Needs Playwright, and axe-core for the rules
const { need, launch, serve, reader, until } = require('./browser.js'), fs = require('fs');
const [, , dir, engine = 'chromium', only = ''] = process.argv;
if (!dir) { console.log('usage: node test_page.js PAGE_FOLDER [chromium|webkit|firefox] [part of a test name, such as video]'); process.exit(1) }
let bad = 0; const ok = (n, c, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', n, c ? '' : x) };
const still = p => p.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished.catch(() => { })))), wait = (p, n = 350) => p.waitForTimeout(n);
const W = [1440, 900], N = [820, 900], P = [390, 844];
const play = async p => { await p.evaluate(() => __p.click()); await wait(p) };
const lay = async (p, m) => { await p.click(await p.isVisible('#laybtn') ? '#laybtn' : '#dklay'); await p.click(`#lay [data-m=${m}]`); await wait(p); await still(p) };
const large = async p => { await p.evaluate(() => document.querySelector('main section .shot').click()); await wait(p) };
const when = (p, k) => p.evaluate(k => document.querySelector(`#toc [data-when=${k}]`).click(), k);

(async () => {
  const s = await serve(dir), b = await launch(engine), open = (v, more) => reader(b, engine, s.url, ...v, more);
  const T = {
    async 'fits every window'() {
      for (const w of [1440, 1100, 1000, 820, 640, 390, 360]) {
        const p = await open([w, 850]);
        const r = await p.evaluate(async () => {
          const o = []; if (document.documentElement.scrollWidth > innerWidth) o.push('wider than the window: ' + document.documentElement.scrollWidth);
          for (const e of document.querySelectorAll('button,summary,h1,h2,h3,h4')) if (e.offsetWidth && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') o.push('words run out of ' + e.tagName + ' “' + e.textContent.trim().slice(0, 40) + '”');
          return o });
        await p.evaluate(() => document.querySelector('main section .shot').click()); await wait(p);
        r.push(...await p.evaluate(() => [...document.querySelectorAll('#lb button,#lb a')].filter(e => e.offsetWidth).filter(e => { const q = e.getBoundingClientRect(); return q.left < 0 || q.right > innerWidth || e.scrollWidth > e.clientWidth }).map(e => 'cut off by the picture: ' + e.textContent.trim())));
        ok(w + ' pixels: nothing wider than the window, no words cut off', !r.length && !p.errs.length, [...r, ...p.errs].join('; ')); await p.context().close() }
    },
    async 'pictures'() {
      const p = await open(W);
      const broken = await p.evaluate(async () => { const I = [...document.querySelectorAll('main img')]; for (const i of I) i.loading = 'eager'; const L = await Promise.all(I.map(i => i.decode().then(() => 0, () => i.src))); return L.filter(Boolean) });
      ok('every picture loads', !broken.length, broken.slice(0, 4).join());
      await large(p); await p.waitForFunction(() => document.querySelector('#lbi').complete);
      ok('a click opens it large, from the large file', await p.evaluate(() => document.querySelector('#lb').open && /\/big\//.test(document.querySelector('#lbi').src)));
      const at = () => p.evaluate(() => +document.querySelector('#lbk').textContent.split(' ')[0]), zoom = () => p.textContent('#zv'); let n = await at();
      await p.keyboard.press('ArrowRight'); ok('the arrow key goes on', await at() === n + 1);
      const r = await p.locator('#lbs').boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.wheel(0, -300); await wait(p); ok('scrolling zooms', await zoom() !== 'Fit', await zoom());
      await p.click('#zv'); await p.click('#lbg'); await wait(p); ok('the gallery shows them all', await p.locator('#wall .tile').count() > 5);
      await p.keyboard.press('Escape'); await wait(p); ok('Esc closes it', !await p.evaluate(() => document.querySelector('#lb').open));
      ok('no script errors', !p.errs.length, p.errs.join()); await p.context().close()
    },
    async 'contents'() {
      const p = await open([1000, 850]), seen = () => p.evaluate(() => getComputedStyle(document.querySelector('#toc')).visibility === 'visible');
      await when(p, 'hidden'); await wait(p); ok('Hidden hides them', !await seen()); await p.reload(); await wait(p, 600); ok('  and is remembered', !await seen());
      await p.click('#tocbtn'); await wait(p); ok('the button brings them', await seen()); const v = await p.locator('#stage').boundingBox(); await p.mouse.click(v.x + v.width - 60, Math.min(830, v.y + v.height / 2)); ok('a click on the video closes them', await until(p, () => getComputedStyle(document.querySelector('#toc')).visibility === 'hidden'));
      await when(p, 'shown'); await wait(p); await p.mouse.move(900, 400); await wait(p, 600); ok('Shown keeps them', await seen()); await p.locator('.toclist a').nth(3).click(); await wait(p, 900);
      ok('a link goes to its part', await p.evaluate(() => { const a = document.querySelectorAll('.toclist a')[3], y = document.querySelector(a.getAttribute('href')).getBoundingClientRect().top; return Math.abs(y) < 160 }));
      const q = await open(N); ok('the switch for them is there in a narrow window', await q.evaluate(() => { document.querySelector('#tocbtn').click(); document.querySelector('#ly').open = true; return document.querySelector('#toc [data-when=hover]').offsetWidth > 0 }));
      ok('no script errors', !p.errs.length, p.errs.join()); await p.context().close(); await q.context().close()
    },
    async 'video'() {
      const p = await open(W); ok('waits in the page and doesn’t start by itself', await p.evaluate(() => __p.getPlayerState() === -1 && !document.querySelector('#dock').hidden)); await play(p); ok('a press plays it there', await p.evaluate(() => __p.getPlayerState() === 1));
      await p.evaluate(() => { const L = [...document.querySelectorAll('#tr p[data-s]')]; __p.seekTo(+L[Math.floor(L.length / 2)].dataset.s + .5) });
      for (const m of ['float', 'left', 'right', 'top', 'bottom', 'cinema']) {
        await lay(p, m); const on = await p.getAttribute('#dktrb', 'aria-pressed'); if (on === 'false') await p.click('#dktrb'); await wait(p, 700);
        const r = await p.evaluate(() => { const t = document.querySelector('#dktr'), n = t.querySelector('p.now'), a = n && n.getBoundingClientRect(), q = t.getBoundingClientRect(), s = document.querySelector('#stage').getBoundingClientRect(); return { now: !!a && a.top >= q.top - 2 && a.bottom <= q.bottom + 2, apart: q.top >= s.bottom - 1 || q.left >= s.right - 1, made: __made, plays: __p.getPlayerState() === 1, wide: document.documentElement.scrollWidth <= innerWidth } });
        ok(m + ': plays on, with the spoken line beside it', r.now && r.apart && r.made === 1 && r.plays && r.wide, JSON.stringify(r)) }
      await p.click('#dkback'); await wait(p, 600); await p.evaluate(() => document.querySelector('main .go').click()); await wait(p, 500); const t = await p.evaluate(() => [+document.querySelector('main .go').dataset.t, __p.getCurrentTime()]); ok('a time in the notes jumps there', Math.abs(t[0] - t[1]) < 3, t.join()); ok('no script errors', !p.errs.length, p.errs.join()); await p.context().close();
      const q = await open(P); await play(q); await q.evaluate(() => scrollTo(0, 3000)); await wait(q, 700); ok('on a phone it stays in view while reading', await q.evaluate(() => { const r = document.querySelector('#stage').getBoundingClientRect(); return r.bottom > 40 && r.top < innerHeight - 40 && document.documentElement.scrollWidth <= innerWidth })); await q.context().close()
    },
    async 'look it up'() {
      const p = await open(W); if (await p.locator('#checklist input[type=checkbox]').count()) { await p.locator('#checklist label').first().click(); await p.reload(); await wait(p); ok('a tick is remembered', await p.locator('#checklist input[type=checkbox]').first().isChecked()) }
      const word = await p.evaluate(() => document.querySelector('#tr p[data-s] span').textContent.match(/\w{4,}/)[0]); await p.fill('#q', word); await wait(p); ok('the transcript can be searched', !/^0/.test(await p.textContent('#qn')), word);
      ok('nothing smaller than 13.5 pixels', (await p.evaluate(() => { const o = new Set(); for (const e of document.querySelectorAll('body *')) if (e.offsetWidth && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 13.5) o.add(e.className || e.tagName); return [...o] })).length === 0); await p.context().close()
    },
  };
  const AX = need('axe-core', 'axe-core is not there (npm i axe-core), so the accessibility rules were not checked'), axe = AX && fs.readFileSync(AX.replace(/axe\.js$/, 'axe.min.js'), 'utf8');
  if (axe) {
    const S = {
      'as it opens': [W], 'every fold open': [W, p => p.evaluate(() => { for (const d of document.querySelectorAll('main details')) d.open = true })],
      'contents on both sides, layout open': [W, p => p.evaluate(() => { document.querySelector('#ly').open = true; document.querySelector('#toc [data-side=both]').click() })], 'pictures menu': [W, p => p.click('#picbtn')], 'large picture': [W, large], 'gallery': [W, p => p.click('#seeall')],
      'video menu': [W, async p => { await play(p); await p.click('#laybtn') }], ...Object.fromEntries(['float', 'right', 'bottom', 'cinema'].map(m => ['video ' + m, [W, async p => { await play(p); await lay(p, m); if (await p.getAttribute('#dktrb', 'aria-pressed') === 'false') await p.click('#dktrb') }]])),
      'narrow window': [N], 'phone': [P], 'phone, contents open': [P, p => p.click('#tocbtn')], 'phone, large picture': [P, large], 'phone, video': [P, async p => { await play(p); await p.evaluate(() => scrollTo(0, 3000)) }],
    };
    const L = Object.entries(S);
    for (const k of [0, 1, 2]) T['accessibility ' + (k + 1)] = async () => {
      for (let i = k; i < L.length; i += 3) {
        const [n, [v, f]] = L[i], p = await open(v); if (f) await f(p); await wait(p); await still(p); await p.evaluate(axe);
        const r = await p.evaluate(async () => (await axe.run(document, { iframes: false, resultTypes: ['violations'] })).violations.map(v => v.impact + ' ' + v.id + ' x' + v.nodes.length + ' ' + v.nodes[0].html.slice(0, 120)));
        ok('accessibility, ' + n, !r.length, '\n     ' + r.join('\n     ')); await p.context().close() }
    };
  }
  // a few at a time: more than that and slow machines time out, which looks like a fault in the page
  const Q = Object.entries(T).filter(([n]) => n.includes(only)); if (!Q.length) { console.log('no test with “' + only + '” in its name. There are: ' + Object.keys(T).join(', ')); process.exit(1) } await Promise.all([0, 1, 2].map(async () => { while (Q.length) { const [n, f] = Q.shift(); try { await f() } catch (e) { ok(n, false, 'stopped: ' + e.message.split('\n')[0]) } } }));
  console.log(engine + ':', bad ? bad + ' FAILED' : 'ALL PASS'); await b.close(); s.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('stopped:', e.message.slice(0, 400)); process.exit(1) });
