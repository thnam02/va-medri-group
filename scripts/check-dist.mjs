// Kiểm tra bản build trong dist/ (chạy sau `astro build` với BASE_PATH, xem npm run verify):
// - mọi đường dẫn nội bộ (href, src, srcset, ảnh chia sẻ, canonical, hreflang) nằm dưới thư mục gốc
//   của web và trỏ tới file có thật; neo #id tồn tại trên trang đích;
// - mỗi trang có đúng một h1, có title, description, canonical; cặp hreflang trỏ qua lại;
// - sitemap chỉ chứa trang có thật, không chứa trang noindex (như trang chuyển hướng);
// - không còn chữ tạm trên trang (cảnh báo khi đang là bản dựng thử, lỗi khi sampleContent: false).
// Không dùng thư viện ngoài, chỉ đọc file.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { parse } from 'yaml';

const DIST = 'dist';
const BASE = (process.env.BASE_PATH ?? '/').replace(/\/?$/, '/');
const SITE = (process.env.SITE_URL ?? 'https://thnam02.github.io').replace(/\/$/, '');
const ORIGIN_BASE = SITE + BASE;

const settings = parse(readFileSync('src/content/settings/site.yml', 'utf8')) ?? {};
const launch = settings.sampleContent === false;

/** Chữ không được xuất hiện trên trang công khai. */
const FORBIDDEN = [
  'TODO',
  '(mẫu)',
  'Nội dung mẫu',
  '(sample)',
  'Sample content',
  'MVP',
  'Nhóm nghiên cứu SVAU – Trường Đại học Y Hà Nội',
  ...(launch ? ['Bản dựng thử', 'Preview build'] : []),
];

const errors = [];
const warnings = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);
const warn = (file, msg) => warnings.push(`${file}: ${msg}`);

if (!existsSync(DIST)) {
  console.error('Chưa có dist/. Chạy `npm run build` trước.');
  process.exit(1);
}

/** Tất cả file HTML trong dist/, trừ trang quản trị. */
function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === 'admin' && dir === DIST ? [] : walk(path);
    return path.endsWith('.html') ? [path] : [];
  });
}
const htmlFiles = walk(DIST);
const rel = (file) => relative(DIST, file).split(sep).join('/');

