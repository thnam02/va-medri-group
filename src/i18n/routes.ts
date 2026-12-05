export type Lang = 'vi' | 'en';
export const LANGS: Lang[] = ['vi', 'en'];
export const DEFAULT_LANG: Lang = 'vi';
export const otherLang = (lang: Lang): Lang => (lang === 'vi' ? 'en' : 'vi');

export type RouteKey =
  | 'home'
  | 'research'
  | 'outputs'
  | 'people'
  | 'notes'
  | 'medseed'
  | 'opportunities'
  | 'join'
  | 'about';

/**
 * Bản đồ đường dẫn hai ngôn ngữ (VI ở gốc, EN dưới /en/ với từ tiếng Anh).
 * Thêm một mục mới: thêm khoá ở đây và ở RouteKey, một view trong src/views/, hai file vỏ trong
 * src/pages/ và src/pages/en/, khoá `nav.<key>` trong ui.ts, rồi đưa vào NAV hoặc chân trang.
 * Gộp hoặc bỏ một mục: xoá khoá ở đây nhưng giữ hai file vỏ ở đường dẫn cũ, cho chúng dùng
 * RedirectView (chuyển sang trang thay thế), rồi thêm đường dẫn cũ vào MOVED trong astro.config.mjs.
 */
export const ROUTES: Record<RouteKey, { vi: string; en: string }> = {
  home: { vi: '/', en: '/en/' },
  research: { vi: '/nghien-cuu/', en: '/en/research/' },
  outputs: { vi: '/ket-qua/', en: '/en/outputs/' },
  people: { vi: '/thanh-vien/', en: '/en/people/' },
  notes: { vi: '/ghi-chep/', en: '/en/notes/' },
  medseed: { vi: '/medseed/', en: '/en/medseed/' },
  opportunities: { vi: '/co-hoi/', en: '/en/opportunities/' },
  join: { vi: '/tham-gia/', en: '/en/join/' },
  about: { vi: '/gioi-thieu/', en: '/en/about/' },
};

/** Thư mục gốc của web (GitHub Pages: "/va-medri-group"; tên miền riêng: ""). */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Thêm thư mục gốc vào đường dẫn tuyệt đối trong site ("/favicon.svg" → "/va-medri-group/favicon.svg"). */
export const withBase = (path: string): string => (path.startsWith('/') ? `${BASE}${path}` : path);

export const route = (key: RouteKey, lang: Lang): string => withBase(ROUTES[key][lang]);

/** Trang riêng của một hướng nghiên cứu, dưới trang Nghiên cứu (bản EN dùng slug tiếng Việt). */
export const areaUrl = (slug: string, lang: Lang): string =>
  withBase(lang === 'vi' ? `/nghien-cuu/${slug}/` : `/en/research/${slug}/`);

/** Trang dự án giữ địa chỉ cũ /du-an/<slug>/ dù trang danh mục /du-an/ đã chuyển sang trang Nghiên cứu. */

export const projectUrl = (slug: string, lang: Lang): string =>
  withBase(lang === 'vi' ? `/du-an/${slug}/` : `/en/projects/${slug}/`);

/** Một vị trí đang tuyển: neo trên trang Cơ hội. */
export const opportunityUrl = (slug: string, lang: Lang): string => `${route('opportunities', lang)}#${slug}`;

export const noteUrl = (slug: string, lang: Lang): string =>
  withBase(lang === 'vi' ? `/ghi-chep/${slug}/` : `/en/notes/${slug}/`);

export const personUrl = (slug: string, lang: Lang): string =>
  withBase(lang === 'vi' ? `/thanh-vien/${slug}/` : `/en/people/${slug}/`);

/** Menu chính, theo thứ tự trên header. */
export const NAV: RouteKey[] = ['about', 'research', 'outputs', 'people', 'notes', 'opportunities', 'medseed'];

/** Mục trên menu theo Cài đặt chung: tắt Tham gia và ứng tuyển (`joinEnabled`) thì bỏ trang Cơ hội. */
export const navKeys = (joinEnabled: boolean): RouteKey[] =>
  NAV.filter((key) => joinEnabled || key !== 'opportunities');
