// Làm ảnh chia sẻ mạng xã hội (1200×630), cùng phong cách hero trang chủ: nền xanh Y Hà Nội với vùng navy
// quanh địa cầu chấm điểm (src/lib/globe.ts, cùng phép chiếu và các cung nối Hà Nội – Australia như
// HeroArt.astro).
//  - Ảnh chung và ảnh trang Quỹ MEDSEED (public/og/*.jpg, chữ ở cards.mjs): logo, dòng chữ lớn, ô đơn vị
//    khởi xướng bên trái, địa cầu bên phải.
//  - Ảnh riêng từng hồ sơ thành viên (public/og/people/<slug>-<vi|en>.jpg): vai trò, họ tên, học hàm học vị
//    hoặc chức vụ, đơn vị và hướng nghiên cứu bên trái; ảnh chân dung (chỉ khi photoConsent) trên nền địa
//    cầu bên phải. Mã băm từng ảnh ghi vào src/lib/og-people.json để trang hồ sơ gắn ?v= (mạng xã hội tải
//    lại khi ảnh đổi). Bỏ qua hồ sơ mẫu, người tạm ẩn và người chưa có trang hồ sơ (như hasProfile()).
//  - Ảnh riêng từng hướng nghiên cứu (public/og/areas/<slug>-<vi|en>.jpg: tên, mô tả, ảnh của hướng) và từng dự án
//    (public/og/projects/<slug>-<vi|en>.jpg: trạng thái, tên dự án, nhóm thực hiện, hướng; hình của dự án khi có).
//    Mã băm ghi vào src/lib/og-pages.json để trang hướng, trang dự án gắn ?v=.
// Dựng trang HTML (chữ của web, logo, ảnh và địa cầu nhúng thẳng vào trang), chụp bằng Chrome không giao
// diện, rồi nén sang JPEG bằng sharp. Chạy tay khi đổi chữ, logo hoặc hồ sơ thành viên: npm run og
// Cần Node đọc được TypeScript (từ 22.18 / 23.6) để nạp globe.ts và ui.ts. Chrome mặc định ở đường dẫn
// macOS; máy khác đặt biến CHROME=/đường/dẫn/tới/chrome.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import YAML from 'yaml';
import { t } from '../../src/i18n/ui.ts';
import { buildArcs, buildGlobe } from '../../src/lib/globe.ts';
import { cards } from './cards.mjs';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
/** Chữ của web: Montserrat cho mọi chữ (tên nhóm, tiêu đề, nhãn), hai phần Latin và tiếng Việt, nhúng thẳng vào
 *  trang. */
const fontFile = (pkg, subset, axis = 'wght') =>
  `node_modules/@fontsource-variable/${pkg}/files/${pkg}-${subset}-${axis}-normal.woff2`;
const b64 = (file) => readFileSync(file).toString('base64');
const dataUri = (file) => `data:${file.endsWith('.svg') ? 'image/svg+xml' : 'image/png'};base64,${b64(file)}`;
const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** Logo đối tác: logo.svg hoặc logo.png trong thư mục đối tác. */
function partnerLogo(id) {
  for (const name of ['logo.svg', 'logo.png']) {
    try {
      return dataUri(`src/content/partners/${id}/${name}`);
    } catch {}
  }
  throw new Error(`Không tìm thấy logo của đối tác "${id}"`);
}

/* ---------- Địa cầu: cùng phép chiếu và cung nối (buildArcs) với HeroArt.astro (bản tĩnh) ---------- */
const SIZE = 800;
const R = 300;
const globe = buildGlobe({ size: SIZE, radius: R, lon0: 128, lat0: -8, step: 1.5 });
const C = globe.center;
const r1 = (n) => Math.round(n * 10) / 10;
const pct = (n) => `${r1((n / SIZE) * 100)}%`;
const hanoi = globe.project(105.85, 21.03);
const saigon = globe.project(106.66, 10.78);
/** Đầu cung tại Australia: thành phố của các cơ sở trong src/content/institutions (như trên hero, nhưng không lọc
 *  theo thành viên hiện tại), tọa độ là trung bình các cơ sở, trọng số là số cơ sở. */