/** Đường dẫn trong site (đã bỏ thư mục gốc) → file trong dist, hoặc null. */
function resolvePath(sitePath) {
  const clean = decodeURIComponent(sitePath.split(/[?#]/)[0]);
  const candidates = clean.endsWith('/')
    ? [join(DIST, clean, 'index.html')]
    : [join(DIST, clean), join(DIST, clean, 'index.html'), join(DIST, `${clean}.html`)];
  return candidates.find((c) => existsSync(c) && statSync(c).isFile()) ?? null;
}

/** URL nội bộ (tương đối gốc hoặc tuyệt đối cùng site) → { file, hash } hoặc lỗi. */
function resolveUrl(url) {
  let path;
  if (url.startsWith(ORIGIN_BASE)) path = '/' + url.slice(ORIGIN_BASE.length);
  else if (url.startsWith(SITE + '/')) return { error: `link tới ${url} nằm ngoài thư mục gốc ${BASE}` };
  else if (url.startsWith('/')) {
    if (!url.startsWith(BASE)) return { error: `đường dẫn "${url}" thiếu thư mục gốc ${BASE}` };
    path = '/' + url.slice(BASE.length);
  } else return null; // không phải link nội bộ
  const hash = url.includes('#') ? url.slice(url.indexOf('#') + 1) : '';
  const file = resolvePath(path);
  if (!file) return { error: `"${url}" không trỏ tới file nào trong dist/` };
  return { file, hash };
}

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`, 'i'));
  return m ? m[1].replace(/&amp;/g, '&') : undefined;
};

const pages = new Map(); // file → { html, ids, alternates: Map(lang → url), canonical }
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const alternates = new Map();
  for (const m of html.matchAll(/<link\b[^>]*rel="alternate"[^>]*>/g)) {
    const lang = attr(m[0], 'hreflang');
    const href = attr(m[0], 'href');
    if (lang && href) alternates.set(lang, href);
  }
  const canonical = attr(html.match(/<link\b[^>]*rel="canonical"[^>]*>/)?.[0] ?? '', 'href');
  pages.set(file, { html, ids, alternates, canonical });
}

for (const [file, page] of pages) {
  const name = rel(file);
  const { html } = page;

  // --- Cấu trúc trang
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) err(name, `cần đúng 1 thẻ h1, đang có ${h1}`);
  if (!/<title>[^<]+<\/title>/.test(html)) err(name, 'thiếu <title>');
  if (!/<meta name="description" content="[^"]+"/.test(html)) err(name, 'thiếu meta description');
  const noindex = /<meta name="robots" content="noindex"/.test(html);
  if (!page.canonical && !noindex) err(name, 'thiếu canonical');

  // --- Link và tài nguyên nội bộ
  const urls = [];
  for (const m of html.matchAll(/<(a|link|img|script|source|iframe)\b[^>]*>/gi)) {
    for (const key of ['href', 'src']) {
      const v = attr(m[0], key);
      if (v) urls.push(v);
    }
    const srcset = attr(m[0], 'srcset');
    if (srcset) urls.push(...srcset.split(',').map((s) => s.trim().split(/\s+/)[0]).filter(Boolean));
  }
  for (const m of html.matchAll(/<meta\b[^>]*property="og:(image|url)"[^>]*>/g)) {
    const v = attr(m[0], 'content');
    if (v) urls.push(v);
  }
  for (const url of urls) {
    if (/^(https?:)?\/\//.test(url) && !url.startsWith(SITE)) continue; // trang ngoài
    if (/^(mailto|tel|data|javascript):/i.test(url)) continue;
    if (url.startsWith('#')) {
      const id = url.slice(1);
      if (id && !page.ids.has(decodeURIComponent(id))) err(name, `neo "${url}" không có trên trang`);
      continue;
    }
    const r = resolveUrl(url);
    if (r === null) {
      err(name, `link tương đối "${url}" (dùng route()/withBase())`);
      continue;
    }
    if (r.error) {
      err(name, r.error);
      continue;
    }
    if (r.hash && r.file.endsWith('.html')) {
      const target = pages.get(r.file);
      if (target && !target.ids.has(decodeURIComponent(r.hash))) err(name, `neo "${url}" không có trên trang đích`);
    }
  }

  // --- hreflang trỏ qua lại
  for (const [lang, url] of page.alternates) {
    if (lang === 'x-default') continue;
    const r = resolveUrl(url);
    if (!r || r.error) continue; // đã báo ở trên nếu sai
    const back = pages.get(r.file);
    if (!back) continue;
    const backUrls = [...back.alternates.values()];
    if (page.canonical && !backUrls.includes(page.canonical)) {
      err(name, `hreflang ${lang} → ${rel(r.file)} nhưng trang đó không trỏ ngược lại`);
    }
  }

  // --- Chữ tạm
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  for (const phrase of FORBIDDEN) {
    if (text.includes(phrase)) (launch ? err : warn)(name, `còn chữ tạm "${phrase}"`);
  }
}

// --- Sitemap
const sitemapFiles = existsSync(DIST) ? readdirSync(DIST).filter((f) => /^sitemap-\d+\.xml$/.test(f)) : [];
for (const sm of sitemapFiles) {
  const xml = readFileSync(join(DIST, sm), 'utf8');
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const r = resolveUrl(m[1]);
    if (!r || r.error) err(sm, r?.error ?? `URL lạ ${m[1]}`);
    else if (/<meta name="robots" content="noindex"/.test(pages.get(r.file)?.html ?? '')) {
      err(sm, `${m[1]} mang noindex (trang chuyển hướng?) nhưng nằm trong sitemap; thêm vào MOVED trong astro.config.mjs`);
    }
    if (m[1].includes('ho-so-mau')) err(sm, 'hồ sơ mẫu nằm trong sitemap');
  }
}

for (const w of warnings) console.warn(`⚠ ${w}`);
if (errors.length > 0) {
  for (const e of errors) console.error(`✗ ${e}`);
  console.error(`\n${errors.length} lỗi trong dist/.`);
  process.exit(1);
}
console.log(
  `✓ dist/ hợp lệ: ${pages.size} trang, link nội bộ đều tới file có thật` +
    (warnings.length ? ` (${warnings.length} cảnh báo chữ tạm)` : '') +
    '.',
);
