// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Địa chỉ web và thư mục gốc đặt bằng biến môi trường lúc build:
// - GitHub Pages với tên miền riêng (.github/workflows/deploy.yml): SITE_URL=https://vamri-group.com, BASE_PATH=/
// - Tên miền riêng hoặc Cloudflare Pages: chỉ cần SITE_URL, BASE_PATH để trống.
// Chạy trên máy (npm run dev) không cần đặt gì.
const site = process.env.SITE_URL ?? 'https://vamri-group.com';
const base = process.env.BASE_PATH ?? '/';
const baseNoSlash = base.replace(/\/$/, '');

// Địa chỉ cũ của các trang đã gộp: chỉ còn trang chuyển hướng (src/views/RedirectView.astro),
// không đưa vào sitemap. Trang Nghiên cứu đã gộp vào trang Dự án.
const MOVED = ['/nghien-cuu/', '/en/research/'];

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
  integrations: [
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname.slice(baseNoSlash.length) || '/';
        return !path.startsWith('/admin/') && !MOVED.includes(path);
      },
    }),
  ],
});