const auCities = new Map();
for (const file of readdirSync('src/content/institutions').filter((name) => name.endsWith('.yml'))) {
  const data = YAML.parse(readFileSync(join('src/content/institutions', file), 'utf8'));
  if (data.country !== 'au') continue;
  const city = auCities.get(data.city) ?? { name: data.city, lon: 0, lat: 0, weight: 0 };
  city.lon += data.lon;
  city.lat += data.lat;
  city.weight += 1;
  auCities.set(data.city, city);
}
const cities = buildArcs(
  globe.project,
  hanoi,
  [...auCities.values()].map((city) => ({ ...city, lon: city.lon / city.weight, lat: city.lat / city.weight })),
);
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

/* ---------- Khung trang dùng chung ----------
   Màu theo src/styles/tokens.css: nền xanh Y Hà Nội --c-hero, vùng navy --c-ink quanh địa cầu, chữ phụ
   --c-on-ink-2, điểm nhấn đỏ sáng / vàng SVAU (--c-brand-vn-on-ink, --c-brand-au-on-ink, --c-highlight-soft),
   dải "cầu nối". gx, gy, size: tâm và đường kính địa cầu. */
const MARK = dataUri('public/brand/va-medri-mark-reverse.svg');
const VI_RANGE =
  'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB';
/** @font-face cho một họ chữ: phần tiếng Việt khai báo trước kèm dải ký tự, phần Latin sau. */
const faces = (family, pkg, weights, axis) =>
  `@font-face{font-family:${family};src:url(data:font/woff2;base64,${b64(fontFile(pkg, 'vietnamese', axis))}) format('woff2');font-weight:${weights};unicode-range:${VI_RANGE}}\n` +
  `@font-face{font-family:${family};src:url(data:font/woff2;base64,${b64(fontFile(pkg, 'latin', axis))}) format('woff2');font-weight:${weights}}`;
const FONT_CSS = faces('M', 'montserrat', '100 900');

