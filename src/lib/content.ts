import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { opportunityUrl, personUrl, route, type Lang } from '../i18n/routes';
import { t, type UIKey } from '../i18n/ui';
import { BUILD_TIME, isPast } from './dates';
import type { IconName } from './icons';

export type Localized = { text: string; lang: Lang };

/** Đọc trường song ngữ dạng `name` / `name_en`. Thiếu bản EN thì trả về bản VI (kèm lang để gắn thuộc tính lang). */
export function loc(data: object, field: string, lang: Lang): Localized {
  const record = data as Record<string, unknown>;
  const en = record[`${field}_en`];
  if (lang === 'en' && typeof en === 'string' && en.trim()) return { text: en, lang: 'en' };
  const vi = record[field];
  return { text: typeof vi === 'string' ? vi : '', lang: 'vi' };
}

/**
 * Chữ lấy từ trường tiếng Việt nhưng không có dấu tiếng Việt (tên riêng tiếng Anh, tiêu đề bài báo)
 * thì coi là tiếng Anh, để thuộc tính `lang` đúng.
 */
export const asWritten = (text: Localized): Localized =>
  text.lang === 'vi' && !/[\u00C0-\u1EF9]/.test(text.text) ? { ...text, lang: 'en' } : text;

/* ---------- Cài đặt ---------- */

export async function getSettings() {
  const entry = await getEntry('settings', 'site');
  if (!entry) throw new Error('Thiếu file src/content/settings/site.yml');
  return entry.data;
}

export type Settings = Awaited<ReturnType<typeof getSettings>>;

/* ---------- Hướng nghiên cứu, dự án ---------- */

export async function getAreas() {
  const areas = await getCollection('areas');
  return areas.sort((a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name, 'vi'));
}

/** Trạng thái dự án theo thứ tự hiển thị (đang tuyển trước); khớp enum `status` trong content.config.ts. */
export const PROJECT_STATUSES = ['recruiting', 'active', 'completed', 'development', 'collaborative'] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];
/** Icon đi kèm chữ trạng thái (trạng thái luôn có chữ kèm icon): nhãn `StatusBadge` và dòng dự án ở trang hồ sơ. */
export const STATUS_ICONS: Record<ProjectStatus, IconName> = {
  recruiting: 'user-plus',
  active: 'activity',
  completed: 'circle-check',
  development: 'code',
  collaborative: 'users-group',
};
const STATUS_ORDER = Object.fromEntries(PROJECT_STATUSES.map((status, index) => [status, index])) as Record<ProjectStatus, number>;

export async function getProjects() {
  const projects = await getCollection('projects');
  return projects.sort(
    (a, b) =>
      Number(b.data.featured) - Number(a.data.featured) ||
      STATUS_ORDER[a.data.status] - STATUS_ORDER[b.data.status] ||
      (b.data.updated?.getTime() ?? 0) - (a.data.updated?.getTime() ?? 0),
  );
}

/** Nhóm thực hiện một dự án: chủ nhiệm, thành viên rồi người hướng dẫn; mỗi người một lần. */
export function projectTeam(
  project: CollectionEntry<'projects'>,
  peopleById: Map<string, CollectionEntry<'people'>>,
): CollectionEntry<'people'>[] {
  const team: CollectionEntry<'people'>[] = [];
  for (const ref of [...project.data.leads, ...project.data.members, ...project.data.mentors]) {
    const person = ref ? peopleById.get(ref.id) : undefined;
    if (person && !team.includes(person)) team.push(person);
  }
  return team;
}

/** Cấp đề tài theo ngôn ngữ trang ("Cấp cơ sở"); undefined khi dự án chưa ghi cấp. */
export function projectLevel(project: CollectionEntry<'projects'>, lang: Lang): string | undefined {
  return project.data.level && t(lang, `level.${project.data.level}`);
}

/**
 * Đích của nút ứng tuyển: vị trí đang mở của dự án trên trang Cơ hội; dự án đang tuyển mà chưa có
 * vị trí thì dùng link riêng của dự án, form chung hoặc trang Tham gia. Không tuyển thì undefined.
 */
