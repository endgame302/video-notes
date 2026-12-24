// shared by the browser scripts: a small server for the page, three browser engines, and a stand-in for YouTube's player
const fs = require('fs'), path = require('path'), http = require('http');
const need = (name, hint) => { for (const p of [process.env[name.toUpperCase().replace(/\W/g, '_')], name, path.join(process.cwd(), 'node_modules', name)].filter(Boolean)) { try { return require.resolve(p) } catch { /* next */ } } if (hint) console.log(hint); return null };
const PW = need('playwright');
if (!PW) { console.log('Playwright is not there: npm install playwright, then: npx playwright install chromium webkit firefox'); process.exit(1) }
const pw = require(PW);
// Safari's and Firefox's engines: from Playwright itself when they are installed, or unpacked in BROWSERS (webkit/pw_run.sh, firefox/firefox/firefox)
const BROWSERS = process.env.BROWSERS || '';
const own = !BROWSERS ? {} : { webkit: BROWSERS + '/webkit/pw_run.sh', firefox: BROWSERS + '/firefox/firefox/firefox' };
const launch = async engine => {
  const b = await pw[engine].launch(own[engine] && fs.existsSync(own[engine]) ? { executablePath: own[engine] } : {});
  return b;
};
const TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', svg: 'image/svg+xml' };
const serve = dir => new Promise(ok => {
  const s = http.createServer((q, r) => {
    let f = path.join(dir, decodeURIComponent(q.url.split('?')[0]));
    if (f.endsWith('/')) f += 'index.html';
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream', 'content-length': d.length }); r.end(d) });
  }).listen(0, () => ok({ url: `http://localhost:${s.address().port}/`, close: () => s.close() }));
});
// the real API's shape. window.__p.click() is a press on the video itself, __p.at(t) jumps without playing
const STUB = `(()=>{window.__made=0;window.YT={Player:function(f,o){const me=this,q=new URL(f.src).searchParams;window.__made++;let t=+q.get('start')||0,st=-1,last=0;
 const ev=(k,d)=>o.events[k]&&o.events[k]({data:d,target:me}),set=s=>{if(st===1)t+=(Date.now()-last)/1000;last=Date.now();st=s;ev('onStateChange',s)};
 me.click=me.playVideo=()=>{if(st===1)return;set(3);setTimeout(()=>set(1),60)};me.pauseVideo=()=>set(2);me.getPlayerState=()=>st;me.getCurrentTime=()=>st===1?t+(Date.now()-last)/1000:t;
 me.at=me.seekTo=x=>{t=x;last=Date.now()};window.__p=me;setTimeout(()=>ev('onReady'),60)}};onYouTubeIframeAPIReady()})()`;
// one fresh reader. Firefox has no phone mode of its own, so there a phone is only a small window with touch
const reader = async (b, engine, url, w, h, more = {}) => {
  const phone = w < 700, c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: phone, ...(phone && engine !== 'firefox' ? { isMobile: true } : {}), ...more });
  const p = await c.newPage(); p.errs = []; p.setDefaultTimeout(15000); p.setDefaultNavigationTimeout(30000);
  p.on('pageerror', e => p.errs.push(e.message));
  await p.route('**/iframe_api*', r => r.fulfill({ contentType: 'text/javascript', body: STUB }));
  await p.route('**/embed/**', r => r.fulfill({ contentType: 'text/html', body: '<body style="margin:0;background:#235;height:100vh">' }));
  await p.goto(url); await p.waitForFunction(() => window.__p, null, { timeout: 15000 }); await p.waitForTimeout(300); return p;
};
// wait until something is true instead of for a fixed time: a busy machine is slow, not wrong
const until = async (p, f, arg) => p.waitForFunction(f, arg, { timeout: 5000 }).then(() => true, () => false);
module.exports = { need, launch, serve, reader, until };
