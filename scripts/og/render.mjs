// Làm ảnh chia sẻ mạng xã hội (1200×630) cho public/og/ từ cards.mjs, cùng phong cách hero trang chủ:
// nền xanh Y Hà Nội với vùng navy quanh địa cầu chấm điểm (src/lib/globe.ts, cùng phép chiếu và các cung
// nối Hà Nội – Australia như HeroArt.astro); bên trái là logo, dòng chữ lớn và ô các đơn vị khởi xướng.
// Dựng trang HTML (font Montserrat, logo và địa cầu nhúng thẳng vào trang), chụp bằng Chrome không giao
// diện, rồi nén sang JPEG bằng sharp. Chạy tay khi đổi chữ hoặc logo: npm run og
// Cần Node đọc được TypeScript (từ 22.18 / 23.6) để nạp globe.ts. Chrome mặc định ở đường dẫn macOS;
// máy khác đặt biến CHROME=/đường/dẫn/tới/chrome.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { buildGlobe } from '../../src/lib/globe.ts';
import { cards } from './cards.mjs';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FONTS = 'node_modules/@fontsource-variable/montserrat/files';
const b64 = (file) => readFileSync(file).toString('base64');
const dataUri = (file) => `data:${file.endsWith('.svg') ? 'image/svg+xml' : 'image/png'};base64,${b64(file)}`;

/** Logo đối tác: logo.svg hoặc logo.png trong thư mục đối tác. */
function partnerLogo(id) {
  for (const name of ['logo.svg', 'logo.png']) {
    try {
      return dataUri(`src/content/partners/${id}/${name}`);
    } catch {}
  }
  throw new Error(`Không tìm thấy logo của đối tác "${id}"`);
}

const esc = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/* ---------- Địa cầu: cùng phép chiếu, thành phố và cung nối với HeroArt.astro (bản tĩnh) ---------- */
const SIZE = 800;
const R = 300;
const globe = buildGlobe({ size: SIZE, radius: R, lon0: 128, lat0: -8, step: 1.5 });
const C = globe.center;
const r1 = (n) => Math.round(n * 10) / 10;
const pct = (n) => `${r1((n / SIZE) * 100)}%`;
const hanoi = globe.project(105.85, 21.03);
const saigon = globe.project(106.66, 10.78);
const cities = [
  { lon: 115.86, lat: -31.95, bow: -0.2, main: false },
  { lon: 138.6, lat: -34.93, bow: -0.08, main: false },
  { lon: 144.96, lat: -37.81, bow: 0.05, main: false },
  { lon: 151.21, lat: -33.87, bow: 0.18, main: true },
  { lon: 153.03, lat: -27.47, bow: 0.32, main: false },
].map((city) => {
  const p = globe.project(city.lon, city.lat);
  const dx = p.x - hanoi.x;
  const dy = p.y - hanoi.y;
  const cx = (hanoi.x + p.x) / 2 + dy * city.bow;
  const cy = (hanoi.y + p.y) / 2 - dx * city.bow;
  return { ...city, ...p, d: `M${r1(hanoi.x)} ${r1(hanoi.y)}Q${r1(cx)} ${r1(cy)} ${r1(p.x)} ${r1(p.y)}` };
});
const sydney = cities.find((city) => city.main);
const arcs = [...cities].sort((a, b) => Number(a.main) - Number(b.main));
const rings = [1.16, 1.42, 1.8, 2.3];
const dot = (p, r, cls) => `<circle cx="${r1(p.x)}" cy="${r1(p.y)}" r="${r}" class="${cls}"/>`;

