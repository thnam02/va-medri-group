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
// Trang nội bộ (noindex, không có trên menu): trang mẫu chữ để chọn kiểu chữ cho đợt đại tu.
const HIDDEN = ['/mau-chu/'];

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
  integrations: [
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname.slice(baseNoSlash.length) || '/';
        return !path.startsWith('/admin/') && !MOVED.includes(path) && !HIDDEN.includes(path);
      },
    }),
  ],
});