export function projectApplyHref(
  project: CollectionEntry<'projects'>,
  lang: Lang,
  settings: Settings,
  openings: CollectionEntry<'opportunities'>[],
): string | undefined {
  if (!settings.joinEnabled) return undefined;
  const opening = openings.find((item) => item.data.project.id === project.id);
  if (opening) return opportunityUrl(opening.id, lang);
  if (project.data.status !== 'recruiting') return undefined;
  return project.data.joinUrl ?? settings.forms.join ?? route('join', lang);
}

type TextOf<C extends 'projectsEn' | 'notesEn' | 'programsEn'> = {
  title: Localized;
  summary?: Localized;
  /** Entry chứa thân bài sẽ hiển thị (bản EN nếu có, nếu không là bản VI). */
  body: CollectionEntry<C> | CollectionEntry<'projects' | 'notes' | 'programs'>;
  bodyLang: Lang;
  /** false khi đang xem tiếng Anh nhưng chưa có bản dịch. */
  translated: boolean;
};

/** Phần chữ của một dự án theo ngôn ngữ; chưa có bản EN thì dùng bản VI. */
// Bản dịch là tuỳ chọn: tìm trong collection thay vì getEntry để không sinh cảnh báo khi chưa dịch.
export async function getProjectText(project: CollectionEntry<'projects'>, lang: Lang): Promise<TextOf<'projectsEn'>> {
  const en = lang === 'en' ? (await getCollection('projectsEn')).find((entry) => entry.id === project.id) : undefined;
  if (en) {
    return {
      title: { text: en.data.title, lang: 'en' },
      summary: en.data.summary ? { text: en.data.summary, lang: 'en' } : { text: project.data.summary, lang: 'vi' },
      body: en,
      bodyLang: 'en',
      translated: true,
    };
  }
  return {
    title: { text: project.data.title, lang: 'vi' },
    summary: { text: project.data.summary, lang: 'vi' },
    body: project,
    bodyLang: 'vi',
    translated: lang === 'vi',
  };
}

export async function getNoteText(note: CollectionEntry<'notes'>, lang: Lang): Promise<TextOf<'notesEn'>> {
  const en = lang === 'en' ? (await getCollection('notesEn')).find((entry) => entry.id === note.id) : undefined;
  const viSummary = note.data.summary ? { text: note.data.summary, lang: 'vi' as Lang } : undefined;
  if (en) {
    return {
      title: { text: en.data.title, lang: 'en' },
      summary: en.data.summary ? { text: en.data.summary, lang: 'en' } : viSummary,
      body: en,
      bodyLang: 'en',
      translated: true,
    };
  }
  return { title: { text: note.data.title, lang: 'vi' }, summary: viSummary, body: note, bodyLang: 'vi', translated: lang === 'vi' };
}

/** Nội dung trang Giới thiệu (src/content/about-page/about.yml). */
export async function getAboutPage() {
  const entry = await getEntry('aboutPage', 'about');
  if (!entry) throw new Error('Thiếu src/content/about-page/about.yml');
  return entry.data;
}

/** Vị trí đang mở: status open và chưa quá hạn nộp; xếp theo order rồi hạn nộp. */
export async function getOpenOpportunities(now: Date = BUILD_TIME) {
  // Tắt Tham gia và ứng tuyển (Cài đặt chung → joinEnabled): không có vị trí nào hiện trên web
  if (!(await getSettings()).joinEnabled) return [];
  const items = await getCollection('opportunities');
  return items
    .filter((item) => item.data.status === 'open' && !(item.data.deadline && isPast(item.data.deadline, now)))
    .sort(
      (x, y) =>
        x.data.order - y.data.order ||
        (x.data.deadline?.getTime() ?? Number.POSITIVE_INFINITY) - (y.data.deadline?.getTime() ?? Number.POSITIVE_INFINITY) ||
        x.data.title.localeCompare(y.data.title, 'vi'),
    );
}

