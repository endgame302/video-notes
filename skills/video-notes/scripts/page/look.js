// look.js PAGE_FOLDER OUT [widths] : every screen of the page on contact sheets, to look at. look.js --diff OLD_FOLDER NEW_FOLDER OUT [widths] : only the blocks that changed, before and after
const { launch, serve, reader } = require('./browser.js'), fs = require('fs');
const A = process.argv.slice(2), diff = A[0] === '--diff' && A.shift(), dirs = diff ? A.splice(0, 2) : A.splice(0, 1), out = A.shift(), widths = (A.length ? A : ['1440', '390']).map(Number);
if (!out) { console.log('usage: node look.js PAGE_FOLDER OUT [1440 390]   or   node look.js --diff OLD NEW OUT [1440 390]'); process.exit(1) }
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await launch('chromium');
  const screens = async (url, w) => {
    const h = w < 700 ? 844 : 900, p = await reader(b, 'chromium', url, w, h, { reducedMotion: 'reduce' }), L = [];
    await p.addStyleTag({ content: '*,::before,::after{animation:none!important;transition:none!important}' });
    await p.evaluate(async () => { const I = [...document.querySelectorAll('main img')].filter(i => i.offsetWidth); for (const i of I) i.loading = 'eager'; await Promise.all(I.map(i => i.decode().catch(() => { }))) });
    for (let y = 0, H = 1; y < H; y += h - 70) { H = await p.evaluate(y => { scrollTo(0, y); return document.documentElement.scrollHeight }, y); await p.waitForTimeout(60); L.push((await p.screenshot({ type: 'png' })).toString('base64')) }
    await p.context().close(); return L };
  // the same, block by block, each known by its part and its first words: text added further up doesn't make everything below look changed
  const blocks = async (url, w) => {
    const p = await reader(b, 'chromium', url, w, 900, { reducedMotion: 'reduce' }), M = new Map();
    await p.addStyleTag({ content: '*,::before,::after{animation:none!important;transition:none!important}#bar,#toc,.rail,.wd,#dock,#hp{visibility:hidden!important}' });
    await p.evaluate(async () => { const I = [...document.querySelectorAll('main img')].filter(i => i.offsetWidth); for (const i of I) i.loading = 'eager'; await Promise.all(I.map(i => i.decode().catch(() => { }))) });
    for (const e of await p.$$('main .intro>*, main section>*')) {
      const k = await e.evaluate(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 ? (e.closest('section') || { id: 'top' }).id + ': ' + (e.textContent.trim().replace(/\s+/g, ' ').slice(0, 48) || e.tagName.toLowerCase()) : '' });
      if (!k) continue; let n = k, i = 2; while (M.has(n)) n = `${k} (${i++})`; M.set(n, (await e.screenshot({ type: 'png' })).toString('base64')) }
    await p.context().close(); return M };
  const sheet = async (pics, w, cols, file) => {
    const p = await b.newPage({ viewport: { width: 1800, height: 1000 } }); await p.setContent(`<body style="margin:0;background:#a0a;display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px">` + pics.map(([s, t]) => `<div style="font:15px sans-serif;color:#fff">${t}<img src="data:image/png;base64,${s}" style="width:100%;display:block"></div>`).join(''));
    await p.evaluate(() => Promise.all([...document.images].map(i => i.decode()))); await p.screenshot({ path: out + '/' + file, type: 'jpeg', quality: 82, fullPage: true }); await p.close(); console.log(out + '/' + file) };
  // how far two blocks differ: squares of 24 pixels whose average colour changed. Letters that only sit half a pixel lower don't count
  const compare = async (x, y) => { const p = await b.newPage(); const r = await p.evaluate(async ([x, y]) => { const px = async s => { const i = new Image; i.src = 'data:image/png;base64,' + s; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height) }; const [a, b] = await Promise.all([px(x), px(y)]); if (Math.abs(a.height - b.height) > 3 || a.width !== b.width) return 998; const mean = (a, u, v) => { let r = 0, g = 0, c = 0; for (let q = 0; q < 24; q++) for (let t = 0; t < 24; t++) { const k = ((v + q) * a.width + u + t) * 4; r += a.data[k]; g += a.data[k + 1]; c += a.data[k + 2] } return [r / 576, g / 576, c / 576] }; let n = 0; for (let v = 0; v + 24 <= Math.min(a.height, b.height); v += 24) for (let u = 0; u + 24 <= a.width; u += 24) { const p = mean(a, u, v), q = mean(b, u, v); if (Math.max(...p.map((x, i) => Math.abs(x - q[i]))) > 9) n++ } return n }, [x, y]); await p.close(); return r };
  const S = await Promise.all(dirs.map(serve));
  for (const w of widths) {
    if (!diff) { const L = [await screens(S[0].url, w)]; const cols = w < 700 ? 8 : 3, n = cols * (w < 700 ? 2 : 3); for (let i = 0; i < L[0].length; i += n) await sheet(L[0].slice(i, i + n).map((s, j) => [s, 'screen ' + (i + j + 1)]), w, cols, `${w}-${String(i / n + 1).padStart(2, '0')}.jpg`); continue }
    const [o, n] = await Promise.all(S.map(s => blocks(s.url, w))), ch = [];
    for (const k of new Set([...o.keys(), ...n.keys()])) { const c = o.has(k) && n.has(k) ? o.get(k) === n.get(k) ? 0 : await compare(o.get(k), n.get(k)) : 999; if (c) ch.push([k, c]) }
    console.log(`${w} pixels: ${o.size} blocks before, ${n.size} after, ${ch.length} changed` + (ch.length ? ':\n' + ch.map(([k, c]) => '  ' + k + (c === 999 ? (o.has(k) ? ' (gone, or its first words changed)' : ' (new, or its first words changed)') : '')).join('\n') : ''));
    const blank = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
    if (ch.length) await sheet(ch.sort((a, b) => b[1] - a[1]).slice(0, 8).flatMap(([k]) => [[o.get(k) || blank, k + ', before'], [n.get(k) || blank, 'after']]), w, w < 700 ? 8 : 2, `diff-${w}.jpg`)
  }
  S.forEach(s => s.close()); await b.close()
})().catch(e => { console.log('stopped:', e.message.slice(0, 300)); process.exit(1) });