const globeSvg = `<svg viewBox="0 0 ${SIZE} ${SIZE}" aria-hidden="true"><defs>
<radialGradient id="g-sphere" cx="0.34" cy="0.28" r="0.82"><stop offset="0" class="stop-lit"/><stop offset="0.5" class="stop-mid"/><stop offset="1" class="stop-deep"/></radialGradient>
<radialGradient id="g-halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0.7" class="stop-glow" style="stop-opacity:0"/><stop offset="0.77" class="stop-glow" style="stop-opacity:0.5"/><stop offset="1" class="stop-glow" style="stop-opacity:0"/></radialGradient>
<radialGradient id="g-shade" cx="0.3" cy="0.24" r="0.9"><stop offset="0.55" class="stop-ink" style="stop-opacity:0"/><stop offset="1" class="stop-ink" style="stop-opacity:0.6"/></radialGradient>
<linearGradient id="g-rim" x1="0.1" y1="0.05" x2="0.8" y2="0.9"><stop offset="0" class="stop-light" style="stop-opacity:0.75"/><stop offset="0.5" class="stop-light" style="stop-opacity:0.18"/><stop offset="1" class="stop-light" style="stop-opacity:0.04"/></linearGradient>
<linearGradient id="g-arc" gradientUnits="userSpaceOnUse" x1="${r1(hanoi.x)}" y1="${r1(hanoi.y)}" x2="${r1(sydney.x)}" y2="${r1(sydney.y)}"><stop offset="0" class="stop-vn"/><stop offset="0.42" class="stop-light"/><stop offset="1" class="stop-au"/></linearGradient>
<linearGradient id="g-ring" gradientUnits="userSpaceOnUse" x1="${C - R * 1.05}" y1="0" x2="${C + R * 0.3}" y2="0"><stop offset="0" class="stop-light" style="stop-opacity:0"/><stop offset="1" class="stop-light" style="stop-opacity:1"/></linearGradient>
<filter id="g-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter></defs>
${rings.map((k, i) => `<circle cx="${C}" cy="${C}" r="${r1(R * k)}" class="ring${i % 2 === 1 ? ' ring--dashed' : ''}"/>`).join('')}
<circle cx="${C}" cy="${C}" r="${R * 1.3}" fill="url(#g-halo)"/>
<circle cx="${C}" cy="${C}" r="${R}" fill="url(#g-sphere)"/>
<path d="${globe.graticule}" class="graticule"/>
${globe.bands.map((d, i) => `<path d="${d}" class="land land--${i}"/>`).join('')}
<path d="${globe.islets}" class="land land--islet"/>
<circle cx="${C}" cy="${C}" r="${R}" fill="url(#g-shade)"/>
<circle cx="${C}" cy="${C}" r="${R}" class="rim"/>
<path d="${sydney.d}" class="arc-glow" filter="url(#g-blur)"/>
${arcs.map((arc) => `<path d="${arc.d}" class="arc${arc.main ? ' arc--main' : ''}"/>`).join('')}
${cities.map((city) => dot(city, city.main ? 15 : 10, 'halo-au') + dot(city, city.main ? 5 : 3.6, 'core-au')).join('')}
${dot(saigon, 3.2, 'minor')}${dot(hanoi, 17, 'halo-vn')}${dot(hanoi, 6, 'core-vn')}${dot(hanoi, 2.2, 'eye')}
</svg>`;

/* ---------- Bố cục 1200×630 ----------
   Địa cầu đường kính GLOBE px, tâm tại (GX, GY); cột chữ bên trái rộng TEXT px. */
const GLOBE = 520;
const GX = 935;
const GY = 318;
const TEXT = 580;
const ART = (GLOBE / (2 * R)) * SIZE;