/** Danh sách song ngữ (tasks / tasks_en…): bản EN trống thì dùng bản VI và báo ngôn ngữ thật. */
export function locList<T extends Record<string, unknown>>(data: T, field: string, lang: Lang): { items: string[]; lang: Lang } {
  const en = data[`${field}_en`] as string[] | undefined;
  if (lang === 'en' && en && en.length > 0) return { items: en, lang: 'en' };
  return { items: (data[field] as string[] | undefined) ?? [], lang: 'vi' };
}

/** Nội dung chung của trang Cơ hội theo ngôn ngữ; thiếu bản EN thì dùng bản VI. */
export async function getOpportunitiesPage(lang: Lang) {
  const entries = await getCollection('opportunitiesPage');
  const entry = entries.find((item) => item.id === lang) ?? entries.find((item) => item.id === 'vi');
  if (!entry) return undefined;
  return { data: entry.data, lang: entry.id as Lang };
}

/** Nội dung mục Quỹ MEDSEED theo ngôn ngữ; thiếu bản EN thì dùng bản VI. */
export async function getMedseed(lang: Lang) {
  const entries = await getCollection('medseed');
  const entry = entries.find((item) => item.id === lang) ?? entries.find((item) => item.id === 'vi');
  if (!entry) return undefined;
  return { data: entry.data, lang: entry.id as Lang };
}

export async function getProgramTitle(programId: string, lang: Lang): Promise<Localized> {
  if (lang === 'en') {
    const en = (await getCollection('programsEn')).find((entry) => entry.id === programId);
    if (en) return { text: en.data.title, lang: 'en' };
  }
  const vi = await getEntry('programs', programId);
  return { text: vi?.data.title ?? programId, lang: 'vi' };
}

/* ---------- Thành viên ---------- */

/** Thành viên hiện trên web: bỏ hồ sơ mẫu và người đang tạm ẩn (`hidden: true`). Mọi danh sách và số liệu đọc qua hàm này. */
export async function getPeople() {
  const people = await getCollection('people');
  return people.filter((person) => !person.data.sample && !person.data.hidden);
}

/** Những người có trang hồ sơ riêng: mọi thành viên thật; hồ sơ mẫu chỉ khi chạy trên máy. */
/**
 * Người có trang hồ sơ riêng: đã tự điền ít nhất một mục (giới thiệu, ảnh đã đồng ý, chức vụ,
 * lĩnh vực, học vấn, công bố, giải thưởng, liên kết). Người chỉ có tên và vai trò vẫn hiện
 * trong danh sách nhưng không có trang và không có link "Xem hồ sơ".
 */
export function hasProfile(person: CollectionEntry<'people'>): boolean {
  const d = person.data;
  return Boolean(
    d.bio?.trim() ||
      d.bio_en?.trim() ||
      (d.photo && d.photoConsent) ||
      d.position?.trim() ||
      d.interests.length > 0 ||
      d.education.length > 0 ||
      d.publications.length > 0 ||
      d.books.length > 0 ||
      d.patents.length > 0 ||
      d.grants.length > 0 ||
      d.awards.length > 0 ||
      Object.values(d.links).some(Boolean),
  );
}

/** Link tới trang hồ sơ, hoặc undefined khi người đó chưa có hồ sơ. */
export const profileUrl = (person: CollectionEntry<'people'>, lang: Lang): string | undefined =>
  hasProfile(person) ? personUrl(person.id, lang) : undefined;

/**
 * Dòng đơn vị trên thẻ thành viên (trang chủ, trang Thành viên): `cardAffiliation` khi có, không thì
 * `affiliation`. Trang hồ sơ vẫn ghi `affiliation` đầy đủ. Chữ rỗng khi không có cả hai.
 */
export function cardAffiliation(person: CollectionEntry<'people'>, lang: Lang): Localized {
  const line = loc(person.data, 'cardAffiliation', lang);
  return line.text.trim() ? line : loc(person.data, 'affiliation', lang);
}

