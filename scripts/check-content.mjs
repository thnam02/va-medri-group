// Kiểm tra những lỗi nội dung mà schema của Astro không bắt được:
// slug sai quy ước, bản EN thiếu bản VI, tham chiếu tới mục không tồn tại, màu nhấn thiếu tương phản.
// Chạy: npm run check:content
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const contentDir = path.join(root, 'src/content');

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LONG_FORM = ['projects', 'notes', 'programs', 'training'];
const FRONTMATTER_ONLY = ['people', 'partners'];
const DATA_FILES = ['areas', 'outputs', 'editions', 'events', 'problems', 'opportunities', 'institutions'];
const BASE_BG = '#ffffff';
const MIN_CONTRAST = 4.5;

const errors = [];
const fail = (file, message) => errors.push(`${path.relative(root, file)}: ${message}`);

const exists = (file) => stat(file).then(() => true, () => false);
const list = async (dir, kind) => {
  if (!(await exists(dir))) return [];
  const entries = await readdir(dir, { withFileTypes: true });
  return entries.filter((e) => (kind === 'dir' ? e.isDirectory() : e.isFile())).map((e) => e.name);
};
const frontmatter = (text) => {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return match ? (parse(match[1]) ?? {}) : {};
};
const checkSlug = (file, slug) => {
  if (!SLUG.test(slug)) fail(file, `slug "${slug}" phải là chữ thường không dấu, nối bằng gạch ngang`);
};

/** id → dữ liệu, theo từng collection */
const data = {};

for (const collection of LONG_FORM) {
  data[collection] = new Map();
  const dir = path.join(contentDir, collection);
  for (const slug of await list(dir, 'dir')) {
    const folder = path.join(dir, slug);
    checkSlug(folder, slug);
    const vi = path.join(folder, 'index.vi.md');
    if (!(await exists(vi))) {
      const hasEn = await exists(path.join(folder, 'index.en.md'));
      fail(folder, hasEn ? 'có bản tiếng Anh nhưng thiếu bản tiếng Việt (index.vi.md)' : 'thiếu index.vi.md');
      continue;
    }
    data[collection].set(slug, { file: vi, value: frontmatter(await readFile(vi, 'utf8')) });
  }
}

for (const collection of FRONTMATTER_ONLY) {
  data[collection] = new Map();
  const dir = path.join(contentDir, collection);
  for (const slug of await list(dir, 'dir')) {
    const file = path.join(dir, slug, 'index.md');
    checkSlug(path.join(dir, slug), slug);
    if (!(await exists(file))) {
      fail(path.join(dir, slug), 'thiếu index.md');
      continue;
    }
    data[collection].set(slug, { file, value: frontmatter(await readFile(file, 'utf8')) });
  }
}

for (const collection of DATA_FILES) {
  data[collection] = new Map();
  const dir = path.join(contentDir, collection);
  for (const name of await list(dir, 'file')) {
    if (!/\.ya?ml$/.test(name)) continue;
    const slug = name.replace(/\.ya?ml$/, '');
    const file = path.join(dir, name);
    checkSlug(file, slug);
    data[collection].set(slug, { file, value: parse(await readFile(file, 'utf8')) ?? {} });
  }
}

/* ---------- Tham chiếu ---------- */

const asList = (value) => (Array.isArray(value) ? value : value ? [value] : []);
const refs = (collection, field, target) => {
  for (const { file, value } of data[collection].values()) {
    for (const id of asList(value[field])) {
      if (!data[target].has(id)) fail(file, `${field}: không tìm thấy "${id}" trong ${target}`);
    }
  }
};

refs('projects', 'area', 'areas');
refs('projects', 'leads', 'people');
refs('projects', 'members', 'people');
refs('projects', 'mentors', 'people');
refs('projects', 'partners', 'partners');
refs('notes', 'authors', 'people');
refs('notes', 'area', 'areas');
refs('notes', 'projects', 'projects');
refs('areas', 'lead', 'people');
refs('outputs', 'people', 'people');
refs('outputs', 'project', 'projects');
refs('editions', 'program', 'programs');
refs('events', 'program', 'programs');
refs('problems', 'area', 'areas');
refs('opportunities', 'project', 'projects');

// Hồ sơ mẫu (sample: true) không có trang trên web thật nên không được gắn vào nội dung thật.
const noSample = (collection, field) => {
  for (const { file, value } of data[collection].values()) {
    for (const id of asList(value[field])) {
      if (data.people.get(id)?.value.sample) fail(file, `${field}: "${id}" là hồ sơ mẫu, không dùng trong nội dung thật`);
    }
  }
};
for (const field of ['leads', 'members', 'mentors']) noSample('projects', field);
noSample('notes', 'authors');
noSample('areas', 'lead');
noSample('outputs', 'people');

for (const { file, value } of data.people.values()) {
  for (const role of asList(value.roles)) {
    if (role?.area && !data.areas.has(role.area)) fail(file, `roles.area: không tìm thấy "${role.area}" trong areas`);
  }
}