// Màu theo src/styles/tokens.css: nền xanh Y Hà Nội --c-hero, vùng navy --c-ink quanh địa cầu, chữ phụ
// --c-on-ink-2, điểm nhấn đỏ sáng / vàng SVAU (--c-brand-vn-on-ink, --c-brand-au-on-ink), dải "cầu nối".
function html(card) {
  const fontVi = b64(`${FONTS}/montserrat-vietnamese-wght-normal.woff2`);
  const fontLatin = b64(`${FONTS}/montserrat-latin-wght-normal.woff2`);
  const mark = dataUri('public/brand/va-medri-mark-reverse.svg');
  const logos = card.logos.map((id) => `<img src="${partnerLogo(id)}" alt="">`).join('');
  const lines = card.headline.map((line) => `<span>${esc(line)}</span>`).join('');
  const place = (cls, p, [name, country]) =>
    `<p class="place place--${cls}" style="left:${pct(p.x)};top:${pct(p.y)}"><strong>${esc(name)}</strong><span>${esc(country)}</span></p>`;
  return `<!doctype html><html lang="${card.lang}"><head><meta charset="utf-8"><style>
@font-face{font-family:M;src:url(data:font/woff2;base64,${fontVi}) format('woff2');font-weight:100 900;unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}
@font-face{font-family:M;src:url(data:font/woff2;base64,${fontLatin}) format('woff2');font-weight:100 900}
*{margin:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden}
body{position:relative;font-family:M,sans-serif;color:#fff;background:
 radial-gradient(60% 80% at 0% 0%,color-mix(in srgb,#fff 12%,transparent) 0,transparent 70%),
 radial-gradient(circle at ${GX}px ${GY}px,#0e2a4f 0,#0e2a4f ${GLOBE * 0.6}px,#15365f ${GLOBE * 0.74}px,#0a4785 ${GLOBE}px,#0c5aa8 ${GLOBE * 1.5}px)}
.art{position:absolute;left:${GX - ART / 2}px;top:${GY - ART / 2}px;width:${ART}px;height:${ART}px}
.art svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.stop-lit{stop-color:color-mix(in srgb,#0c5aa8 72%,#fff)}.stop-mid{stop-color:#0c5aa8}.stop-deep{stop-color:#0a4785}
.stop-glow{stop-color:color-mix(in srgb,#0c5aa8 60%,#fff)}.stop-ink{stop-color:#0e2a4f}.stop-light{stop-color:#fff}
.stop-vn{stop-color:#ff8fab}.stop-au{stop-color:#ffa507}
.ring{fill:none;stroke:url(#g-ring);stroke-opacity:.14;stroke-width:1.2}
.ring--dashed{stroke-dasharray:2 9;stroke-linecap:round;stroke-opacity:.3}
.graticule{fill:none;stroke:#fff;stroke-opacity:.09;stroke-width:1}
.land{fill:none;stroke:#fff;stroke-linecap:round}
.land--0{stroke-width:3.5;stroke-opacity:.92}.land--1{stroke-width:3.3;stroke-opacity:.8}.land--2{stroke-width:3;stroke-opacity:.62}
.land--3{stroke-width:2.6;stroke-opacity:.42}.land--4{stroke-width:2.1;stroke-opacity:.24}.land--islet{stroke-width:2.6;stroke-opacity:.85}
.rim{fill:none;stroke:url(#g-rim);stroke-width:1.5}
.arc,.arc-glow{fill:none;stroke-linecap:round}
.arc{stroke:url(#g-arc);stroke-width:1.6;stroke-opacity:.8}.arc--main{stroke-width:3;stroke-opacity:1}
.arc-glow{stroke:#fff;stroke-width:7;stroke-opacity:.3}
.halo-vn{fill:#ff8fab;fill-opacity:.3}.core-vn{fill:#ff8fab;stroke:#fff;stroke-width:1.5}.eye{fill:#fff}
.halo-au{fill:#ffa507;fill-opacity:.26}.core-au{fill:#ffa507;stroke:#fff;stroke-width:1}.minor{fill:#ff8fab;stroke:#fff;stroke-width:1}
.place{position:absolute;display:grid;gap:1px;padding:7px 14px 7px 11px;border-left:3px solid;background:rgba(14,42,79,.82);line-height:1.25;white-space:nowrap}
.place strong{font-size:17px;font-weight:700}
.place span{font-size:12px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#c3d2e6}
.place--vn{border-color:#ff8fab;transform:translate(calc(-100% - 18px),calc(-100% - 6px))}
.place--au{border-color:#ffa507;transform:translate(calc(-100% - 18px),16px)}
.main{position:absolute;left:72px;top:60px;width:${TEXT}px}
.lockup{display:flex;align-items:center;gap:16px}
.lockup img{width:58px;height:58px}
.name{font-size:40px;font-weight:800;letter-spacing:-.01em;white-space:nowrap}
.name span{font-weight:400;color:#ff8fab}
.kicker{margin-top:14px;font-size:14px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap;color:#c3d2e6}
.bar{width:88px;height:5px;margin:34px 0 26px;background:linear-gradient(90deg,#ff8fab 0%,#ffa507 100%)}
.headline{font-size:${card.headline.length === 1 ? 80 : 54}px;font-weight:800;line-height:1.16;letter-spacing:-.015em}
.headline span{display:block;white-space:nowrap}
.sub{margin-top:18px;font-size:26px;font-weight:600;line-height:1.35;text-wrap:balance}
.line{margin-top:12px;font-size:20px;font-weight:500;line-height:1.45;text-wrap:balance;color:#c3d2e6}
.partners{position:absolute;left:72px;bottom:52px;display:flex;align-items:center;gap:22px;padding:14px 24px;background:#fff}
.partners::before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:linear-gradient(90deg,#c61e54 0%,#f04f01 55%,#ffa507 100%)}
.partners span{font-size:14px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#0e2a4f}
.partners img{height:48px;width:auto}
</style></head><body>
<div class="art">${globeSvg}${place('vn', hanoi, card.places.vn)}${place('au', sydney, card.places.au)}</div>
<div class="main"><div class="lockup"><img src="${mark}" alt=""><span class="name">VA-MedRI<span> Group</span></span></div>
${card.kicker ? `<p class="kicker">${esc(card.kicker)}</p>` : ''}<div class="bar"></div>
<h1 class="headline">${lines}</h1>${card.sub ? `<p class="sub">${esc(card.sub)}</p>` : ''}${card.line ? `<p class="line">${esc(card.line)}</p>` : ''}</div>
<div class="partners"><span>${esc(card.footLabel)}</span>${logos}</div>
<script>
// Thu nhỏ dòng chữ lớn cho tới khi dòng dài nhất vừa cột trái (đợi font tải xong mới đo).
document.fonts.ready.then(() => {
  const box = document.querySelector('.headline');
  let size = parseFloat(getComputedStyle(box).fontSize);
  const fits = () => [...box.children].every((line) => line.scrollWidth <= box.clientWidth);
  while (!fits() && size > 28) box.style.fontSize = --size + 'px';
});
</script></body></html>`;
}

const dir = mkdtempSync(join(tmpdir(), 'og-'));
for (const card of cards) {
  const page = join(dir, card.file.replace(/\.jpg$/, '.html'));
  const shot = join(dir, card.file.replace(/\.jpg$/, '.png'));
  writeFileSync(page, html(card));
  execFileSync(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--window-size=1200,630',
    '--virtual-time-budget=5000',
    `--screenshot=${shot}`,
    `file://${page}`,
  ], { stdio: 'ignore' });
  await sharp(shot).resize(1200, 630).jpeg({ quality: 88, mozjpeg: true }).toFile(join('public/og', card.file));
  console.log(`✓ public/og/${card.file}`);
}