/** Những người được sinh trang hồ sơ (hồ sơ mẫu chỉ sinh khi chạy trên máy; người tạm ẩn thì không sinh). */
export async function getProfilePeople() {
  const people = await getCollection('people');
  return people.filter(
    (person) => (!person.data.sample || import.meta.env.DEV) && !person.data.hidden && hasProfile(person),
  );
}

export async function getPeopleById() {
  const people = await getPeople();
  return new Map(people.map((person) => [person.id, person]));
}

/** Dự án, kết quả và ghi chép gắn với một người (tự gom từ các collection khác, không gõ tay trong hồ sơ). */
export async function getPersonWork(personId: string) {
  const [projects, outputs, notes] = await Promise.all([
    getProjects(),
    getCollection('outputs'),
    getCollection('notes'),
  ]);
  const has = (refs: { id: string }[]) => refs.some((ref) => ref.id === personId);
  return {
    projects: projects.flatMap((project) => {
      const role = has(project.data.leads)
        ? project.data.leads.length > 1
          ? ('colead' as const)
          : ('lead' as const)
        : has(project.data.mentors)
            ? ('mentor' as const)
            : has(project.data.members)
              ? ('member' as const)
              : undefined;
      return role ? [{ project, role }] : [];
    }),
    outputs: outputs.filter((output) => has(output.data.people)).sort((a, b) => b.data.date.getTime() - a.data.date.getTime()),
    notes: notes.filter((note) => has(note.data.authors)).sort((a, b) => b.data.date.getTime() - a.data.date.getTime()),
  };
}

export function isCurrent(person: CollectionEntry<'people'>, term: string): boolean {
  return person.data.roles.some((role) => role.term === term);
}

/** Người hướng dẫn khoa học trong nhiệm kỳ: có vai trò `mentor`. Quy ước của web: "thành viên" là những người còn
 *  lại (nghiên cứu viên chính, nghiên cứu viên…), không gồm người hướng dẫn khoa học. */
export function isMentor(person: CollectionEntry<'people'>, term: string): boolean {
  return person.data.roles.some((role) => role.term === term && role.group === 'mentor');
}

/** Chữ cái đầu cho ô thay ảnh: họ + tên ("Nguyễn Văn A" → "NA"). */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/);
  const first = words[0]?.charAt(0) ?? '';
  const last = words.length > 1 ? words[words.length - 1].charAt(0) : '';
  return (first + last).toLocaleUpperCase('vi');
}

/* ---------- Cơ sở hợp tác (bản đồ trang chủ) ---------- */

/** Tên cơ sở của một đơn vị: phần sau dấu phẩy cuối ("Trường Điện – Điện tử, Đại học Công nghiệp Hà Nội" →
 *  "Đại học Công nghiệp Hà Nội"). */
export const institutionOf = (unit: string) => unit.split(',').pop()!.trim();

export interface NetworkInstitution {
  entry: CollectionEntry<'institutions'>;
  /** Số thành viên hiện tại có đơn vị thuộc cơ sở này. */
  members: number;
}
export interface NetworkCity {
  key: string;
  country: 'vn' | 'au';
  /** Tên thành phố lấy từ cơ sở đầu tiên của thành phố (city, city_en). */
  source: CollectionEntry<'institutions'>['data'];
  /** Vị trí ghim: trung bình tọa độ các cơ sở trong thành phố. */
  lat: number;
  lon: number;
  institutions: NetworkInstitution[];
}

/**
 * Cơ sở có thành viên hiện tại (không tính người tạm ẩn, hồ sơ mẫu, cựu thành viên), kèm số người, gom theo thành
 * phố: Việt Nam trước, rồi thành phố nhiều cơ sở trước. `unmatched` là tên cơ sở trong `affiliation` chưa có trong
 * collection institutions. Dùng cho các cung nối Hà Nội – Australia trên địa cầu hero và ảnh chia sẻ.
 */
