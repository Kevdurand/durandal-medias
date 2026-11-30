// Modèle de post Strikzy « résultats » sans capture de l'app (1080 × 1350).
// Usage : node outils/post_resultats.mjs <data.json> <sortie.png>
// data.json : { format:'post'|'story', sur, titre:[blanc, rouge], sous, resultats:[{g, p, sg, sp, carte}], note, cta }
import { createRequire } from 'module';
import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');
import path from 'path';

const [, , dataPath, outPath] = process.argv;
const d = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const fontDir = process.env.FONT_DIR || path.join(process.env.HOME, 'fonts');
const anton = '/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf';
const exo = path.join(fontDir, 'Exo2.ttf');
const H = d.format === 'story' ? 1920 : 1350;
const b64 = f => fs.readFileSync(f).toString('base64');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const rows = d.resultats.map(r => {
  const joue = r.sg !== undefined && r.sg !== null;
  return `
  <div class="row">
    <div class="team ${joue ? 'win' : 'neutral'}">${joue ? '<i class="dot"></i>' : ''}${esc(r.g)}</div>
    <div class="score">${joue ? `<b>${r.sg}</b><span class="dash">-</span><b class="l">${r.sp}</b>` : '<span class="vs">VS</span>'}</div>
    <div class="team ${joue ? 'lose' : 'neutral r'}">${esc(r.p)}</div>
    <div class="map">${esc(r.carte || '')}</div>
  </div>`;
}).join('');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Anton;src:url(data:font/ttf;base64,${b64(anton)})}
@font-face{font-family:'Exo 2';src:url(data:font/ttf;base64,${b64(exo)});font-weight:100 900}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:${H}px;background:#000;font-family:'Exo 2';color:#fff;overflow:hidden;position:relative}
.bg{position:absolute;inset:0;
 background:
  radial-gradient(ellipse 70% 45% at 50% 38%, rgba(176,0,0,.42), transparent 70%),
  radial-gradient(ellipse 60% 40% at 85% 100%, rgba(200,20,20,.18), transparent 70%),
  repeating-linear-gradient(135deg, rgba(255,255,255,.05) 0 1px, transparent 1px 9px), #000}
.beam{position:absolute;left:-120px;top:${H===1920?1050:770}px;width:1400px;height:3px;transform:rotate(-17deg);
 background:linear-gradient(90deg,transparent,rgba(255,138,138,.0) 10%,rgba(200,20,20,.9) 55%,transparent);filter:blur(1px);box-shadow:0 0 24px rgba(200,20,20,.6)}
.wrap{position:relative;padding:${d.padTop ?? (H===1920?270:58)}px 92px 0}
.sur{text-align:center;font-weight:600;letter-spacing:.32em;font-size:26px;color:#e8e8e8}
.sur:after{content:'';display:block;width:110px;height:3px;background:#C81414;margin:18px auto 0}
h1{font-family:Anton;font-weight:400;text-align:center;font-size:118px;line-height:1.13;margin-top:34px;letter-spacing:.005em}
h1 .w{display:block;color:#fff}
h1 .r{display:block;position:relative;color:transparent;
 background:linear-gradient(170deg,#E02020 0%,#C81414 44%,#9A0000 47%,#5A0000 100%);-webkit-background-clip:text;background-clip:text;
 -webkit-text-stroke:2px #000;filter:drop-shadow(4px 6px 0 #3a0000) drop-shadow(0 0 28px rgba(200,20,20,.45))}
.sous{text-align:center;font-size:31px;color:#cfcfcf;margin-top:16px;font-weight:500}
.list{margin-top:40px;display:flex;flex-direction:column;gap:14px}
.row{display:grid;grid-template-columns:1fr 170px 1fr 120px;align-items:center;height:${d.resultats.length > 6 ? 62 : (d.resultats.length <= 3 ? 112 : 76)}px;
 padding:0 26px;border-radius:8px;background:linear-gradient(180deg,#000,#101010);border:1px solid rgba(255,255,255,.07)}
.row:first-child{background:linear-gradient(180deg,rgba(200,20,20,.16),rgba(16,16,16,.9));border-color:rgba(200,20,20,.3)}
.big .team{font-size:46px!important}.big .map{font-size:30px!important;color:#fff!important}.big{gap:22px!important}
.team{font-family:Anton;font-size:34px;letter-spacing:.01em;white-space:nowrap}
.win{color:#fff;display:flex;align-items:center;gap:14px}
.lose{color:#7d7d7d;text-align:right}
.neutral{color:#d6d6d6}.neutral.r{text-align:right}
.dot{width:12px;height:12px;border-radius:50%;background:#C81414;box-shadow:0 0 12px rgba(200,20,20,.8)}
.score{text-align:center;font-family:Anton;font-size:38px}
.score .l{color:#7d7d7d}.dash{color:#C81414;margin:0 10px}
.vs{color:#8A8A8A;font-size:26px;font-family:'Exo 2';font-weight:700;letter-spacing:.1em}
.map{text-align:right;font-size:21px;color:#8A8A8A;font-weight:600;letter-spacing:.08em;text-transform:uppercase}
.note{margin-top:30px;text-align:center;font-size:27px;color:#d8d8d8;font-weight:500}
.note b{color:#fff;font-weight:700}
.foot{position:absolute;left:0;right:0;bottom:${H===1920?260:30}px;text-align:center}
.cta{font-size:34px;font-weight:600}
.cta .brand{font-family:Anton;letter-spacing:.02em;font-weight:400}
.cta .brand i{font-style:normal;color:#C81414}
.legal{font-size:19px;color:#8A8A8A;margin-top:8px}
</style></head><body><div class="bg"></div><div class="beam"></div>
<div class="wrap">
 <div class="sur">${esc(d.sur)}</div>
 <h1><span class="w">${esc(d.titre[0])}</span><span class="r">${esc(d.titre[1])}</span></h1>
 <div class="sous">${esc(d.sous)}</div>
 <div class="list${d.resultats.length <= 3 ? ' big' : ''}">${rows}</div>
 ${d.note ? `<div class="note">${d.note}</div>` : ''}
</div>
<div class="foot"><div class="cta">${esc(d.cta || 'Tous les résultats en direct sur Strikzy')}</div>
<div class="legal">App indépendante, non affiliée aux équipes et organisateurs cités.</div></div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: H }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: outPath, type: 'png' });
await browser.close();
console.log('OK', outPath);
