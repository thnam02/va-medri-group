// Dải "Mới nhất": tin tức và kết quả (bài báo, preprint, giải thưởng…) gộp theo ngày, mới nhất trước.
// Tách khỏi content.ts vì cần citation.ts (citation.ts đã nhập content.ts).
import { getCollection, type CollectionEntry } from 'astro:content';
import { noteUrl, route, type Lang } from '../i18n/routes';
import { outputTitle } from './citation';
import { getLatestNotes, type Localized } from './content';
import { BUILD_TIME } from './dates';

export interface LatestUpdate {
  kind: 'news' | CollectionEntry<'outputs'>['data']['type'];
  date: Date;
  title: Localized;
  href: string;
}

/** Mục kết quả trên trang Kết quả theo loại (neo của từng mục). */
const OUTPUT_SECTION: Partial<Record<CollectionEntry<'outputs'>['data']['type'], string>> = {
  paper: 'papers',
  preprint: 'preprints',
  award: 'awards',
};

/**
 * Các cập nhật mới nhất. Bỏ mục ghi ngày sau thời điểm build (như bài đã nhận đăng nhưng ngày ra số còn ở phía
 * trước): dải này chỉ báo việc đã diễn ra.
 */
export async function getLatestUpdates(lang: Lang, limit = 3, now: Date = BUILD_TIME): Promise<LatestUpdate[]> {
  const [notes, outputs] = await Promise.all([getLatestNotes(lang), getCollection('outputs')]);
  const items: LatestUpdate[] = [
    ...notes.map(({ note, text }) => ({
      kind: 'news' as const,
      date: note.data.date,
      title: text.title,
      href: noteUrl(note.id, lang),
    })),
    ...outputs.map((output) => ({
      kind: output.data.type,
      date: output.data.date,
      title: outputTitle(output, lang),
      href: `${route('outputs', lang)}#${OUTPUT_SECTION[output.data.type] ?? 'other'}`,
    })),
  ];
  return items
    .filter((item) => item.date.getTime() <= now.getTime())
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, limit);
}