export async function getInstitutionNetwork(settings: Settings) {
  const [entries, people] = await Promise.all([getCollection('institutions'), getPeople()]);
  const byName = new Map(entries.flatMap((entry) => entry.data.match.map((name) => [name, entry] as const)));
  const members = new Map<string, Set<string>>();
  const unmatched = new Set<string>();
  for (const person of people.filter((p) => isCurrent(p, settings.currentTerm))) {
    for (const unit of (person.data.affiliation ?? '').split(';').map((u) => u.trim()).filter(Boolean)) {
      const name = institutionOf(unit);
      const entry = byName.get(name);
      if (!entry) {
        unmatched.add(name);
        continue;
      }
      if (!members.has(entry.id)) members.set(entry.id, new Set());
      members.get(entry.id)!.add(person.id);
    }
  }
  const institutions: NetworkInstitution[] = entries
    .filter((entry) => members.has(entry.id))
    .sort((a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name, 'vi'))
    .map((entry) => ({ entry, members: members.get(entry.id)!.size }));
  const cities = new Map<string, NetworkCity>();
  for (const item of institutions) {
    const { country, city } = item.entry.data;
    const key = `${country}:${city}`;
    if (!cities.has(key)) cities.set(key, { key, country, source: item.entry.data, lat: 0, lon: 0, institutions: [] });
    cities.get(key)!.institutions.push(item);
  }
  for (const city of cities.values()) {
    city.lat = city.institutions.reduce((sum, i) => sum + i.entry.data.lat, 0) / city.institutions.length;
    city.lon = city.institutions.reduce((sum, i) => sum + i.entry.data.lon, 0) / city.institutions.length;
  }
  const COUNTRY_ORDER = { vn: 0, au: 1 };
  return {
    institutions,
    cities: [...cities.values()].sort(
      (a, b) =>
        COUNTRY_ORDER[a.country] - COUNTRY_ORDER[b.country] ||
        b.institutions.length - a.institutions.length ||
        a.source.city.localeCompare(b.source.city, 'vi'),
    ),
    unmatched: [...unmatched],
  };
}

/* ---------- Số liệu trang chủ (tự đếm, không gõ tay) ---------- */

export async function getStats(settings: Settings): Promise<{ key: UIKey; value: number }[]> {
  const [projects, people, outputs] = await Promise.all([getCollection('projects'), getPeople(), getCollection('outputs')]);
  const current = people.filter((person) => isCurrent(person, settings.currentTerm));
  // Thành viên và người hướng dẫn khoa học đếm riêng (thành viên không gồm người hướng dẫn). Không đếm cơ sở nơi
  // thành viên học tập, công tác: con số này dễ bị hiểu nhầm là cơ sở nghiên cứu của nhóm.
  const mentors = current.filter((person) => isMentor(person, settings.currentTerm)).length;
  const count = (type: string) => outputs.filter((output) => output.data.type === type).length;

  const stats: { key: UIKey; value: number }[] = [
    { key: 'stats.projects', value: projects.length },
    { key: 'stats.people', value: current.length - mentors },
    { key: 'stats.mentors', value: mentors },
    { key: 'stats.papers', value: count('paper') },
    { key: 'stats.awards', value: count('award') },
  ];
  // Tối đa 5 ô, bỏ ô bằng 0.
  return stats.filter((stat) => stat.value > 0).slice(0, 5);
}

/* ---------- Kết quả, ghi chép, chương trình ---------- */

const byPriority = (a: CollectionEntry<'outputs'>, b: CollectionEntry<'outputs'>) =>
  Number(b.data.featured) - Number(a.data.featured) || b.data.date.getTime() - a.data.date.getTime();

/** Bài báo và giải thưởng, mục nổi bật lên trước. */
export async function getHighlights() {
  const outputs = await getCollection('outputs');
  return {
    papers: outputs.filter((output) => output.data.type === 'paper').sort(byPriority),
    awards: outputs.filter((output) => output.data.type === 'award').sort(byPriority),
  };
}

export async function getProjectOutputs(projectId: string) {
  const outputs = await getCollection('outputs');
  return outputs.filter((output) => output.data.project?.id === projectId).sort(byPriority);
}