function page({ lang, gx, gy, size, css, body }) {
  const art = (size / (2 * R)) * SIZE;
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>
${FONT_CSS}
*{margin:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden}
body{position:relative;font-family:M,sans-serif;color:#fff;background:
 radial-gradient(60% 80% at 0% 0%,color-mix(in srgb,#fff 12%,transparent) 0,transparent 70%),
 radial-gradient(circle at ${gx}px ${gy}px,#0e2a4f 0,#0e2a4f ${size * 0.6}px,#15365f ${size * 0.74}px,#0a4785 ${size}px,#0c5aa8 ${size * 1.5}px)}
.art{position:absolute;left:${gx - art / 2}px;top:${gy - art / 2}px;width:${art}px;height:${art}px}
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
.place strong{font-size:17px;font-weight:600}
.place span{font-family:M,sans-serif;font-size:11px;font-weight:500;letter-spacing:.1em;text-transform:uppercase;color:#c3d2e6}
.place--vn{border-color:#ff8fab;transform:translate(calc(-100% - 18px),calc(-100% - 6px))}
.place--au{border-color:#ffa507;transform:translate(calc(-100% - 18px),16px)}
.main{position:absolute;left:72px;top:60px}
.lockup{display:flex;align-items:center;gap:16px}
.lockup img{width:58px;height:58px}
.name{font-family:M,sans-serif;font-size:40px;font-weight:800;letter-spacing:-.01em;white-space:nowrap}
.name span{font-weight:400;color:#ff8fab}
.bar{width:88px;height:5px;margin:34px 0 26px;background:linear-gradient(90deg,#ff8fab 0%,#ffa507 100%)}
.headline{font-family:M,sans-serif;font-weight:600;line-height:1.3;letter-spacing:-.02em}
.headline span{display:block;white-space:nowrap}
.sub{margin-top:18px;font-size:25px;font-weight:500;line-height:1.35;text-wrap:balance}
.line{margin-top:12px;font-size:20px;font-weight:500;line-height:1.45;text-wrap:balance;color:#c3d2e6}
${css}
</style></head><body>${body}
<script>
// Thu nhỏ dòng chữ lớn cho tới khi dòng dài nhất vừa cột trái (đợi font tải xong mới đo).
// Tên dài (.title, tự xuống dòng) thì thu nhỏ cho tới khi không cao quá data-max.
document.fonts.ready.then(() => {
  const box = document.querySelector('.headline');
  if (box) {
    let size = parseFloat(getComputedStyle(box).fontSize);
    const fits = () => [...box.children].every((line) => line.scrollWidth <= box.clientWidth);
    while (!fits() && size > 28) box.style.fontSize = --size + 'px';
  }
  const title = document.querySelector('.title');
  if (title) {
    let size = parseFloat(getComputedStyle(title).fontSize);
    while (title.scrollHeight > Number(title.dataset.max) && size > 26) title.style.fontSize = --size + 'px';
  }
});
</script></body></html>`;
}

const lockup = `<div class="lockup"><img src="${MARK}" alt=""><span class="name">VA-MedRI<span> Group</span></span></div>`;
const place = (cls, p, [name, country]) =>
  `<p class="place place--${cls}" style="left:${pct(p.x)};top:${pct(p.y)}"><strong>${esc(name)}</strong><span>${esc(country)}</span></p>`;

/** Ảnh chung và ảnh Quỹ MEDSEED: địa cầu đường kính 520px, tâm (935, 318); cột chữ rộng 580px. */
function brandCard(card) {
  const logos = card.logos.map((id) => `<img src="${partnerLogo(id)}" alt="">`).join('');
  const lines = card.headline.map((line) => `<span>${esc(line)}</span>`).join('');
  return page({
    lang: card.lang,
    gx: 935,
    gy: 318,
    size: 520,
    css: `.main{width:580px}
.kicker{margin-top:14px;font-family:M,sans-serif;font-size:13px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap;color:#c3d2e6}
.headline{font-size:${card.headline.length === 1 ? 80 : 54}px}
.partners{position:absolute;left:72px;bottom:52px;display:flex;align-items:center;gap:22px;padding:14px 24px;background:#fff}
.partners::before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:linear-gradient(90deg,#c61e54 0%,#f04f01 55%,#ffa507 100%)}
.partners span{font-family:M,sans-serif;font-size:13px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;color:#0e2a4f}
.partners img{height:48px;width:auto}`,
    body: `<div class="art">${globeSvg}${place('vn', hanoi, card.places.vn)}${place('au', sydney, card.places.au)}</div>
<div class="main">${lockup}${card.kicker ? `<p class="kicker">${esc(card.kicker)}</p>` : ''}<div class="bar"></div>
<h1 class="headline">${lines}</h1>${card.sub ? `<p class="sub">${esc(card.sub)}</p>` : ''}${card.line ? `<p class="line">${esc(card.line)}</p>` : ''}</div>
<div class="partners"><span>${esc(card.footLabel)}</span>${logos}</div>`,
  });
}

/* ---------- Hồ sơ thành viên ---------- */
const settings = YAML.parse(readFileSync('src/content/settings/site.yml', 'utf8'));
const term = settings.currentTerm;
const areas = Object.fromEntries(
  readdirSync('src/content/areas')
    .filter((file) => file.endsWith('.yml'))
    .map((file) => [file.replace(/\.yml$/, ''), YAML.parse(readFileSync(join('src/content/areas', file), 'utf8'))]),
);
/** Trường theo ngôn ngữ: bản EN (field_en) nếu có, không thì bản VI. */
const loc = (record, field, lang) => (lang === 'en' && record?.[`${field}_en`]) || record?.[field] || '';
const GROUPS = ['leader', 'committee', 'mentor', 'lead', 'member'];

/** Người có trang hồ sơ (như hasProfile() trong src/lib/content.ts), trừ hồ sơ mẫu và người tạm ẩn. */
function loadPeople() {
  return readdirSync('src/content/people', { withFileTypes: true }).flatMap((entry) => {
    if (!entry.isDirectory()) return [];
    const dir = join('src/content/people', entry.name);
    let source;
    try {
      source = readFileSync(join(dir, 'index.md'), 'utf8');
    } catch {
      return [];
    }
    const data = YAML.parse(source.split(/^---\s*$/m)[1]);
    if (data.sample || data.hidden) return [];
    const hasProfile = Boolean(
      data.bio?.trim() ||
        data.bio_en?.trim() ||
        (data.photo && data.photoConsent) ||
        data.position?.trim() ||
        data.interests?.length ||
        data.education?.length ||
        data.publications?.length ||
        data.patents?.length ||
        data.awards?.length ||
        Object.values(data.links ?? {}).some(Boolean),
    );
    return hasProfile ? [{ id: entry.name, dir, data }] : [];
  });
}

/**
 * Ảnh hồ sơ: ảnh chân dung 4:5 bên phải trên nền địa cầu (người chưa đồng ý dùng ảnh thì hiện địa cầu đầy
 * đủ); bên trái là vai trò tại nhóm (vàng), họ tên, học hàm học vị hoặc chức vụ, đơn vị; góc dưới là hướng
 * nghiên cứu của vai trò.
 */
async function personCard({ dir, data }, lang) {
  const roles = [...(data.roles ?? [])].sort(
    (a, b) => String(b.term).localeCompare(String(a.term)) || GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group),
  );
  const current = roles.filter((role) => role.term === term);
  const main = current[0] ?? roles[0];
  const status =
    roles.length > 0 && current.length === 0 ? t(lang, 'person.alumni') : main ? t(lang, `person.group.${main.group}`) : '';
  // Chức danh tự ghi của vai trò hiện tại đầu tiên có chức danh (vai trò trưởng nhóm thường không ghi), bỏ phần lặp
  // lại vai trò sau dấu gạch ("Tiến sĩ, Bác sĩ – Người hướng dẫn khoa học").
  const titled = current.length > 0 ? (current.find((role) => role.title) ?? main) : main;
  const title = titled?.title ? loc(titled, 'title', lang).split(' – ')[0].trim() : '';
  const position = loc(data, 'position', lang).split('\n').map((line) => line.trim()).filter(Boolean)[0] ?? '';
  const units = (loc(data, 'cardAffiliation', lang) || loc(data, 'affiliation', lang))
    .split(';')
    .map((unit) => unit.trim())
    .filter(Boolean);
  const affiliation = units.length > 0 && !position.includes(units[0]) ? units.slice(0, 2).join(' · ') : '';
  // Dòng chữ trắng lớn: chức danh, không có thì chức vụ, không có nữa thì đơn vị.
  const lineA = title || position || affiliation;
  const lineB = title ? position : '';
  const lineC = lineA === affiliation ? '' : affiliation;
  const area = main?.area ? loc(areas[main.area], 'name', lang) : '';
  /** Ưu tiên xuống dòng sau dấu phẩy: mỗi đoạn một khối inline-block (đoạn quá dài vẫn tự ngắt bên trong). */
  const seg = (text) =>
    text
      .split(/(?<=,)\s+/)
      .map((part) => `<span class="seg">${esc(part)}</span>`)
      .join(' ');

  let photo = '';
  if (data.photo && data.photoConsent) {
    const buffer = await sharp(join(dir, data.photo)).resize(680, 850, { fit: 'cover' }).jpeg({ quality: 88 }).toBuffer();
    photo = `data:image/jpeg;base64,${buffer.toString('base64')}`;
  }

  return page({
    lang,
    gx: photo ? 960 : 935,
    gy: photo ? 305 : 318,
    size: photo ? 500 : 520,
    css: `.main{width:640px}
.lockup img{width:46px;height:46px}.lockup .name{font-size:30px}
.role{margin-top:48px;font-family:M,sans-serif;font-size:15px;font-weight:500;letter-spacing:.1em;text-transform:uppercase;color:#ffcc66}
.headline{margin-top:10px;font-size:68px}
.bar{margin:28px 0 4px}
.sub,.line{text-wrap:pretty}
.seg{display:inline-block}
.art--dim{opacity:.5}
.photo{position:absolute;left:790px;top:92px;width:340px;height:425px;margin:0;box-shadow:0 24px 60px rgba(7,20,40,.45)}
.photo img{display:block;width:100%;height:100%;object-fit:cover}
.photo::after{content:"";position:absolute;left:0;right:0;bottom:-6px;height:6px;background:linear-gradient(90deg,#ff8fab 0%,#ffa507 100%)}
.area{position:absolute;left:72px;bottom:60px;display:grid;gap:6px;padding-left:16px;border-left:4px solid #ffa507}
.area span{font-family:M,sans-serif;font-size:12px;font-weight:500;letter-spacing:.1em;text-transform:uppercase;color:#c3d2e6}
.area strong{font-family:M,sans-serif;font-size:24px;font-weight:600}`,
    body: `${photo ? `<div class="art art--dim">${globeSvg}</div><figure class="photo"><img src="${photo}" alt=""></figure>` : `<div class="art">${globeSvg}</div>`}
<div class="main">${lockup}${status ? `<p class="role">${esc(status)}</p>` : ''}
<h1 class="headline"><span>${esc(data.name)}</span></h1><div class="bar"></div>
${lineA ? `<p class="sub">${seg(lineA)}</p>` : ''}${lineB ? `<p class="line">${seg(lineB)}</p>` : ''}${lineC ? `<p class="line">${seg(lineC)}</p>` : ''}</div>
${area ? `<div class="area"><span>${esc(lang === 'en' ? 'Research area' : 'Hướng nghiên cứu')}</span><strong>${esc(area)}</strong></div>` : ''}`,
  });
}

/* ---------- Hướng nghiên cứu và dự án ---------- */
/** Phần đầu (frontmatter) của một file Markdown. */
const frontmatter = (file) => YAML.parse(readFileSync(file, 'utf8').split(/^---\s*$/m)[1]);
const tryFrontmatter = (file) => {
  try {
    return frontmatter(file);
  } catch {
    return undefined;
  }
};
/** Họ tên mọi thành viên (cả người chưa có trang hồ sơ), để ghi nhóm thực hiện dự án. */
const names = Object.fromEntries(
  readdirSync('src/content/people', { withFileTypes: true }).flatMap((entry) => {
    const data = entry.isDirectory() ? tryFrontmatter(join('src/content/people', entry.name, 'index.md')) : undefined;
    return data && !data.sample && !data.hidden ? [[entry.name, data.name]] : [];
  }),
);
const CARD_CSS = `.lockup img{width:46px;height:46px}.lockup .name{font-size:30px}
.role{margin-top:44px;font-family:M,sans-serif;font-size:15px;font-weight:500;letter-spacing:.1em;text-transform:uppercase;color:#ffcc66}
.title{margin-top:12px;font-family:M,sans-serif;font-weight:600;line-height:1.3;letter-spacing:-.02em;text-wrap:balance}
.kicker{margin-top:10px;font-family:M,sans-serif;font-size:14px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;color:#c3d2e6}
.bar{margin:26px 0 4px}
.line{text-wrap:pretty}
.clamp{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden}
.art--dim{opacity:.5}
.photo{position:absolute;left:790px;top:92px;width:340px;height:425px;margin:0;box-shadow:0 24px 60px rgba(7,20,40,.45)}
.photo img{display:block;width:100%;height:100%;object-fit:cover}
.photo--figure{padding:18px;background:#fff}
.photo--figure img{object-fit:contain}
.photo::after{content:"";position:absolute;left:0;right:0;bottom:-6px;height:6px;background:linear-gradient(90deg,#ff8fab 0%,#ffa507 100%)}
.area{position:absolute;left:72px;bottom:56px;display:grid;gap:6px;padding-left:16px;border-left:4px solid #ffa507}
.area span{font-family:M,sans-serif;font-size:12px;font-weight:500;letter-spacing:.1em;text-transform:uppercase;color:#c3d2e6}
.area strong{font-family:M,sans-serif;font-size:24px;font-weight:600}`;

/** Ảnh nhúng: cắt khung 4:5 (ảnh chụp) hoặc giữ trọn (sơ đồ) trên nền trắng. */
async function embed(file, contain) {
  const image = sharp(file).resize(680, 850, contain ? { fit: 'inside' } : { fit: 'cover', position: 'centre' });
  const buffer = await image.jpeg({ quality: 88 }).toBuffer();
  return `data:image/jpeg;base64,${buffer.toString('base64')}`;
}

/** Ảnh một hướng: nhãn, tên hướng (bản VI kèm tên tiếng Anh), mô tả bên trái; ảnh của hướng bên phải. */
async function areaCard(data, lang) {
  const photo = data.cover ? await embed(join('src/content/areas', data.cover), false) : '';
  const name = loc(data, 'name', lang);
  return page({
    lang,
    gx: photo ? 960 : 935,
    gy: photo ? 305 : 318,
    size: photo ? 500 : 520,
    css: `.main{width:${photo ? 660 : 600}px}${CARD_CSS}
.title{font-size:60px}`,
    body: `${photo ? `<div class="art art--dim">${globeSvg}</div><figure class="photo"><img src="${photo}" alt=""></figure>` : `<div class="art">${globeSvg}</div>`}
<div class="main">${lockup}<p class="role">${esc(t(lang, 'research.area'))}</p>
<h1 class="title" data-max="150">${esc(name)}</h1>${lang === 'vi' && data.name_en ? `<p class="kicker">${esc(data.name_en)}</p>` : ''}<div class="bar"></div>
<p class="line clamp">${esc(loc(data, 'summary', lang))}</p></div>`,
  });
}

/** Ảnh một dự án: nhãn trạng thái, tên dự án, nhóm thực hiện bên trái, hướng ở góc dưới; hình của dự án (nếu có) bên phải. */
async function projectCard(id, vi, en, lang) {
  const dir = join('src/content/projects', id);
  const photo = vi.cover ? await embed(join(dir, vi.cover), true) : '';
  const title = (lang === 'en' && en?.title) || vi.title;
  const team = [...new Set([...(vi.leads ?? []), ...(vi.members ?? []), ...(vi.mentors ?? [])])]
    .map((person) => names[person])
    .filter(Boolean);
  const SHOWN = 3;
  const teamLine = team.length
    ? `${t(lang, 'project.team')}: ${team.slice(0, SHOWN).join(', ')}${team.length > SHOWN ? ` +${team.length - SHOWN}` : ''}`
    : '';
  const area = areas[vi.area] ? loc(areas[vi.area], 'name', lang) : '';
  const size = title.length > 130 ? 34 : title.length > 90 ? 40 : 46;
  return page({
    lang,
    gx: photo ? 960 : 935,
    gy: photo ? 305 : 318,
    size: photo ? 500 : 520,
    css: `.main{width:${photo ? 680 : 620}px}${CARD_CSS}
.title{font-size:${size}px}`,
    body: `${photo ? `<div class="art art--dim">${globeSvg}</div><figure class="photo photo--figure"><img src="${photo}" alt=""></figure>` : `<div class="art">${globeSvg}</div>`}
<div class="main">${lockup}<p class="role">${esc(`${t(lang, 'project.kind')} · ${t(lang, `status.${vi.status}`)}`)}</p>
<h1 class="title" data-max="200">${esc(title)}</h1><div class="bar"></div>
${teamLine ? `<p class="line">${esc(teamLine)}</p>` : ''}</div>
${area ? `<div class="area"><span>${esc(t(lang, 'research.area'))}</span><strong>${esc(area)}</strong></div>` : ''}`,
  });
}

/* ---------- Chụp ---------- */
const tmp = mkdtempSync(join(tmpdir(), 'og-'));
async function shoot(html, name, out) {
  const file = join(tmp, `${name}.html`);
  const shot = join(tmp, `${name}.png`);
  writeFileSync(file, html);
  execFileSync(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--window-size=1200,630',
    '--virtual-time-budget=5000',
    `--screenshot=${shot}`,
    `file://${file}`,
  ], { stdio: 'ignore' });
  await sharp(shot).resize(1200, 630).jpeg({ quality: 88, mozjpeg: true }).toFile(out);
  console.log(`✓ ${out}`);
  return out;
}

for (const card of cards) {
  await shoot(brandCard(card), card.file.replace(/\.jpg$/, ''), join('public/og', card.file));
}

// Làm lại toàn bộ ảnh hồ sơ (xoá ảnh của người đã ẩn hoặc đã bỏ), kèm mã băm để trang hồ sơ gắn ?v=.
const PEOPLE_DIR = 'public/og/people';
rmSync(PEOPLE_DIR, { recursive: true, force: true });
mkdirSync(PEOPLE_DIR, { recursive: true });
const manifest = {};
for (const person of loadPeople()) {
  for (const lang of ['vi', 'en']) {
    const key = `${person.id}-${lang}`;
    const out = await shoot(await personCard(person, lang), key, join(PEOPLE_DIR, `${key}.jpg`));
    manifest[key] = createHash('sha256').update(readFileSync(out)).digest('hex').slice(0, 10);
  }
}
const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync('src/lib/og-people.json', `${JSON.stringify(sorted, null, 2)}\n`);
console.log(`✓ src/lib/og-people.json (${Object.keys(sorted).length} ảnh hồ sơ)`);

// Ảnh từng hướng và từng dự án (làm lại toàn bộ), mã băm ghi vào src/lib/og-pages.json.
const pages = {};
const hash = (file) => createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10);
for (const kind of ['areas', 'projects']) {
  rmSync(join('public/og', kind), { recursive: true, force: true });
  mkdirSync(join('public/og', kind), { recursive: true });
}
for (const [id, data] of Object.entries(areas)) {
  for (const lang of ['vi', 'en']) {
    const out = await shoot(await areaCard(data, lang), `area-${id}-${lang}`, join('public/og/areas', `${id}-${lang}.jpg`));
    pages[`areas/${id}-${lang}`] = hash(out);
  }
}
for (const entry of readdirSync('src/content/projects', { withFileTypes: true }).filter((item) => item.isDirectory())) {
  const vi = tryFrontmatter(join('src/content/projects', entry.name, 'index.vi.md'));
  if (!vi) continue;
  const en = tryFrontmatter(join('src/content/projects', entry.name, 'index.en.md'));
  for (const lang of ['vi', 'en']) {
    const out = await shoot(
      await projectCard(entry.name, vi, en, lang),
      `project-${entry.name}-${lang}`,
      join('public/og/projects', `${entry.name}-${lang}.jpg`),
    );
    pages[`projects/${entry.name}-${lang}`] = hash(out);
  }
}
const sortedPages = Object.fromEntries(Object.entries(pages).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync('src/lib/og-pages.json', `${JSON.stringify(sortedPages, null, 2)}\n`);
console.log(`✓ src/lib/og-pages.json (${Object.keys(sortedPages).length} ảnh hướng và dự án)`);
