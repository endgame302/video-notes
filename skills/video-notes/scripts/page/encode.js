// encode.js MASTERS OUT : name@quality.png to name.webp with sharp. Called by pictures.py
const fs = require('fs'), path = require('path');
let sharp;
for (const p of [process.env.SHARP, 'sharp', path.join(process.cwd(), 'node_modules/sharp')].filter(Boolean)) { try { sharp = require(p); break } catch { /* try the next place */ } }
if (!sharp) process.exit(3);
const [M, O] = process.argv.slice(2).map(p => path.resolve(p));
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
sharp.concurrency(1);
(async () => {
  const F = walk(M);
  await Promise.all([0, 1, 2, 3].map(async k => {
    for (let i = k; i < F.length; i += 4) {
      const [, name, q] = path.relative(M, F[i]).match(/^(.*)@(\d+)\.png$/), out = path.join(O, name + '.webp');
      fs.mkdirSync(path.dirname(out), { recursive: true });
      // smartSubsample keeps small coloured letters clean
      await sharp(F[i]).webp({ quality: +q, effort: 4, smartSubsample: true }).toFile(out);
    }
  }));
  console.log(F.length, 'pictures');
})().catch(e => { console.error(e.message); process.exit(1) });