/** Tách đoạn văn theo dòng trống (dùng cho các trường text nhiều đoạn như lede). */
export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((para) => para.trim())
    .filter(Boolean);
}

/** Đơn vị bảo trợ = đối tác hạng "patron" (ví dụ Đại sứ quán), bỏ đơn vị đang tạm ẩn (`hidden`). */
export async function getPatrons() {
  const partners = await getCollection('partners');
  return partners
    .filter((partner) => partner.data.tier === 'patron' && !partner.data.hidden)
    .sort((a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name, 'vi'));
}

/** Đơn vị đồng sáng lập = đối tác hạng "strategic", bỏ đơn vị đang tạm ẩn (`hidden`). */
export async function getFounders() {
  const partners = await getCollection('partners');
  return partners
    .filter((partner) => partner.data.tier === 'strategic' && !partner.data.hidden)
    .sort((a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name, 'vi'));
}

export function outputHref(output: CollectionEntry<'outputs'>): string | undefined {
  if (output.data.doi) return `https://doi.org/${output.data.doi}`;
  return output.data.url ?? output.data.pdf;
}

/** Mọi kết quả, mới nhất trước. */
export async function getOutputs() {
  const outputs = await getCollection('outputs');
  return outputs.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/**
 * Từng hướng nghiên cứu kèm dự án và người tham gia. Người tham gia = người có vai trò thuộc
 * hướng này trong nhiệm kỳ hiện tại, cộng nhóm thực hiện các dự án của hướng; cố vấn trước.
 */
export async function getAreaDetails(term: string) {
  const [areas, projects, people] = await Promise.all([getAreas(), getProjects(), getPeople()]);
  const byId = new Map(people.map((person) => [person.id, person]));
  const GROUPS = ['leader', 'committee', 'mentor', 'lead', 'member'];
  return areas.map((area) => {
    const areaProjects = projects.filter((project) => project.data.area.id === area.id);
    const ids = new Set<string>();
    for (const person of people) {
      if (person.data.roles.some((role) => role.term === term && role.area?.id === area.id)) ids.add(person.id);
    }
    for (const project of areaProjects) {
      for (const ref of [...project.data.leads, ...project.data.members, ...project.data.mentors]) ids.add(ref.id);
    }
    const rank = (person: CollectionEntry<'people'>) => {
      const groups = person.data.roles.filter((role) => role.term === term).map((role) => GROUPS.indexOf(role.group));
      return groups.length > 0 ? Math.min(...groups) : GROUPS.length;
    };
    const areaPeople = [...ids]
      .flatMap((id) => (byId.has(id) ? [byId.get(id)!] : []))
      .sort((a, b) => rank(a) - rank(b) || a.data.name.localeCompare(b.data.name, 'vi'));
    return { area, projects: areaProjects, people: areaPeople };
  });
}

/** Kênh đăng ký/liên hệ đã điền trong Cài đặt chung. */
export function getContactChannels(settings: Settings) {
  const form = settings.forms.join?.trim() || undefined;
  const email = settings.contactEmail?.trim() || undefined;
  const socials = settings.socials;
  return { form, email, socials, any: Boolean(form || email || socials.length > 0) };
}

/** Tin/ghi chép mới nhất trước; bỏ limit để lấy tất cả. */
export async function getLatestNotes(lang: Lang, limit?: number) {
  const notes = (await getCollection('notes'))
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
    .slice(0, limit);
  return Promise.all(notes.map(async (note) => ({ note, text: await getNoteText(note, lang) })));
}

/** Các kỳ đang mở nhận bài. Kỳ đã qua hạn tự rời trang chủ ở lần build kế tiếp. */
export async function getOpenEditions(now: Date = BUILD_TIME) {
  const editions = await getCollection('editions');
  return editions
    .filter((edition) => edition.data.status === 'open' && !(edition.data.deadline && isPast(edition.data.deadline, now)))
    .sort(
      (a, b) =>
        (a.data.deadline?.getTime() ?? Number.POSITIVE_INFINITY) - (b.data.deadline?.getTime() ?? Number.POSITIVE_INFINITY),
    );
}
