// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Địa chỉ web và thư mục gốc đặt bằng biến môi trường lúc build:
// - GitHub Pages với tên miền riêng (.github/workflows/deploy.yml): SITE_URL=https://vamri-group.com, BASE_PATH=/
// - Tên miền riêng hoặc Cloudflare Pages: chỉ cần SITE_URL, BASE_PATH để trống.
// Chạy trên máy (npm run dev) không cần đặt gì.
const site = process.env.SITE_URL ?? 'https://vamri-group.com';
const base = process.env.BASE_PATH ?? '/';
const baseNoSlash = base.replace(/\/$/, '');

// Địa chỉ cũ của các trang đã gộp: chỉ còn trang chuyển hướng (src/views/RedirectView.astro),
// không đưa vào sitemap. Trang danh mục Dự án đã gộp vào trang Nghiên cứu (trang từng dự án vẫn ở /du-an/<slug>/).
const MOVED = ['/du-an/', '/en/projects/'];

// Bộ chữ (chọn trên trang mẫu ngày 05/12/2026): Newsreader cho tiêu đề (bản có trục cỡ quang học, tự đổi nét theo
// cỡ chữ), Inter cho thân bài, JetBrains Mono cho ngày, nơi công bố, nhãn. Chỉ nạp phần Latin và tiếng Việt: phần
// tiếng Việt đã có đủ ă, đ, ơ, ư và mọi dấu, không cần phần Latin mở rộng. Tên nhóm trong logo giữ Montserrat,
// bản cắt còn các ký tự Latin cơ bản (scripts/logo/build_logo.py).
const LATIN =
  'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
const VIETNAMESE =
  'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB';
/**
 * Một biến thể (phần Latin hoặc tiếng Việt) của chữ biến thiên trong gói Fontsource.
 * @param {string} pkg tên gói trong @fontsource-variable
 * @param {string} axis wght hoặc opsz
 * @param {string} weight dải độ đậm, ví dụ "100 900"
 * @param {'latin' | 'vietnamese'} subset
 */
const fontsource = (pkg, axis, weight, subset) => ({
  src: /** @type {[string]} */ ([`./node_modules/@fontsource-variable/${pkg}/files/${pkg}-${subset}-${axis}-normal.woff2`]),
  weight,
  style: /** @type {'normal'} */ ('normal'),
  unicodeRange: /** @type {[string]} */ ([subset === 'latin' ? LATIN : VIETNAMESE]),
});

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  server: { port: 4322 },
  i18n: {
    defaultLocale: 'vi',
    locales: ['vi', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  // Logo đối tác dạng SVG (quốc huy hơn 130 KB, logo SVAU hơn 70 KB) được chuyển thành ảnh WebP đúng cỡ hiển thị
  // (PartnerMark, format="webp"). Các SVG này là file trong repo, không lấy từ nơi khác. Ảnh SVG không ghi format
  // thì vẫn giữ nguyên SVG.
  image: { dangerouslyProcessSVG: true },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Newsreader',
      cssVariable: '--font-display',
      fallbacks: ['Georgia', 'serif'],
      options: {
        variants: [fontsource('newsreader', 'opsz', '200 800', 'latin'), fontsource('newsreader', 'opsz', '200 800', 'vietnamese')],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Inter',
      cssVariable: '--font-text',
      fallbacks: ['system-ui', 'sans-serif'],
      options: {
        variants: [fontsource('inter', 'wght', '100 900', 'latin'), fontsource('inter', 'wght', '100 900', 'vietnamese')],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'JetBrains Mono',
      cssVariable: '--font-meta',
      fallbacks: ['ui-monospace', 'monospace'],
      options: {
        variants: [fontsource('jetbrains-mono', 'wght', '100 800', 'latin'), fontsource('jetbrains-mono', 'wght', '100 800', 'vietnamese')],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Montserrat Logo',
      cssVariable: '--font-logo',
      fallbacks: ['sans-serif'],
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/montserrat-logo.woff2'],
            weight: '100 900',
            style: 'normal',
            unicodeRange: ['U+0020-007E'],
          },
        ],
      },
    },
  ],
  integrations: [
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname.slice(baseNoSlash.length) || '/';
        return !path.startsWith('/admin/') && !MOVED.includes(path);
      },
    }),
  ],
});
