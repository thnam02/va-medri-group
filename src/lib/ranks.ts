import type { Lang } from '../i18n/routes';

/* Xếp hạng nơi công bố, hiện thành hàng nhãn ngay dưới trích dẫn (hồ sơ, trang Kết quả): "Scimago Q1", "IF 3,8" cho tạp
   chí, "CORE A" cho hội nghị. IF viết theo cách ghi số của ngôn ngữ trang. */
export type RankBadge = { kind: 'quartile' | 'if' | 'core'; text: string };
export type VenueRank = { quartile?: string; impactFactor?: number; core?: string };

/** Bảng xếp hạng đã dùng để điền `quartile`, `impactFactor` và `core` (ghi ở dòng chú thích dưới danh sách); tra lại thì
    sửa cả đây. */
export const RANK_SOURCES = { sjr: '2025', jcr: '2025', core: 'ICORE2026' };

export function rankBadges({ quartile, impactFactor, core }: VenueRank, lang: Lang): RankBadge[] | undefined {
  const badges: RankBadge[] = [];
  if (quartile) badges.push({ kind: 'quartile', text: `Scimago ${quartile}` });
  if (impactFactor !== undefined)
    badges.push({
      kind: 'if',
      text: `IF ${impactFactor.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 3 })}`,
    });
  if (core) badges.push({ kind: 'core', text: `CORE ${core}` });
  return badges.length > 0 ? badges : undefined;
}