// Kiểm tra vai trò của người hướng dẫn khoa học và tránh ghi trùng chủ nhiệm trong nhóm thực hiện.
const SENIOR = new Set(['leader', 'mentor', 'lead', 'committee']);
for (const { file, value } of data.projects.values()) {
  for (const id of asList(value.mentors)) {
    const roles = asList(data.people.get(id)?.value.roles);
    if (roles.length > 0 && !roles.some((role) => SENIOR.has(role?.group))) {
      fail(file, `mentors: "${id}" cần có vai trò người hướng dẫn khoa học, nghiên cứu viên chính hoặc ban điều hành trong hồ sơ (roles.group)`);
    }
  }
  const leads = new Set(asList(value.leads));
  for (const field of ['members', 'mentors']) {
    for (const id of asList(value[field])) {
      if (leads.has(id)) fail(file, `${field}: "${id}" đã là chủ nhiệm (leads), không ghi lại`);
    }
  }
}

// Đơn vị sáng lập Quỹ MEDSEED phải có trong partners.
for (const name of await list(path.join(contentDir, 'medseed'), 'file')) {
  if (!/\.ya?ml$/.test(name)) continue;
  const file = path.join(contentDir, 'medseed', name);
  const value = parse(await readFile(file, 'utf8')) ?? {};
  for (const id of asList(value.founders)) {
    if (!data.partners.has(id)) fail(file, `founders: không tìm thấy "${id}" trong partners`);
  }
}

/* ---------- Đường dẫn ảnh và chữ tạm trong toàn bộ nội dung ---------- */

const allFiles = async (dir) => {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((e) => (e.isDirectory() ? allFiles(path.join(dir, e.name)) : [path.join(dir, e.name)])),
  );
  return nested.flat().filter((f) => /\.(md|ya?ml)$/.test(f));
};
const settingsValue = parse(await readFile(path.join(contentDir, 'settings/site.yml'), 'utf8').catch(() => '')) ?? {};
const launch = settingsValue.sampleContent === false;
const PLACEHOLDER = 'Nhóm nghiên cứu SVAU – Trường Đại học Y Hà Nội';
for (const file of await allFiles(contentDir)) {
  if (file.includes(`${path.sep}ho-so-mau${path.sep}`)) continue; // hồ sơ mẫu không lên web thật
  const text = await readFile(file, 'utf8');
  // Ảnh tải lên phải nằm cạnh nội dung (./anh.jpg); đường dẫn /uploads/ hỏng khi web chạy trong /va-medri-group/.
  if (/["'(\s]\/uploads\//.test(text)) fail(file, 'ảnh dùng đường dẫn /uploads/; đặt ảnh cạnh file nội dung và ghi ./ten-anh.jpg');
  if (launch && /\bTODO\b/.test(text)) fail(file, 'còn ghi chú TODO (web đã tắt chế độ bản dựng thử)');
  if (launch && text.includes(PLACEHOLDER)) fail(file, `còn tác giả tạm "${PLACEHOLDER}"`);
}

/* ---------- Cài đặt ---------- */

const settingsFile = path.join(contentDir, 'settings/site.yml');
if (!(await exists(settingsFile))) {
  fail(settingsFile, 'thiếu file cài đặt chung');
} else {
  const settings = parse(await readFile(settingsFile, 'utf8')) ?? {};
  const channel = (v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const luminance = (hex) => {
    const n = hex.replace('#', '');
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16));
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  };
  const accent = String(settings.accent ?? '');
  if (!/^#[0-9a-fA-F]{6}$/.test(accent)) {
    fail(settingsFile, `accent "${accent}" phải ghi dạng #rrggbb`);
  } else {
    const [hi, lo] = [luminance(accent), luminance(BASE_BG)].sort((a, b) => b - a);
    const ratio = (hi + 0.05) / (lo + 0.05);
    if (ratio < MIN_CONTRAST) {
      fail(settingsFile, `màu nhấn ${accent} chỉ đạt ${ratio.toFixed(2)}:1 trên nền trắng, cần ≥ ${MIN_CONTRAST}:1`);
    }
  }
}

/* ---------- Cơ sở hợp tác ---------- */
// Đơn vị của thành viên hiện tại chưa khớp cơ sở nào (phần sau dấu phẩy cuối không có trong `match`): chỉ cảnh báo,
// không chặn build; cơ sở đó vẫn được đếm ở dải số liệu nhưng chưa có trên bản đồ Cơ sở hợp tác.
{
  const site = parse(await readFile(path.join(contentDir, 'settings/site.yml'), 'utf8')) ?? {};
  const known = new Set([...data.institutions.values()].flatMap(({ value }) => asList(value.match)));
  const missing = new Map();
  for (const [id, { value }] of data.people) {
    if (value.sample || value.hidden) continue;
    if (!asList(value.roles).some((role) => role?.term === site.currentTerm)) continue;
    for (const unit of String(value.affiliation ?? '').split(';').map((u) => u.trim()).filter(Boolean)) {
      const name = unit.split(',').pop().trim();
      if (!known.has(name)) missing.set(name, [...(missing.get(name) ?? []), id]);
    }
  }
  for (const [name, ids] of missing) {
    console.warn(`⚠ Cơ sở "${name}" (${ids.join(', ')}) chưa có trong src/content/institutions: thêm file có tọa độ để hiện trên bản đồ.`);
  }
}

/* ---------- Kết quả ---------- */

if (errors.length > 0) {
  console.error(`✗ ${errors.length} lỗi nội dung:\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  process.exit(1);
}
const total = Object.values(data).reduce((sum, map) => sum + map.size, 0);
console.log(`✓ Nội dung hợp lệ: ${total} mục, không có tham chiếu hỏng.`);
