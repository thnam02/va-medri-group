// Chụp các trang chính để so trước và sau mỗi đợt sửa giao diện: 15 trang (13 khi tắt Tham gia), hai ngôn ngữ,
// 1440 px và 390 px, chụp cả trang. Tắt chuyển động khi chụp (màn mở đầu không chạy, hiệu ứng đứng ở trạng thái cuối).
//
// Chụp:   npm run shots -- --out .shots/truoc [--base https://vamri-group.com] [--only home,people] [--widths 1440]
//         Mặc định chụp bản build trên máy: npm run build:site rồi npx astro preview --port 4330.
// So:     npm run shots -- --compare .shots/truoc .shots/sau
//         In tỉ lệ điểm ảnh khác nhau của từng cặp ảnh cùng tên, hoặc chiều cao cũ → mới khi trang đổi cao.
//
// Cần Chrome (đường dẫn macOS mặc định; máy khác đặt CHROME=/đường/dẫn/tới/chrome). Thư mục .shots/ không vào git.
import { mkdirSync, readdirSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

/** Khoá, đường dẫn tiếng Việt, đường dẫn tiếng Anh. Đổi địa chỉ trang thì sửa ở đây. */
// Trang Tham gia và Cơ hội chỉ chụp khi bật tính năng này (joinEnabled trong src/content/settings/site.yml).
const JOIN_ENABLED = /^joinEnabled:\s*true\b/m.test(readFileSync('src/content/settings/site.yml', 'utf8'));
const PAGES = [
  ['home', '/', '/en/'],
  ['about', '/gioi-thieu/', '/en/about/'],
  ['research', '/nghien-cuu/', '/en/research/'],
  ['area', '/nghien-cuu/ai-ung-thu-hoc/', '/en/research/ai-ung-thu-hoc/'],
  ['project', '/du-an/ai-nipt-bat-thuong-nhiem-sac-the/', '/en/projects/ai-nipt-bat-thuong-nhiem-sac-the/'],
  ['outputs', '/ket-qua/', '/en/outputs/'],
  ['notes', '/ghi-chep/', '/en/notes/'],
  ['note', '/ghi-chep/mot-nam-hop-tac-nghien-cuu-ai-y-hoc/', '/en/notes/mot-nam-hop-tac-nghien-cuu-ai-y-hoc/'],
  ['people', '/thanh-vien/', '/en/people/'],
  ['profile', '/thanh-vien/tran-dang-hung/', '/en/people/tran-dang-hung/'],
  ['profile-short', '/thanh-vien/trieu-quoc-anh/', '/en/people/trieu-quoc-anh/'],
  ['opportunities', '/co-hoi/', '/en/opportunities/'],
  ['join', '/tham-gia/', '/en/join/'],
  ['medseed', '/medseed/', '/en/medseed/'],
  ['404', '/trang-khong-ton-tai/', '/en/page-not-found/'],
].filter(([key]) => JOIN_ENABLED || (key !== 'opportunities' && key !== 'join'));

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};

if (args.includes('--compare')) {
  const i = args.indexOf('--compare');
  await compare(args[i + 1], args[i + 2]);
} else {
  await shoot();
}

async function shoot() {
  const { chromium } = await import('playwright-core');
  const base = (flag('base') ?? 'http://localhost:4330').replace(/\/$/, '');
  const out = flag('out');
  if (!out) {
    console.error('Thiếu --out <thư mục>, ví dụ --out .shots/truoc');
    process.exit(1);
  }
  const only = flag('only')?.split(',');
  const widths = (flag('widths') ?? '1440,390').split(',').map(Number);
  mkdirSync(out, { recursive: true });

  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  let count = 0;
  try {
    for (const width of widths) {
      const mobile = width < 768;
      const context = await browser.newContext({
        viewport: { width, height: mobile ? 844 : 900 },
        deviceScaleFactor: 1,
        isMobile: mobile,
        hasTouch: mobile,
        reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      for (const [key, vi, en] of PAGES) {
        if (only && !only.includes(key)) continue;
        for (const [lang, path] of [
          ['vi', vi],
          ['en', en],
        ]) {
          await page.goto(base + path, { waitUntil: 'networkidle' });
          // Cuộn hết trang để ảnh lazy tải xong, rồi về đầu trang mới chụp.
          await page.evaluate(async () => {
            const step = Math.max(200, Math.round(innerHeight * 0.8));
            for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
              scrollTo(0, y);
              await new Promise((r) => setTimeout(r, 100));
            }
            scrollTo(0, 0);
            await document.fonts.ready;
            // Chờ mọi ảnh (kể cả ảnh lazy vừa được gọi khi cuộn) tải xong hoặc lỗi.
            await Promise.all(
              [...document.images]
                .filter((img) => !img.complete)
                .map(
                  (img) =>
                    new Promise((resolve) => {
                      img.addEventListener('load', resolve, { once: true });
                      img.addEventListener('error', resolve, { once: true });
                    }),
                ),
            );
          });
          const file = join(out, `${key}-${lang}-${width}.png`);
          await page.screenshot({ path: file, fullPage: true });
          count += 1;
          process.stdout.write(`✓ ${file}\n`);
        }
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }
  console.log(`\nĐã chụp ${count} ảnh vào ${out}`);
}

async function compare(a, b) {
  if (!a || !b || !existsSync(a) || !existsSync(b)) {
    console.error('Dùng: --compare <thư mục cũ> <thư mục mới>');
    process.exit(1);
  }
  const rows = [];
  for (const name of readdirSync(a).filter((f) => f.endsWith('.png')).sort()) {
    const other = join(b, name);
    if (!existsSync(other)) {
      rows.push([name, 'không có ảnh mới']);
      continue;
    }
    const [x, y] = await Promise.all(
      [join(a, name), other].map((f) => sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true })),
    );
    if (x.info.width !== y.info.width || x.info.height !== y.info.height) {
      rows.push([name, `cỡ ${x.info.width}×${x.info.height} → ${y.info.width}×${y.info.height}`]);
      continue;
    }
    let diff = 0;
    for (let i = 0; i < x.data.length; i += 4) {
      if (
        Math.abs(x.data[i] - y.data[i]) > 8 ||
        Math.abs(x.data[i + 1] - y.data[i + 1]) > 8 ||
        Math.abs(x.data[i + 2] - y.data[i + 2]) > 8
      ) {
        diff += 1;
      }
    }
    const share = (100 * diff) / (x.info.width * x.info.height);
    rows.push([name, share === 0 ? 'giống hệt' : `khác ${share.toFixed(2)}% điểm ảnh`]);
  }
  for (const [name, note] of rows) console.log(`${name.padEnd(34)} ${note}`);
}
