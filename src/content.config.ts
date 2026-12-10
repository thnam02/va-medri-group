import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { BASE_BG, contrastRatio, MIN_CONTRAST } from './lib/contrast';
import { CONTENT_ICONS } from './lib/icon-names';

/*
 * Quy ước nội dung
 * - Bài dài (dự án, ghi chép, chương trình, luyện công):
 *   <slug>/index.vi.md + <slug>/index.en.md. Bản VI giữ toàn bộ dữ liệu có cấu trúc;
 *   bản EN chỉ cần phần chữ (tiêu đề, tóm tắt, thân bài).
 * - Dữ liệu ngắn (hướng nghiên cứu, kết quả, các kỳ chương trình…): <slug>.yml,
 *   trường tiếng Anh đặt cạnh trường tiếng Việt với hậu tố _en (name / name_en).
 * - Thành viên, đối tác: <slug>/index.md (chỉ frontmatter) để ảnh nằm cạnh file.
 * - Slug: chữ thường không dấu, nối bằng gạch ngang, dùng chung cho hai ngôn ngữ.
 */

const bySlugFolder = ({ entry }: { entry: string }) => entry.split('/')[0];
const byFileName = ({ entry }: { entry: string }) => entry.replace(/\.ya?ml$/, '');

const longForm = (folder: string, lang: 'vi' | 'en') =>
  glob({ pattern: `*/index.${lang}.md`, base: `./src/content/${folder}`, generateId: bySlugFolder });
const dataFiles = (folder: string) =>
  glob({ pattern: '*.yml', base: `./src/content/${folder}`, generateId: byFileName });
const frontmatterOnly = (folder: string) =>
  glob({ pattern: '*/index.md', base: `./src/content/${folder}`, generateId: bySlugFolder });

const term = z.string().regex(/^\d{4}-\d{4}$/, 'Nhiệm kỳ ghi dạng 2026-2028');
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Màu ghi dạng #rrggbb');
const icon = z.enum(CONTENT_ICONS);
/** Xếp hạng nơi công bố, ghi trong ngoặc sau trích dẫn ở trang hồ sơ: phân hạng Scimago cao nhất của tạp chí (SJR),
 *  chỉ số ảnh hưởng IF do tạp chí công bố, hạng hội nghị ICORE (trước đây là CORE). Năm của từng bảng xếp hạng ghi ở
 *  khoá `person.ranksNote`. */
const venueRank = {
  quartile: z.enum(['Q1', 'Q2', 'Q3', 'Q4']).optional(),
  impactFactor: z.number().positive().optional(),
  /** Hạng ICORE; hội nghị khu vực xếp riêng nhóm Australasian. */
  core: z.enum(['A*', 'A', 'B', 'C', 'Australasian A', 'Australasian B', 'Australasian C']).optional(),
};

/* ---------- Bài dài, hai ngôn ngữ ---------- */

/** Một số liệu nổi bật của dự án: con số (ví dụ "0,91") và nhãn ngắn (ví dụ "AUC dự đoán trạng thái HER2"). */
const projectResult = z.object({ value: z.string(), label: z.string() });

const projects = defineCollection({
  loader: longForm('projects', 'vi'),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      status: z.enum(['recruiting', 'active', 'completed', 'development', 'collaborative']),
      /** Cấp quản lý đề tài; bỏ trống khi dự án chưa đăng ký thành đề tài (web không ghi cấp). */
      level: z.enum(['national', 'ministerial', 'provincial', 'institutional']).optional(),
      area: reference('areas'),
      /** Chủ nhiệm; từ hai người trở lên thì trang dự án ghi "Đồng chủ nhiệm". */
      leads: z.array(reference('people')).default([]),
      members: z.array(reference('people')).default([]),
      mentors: z.array(reference('people')).default([]),
      partners: z.array(reference('partners')).default([]),
      startDate: z.coerce.date().optional(),
      endDate: z.coerce.date().optional(),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      /** Chú thích hình lớn ở trang dự án; bỏ trống thì mô tả ảnh (coverAlt) làm chú thích. */
      coverCaption: z.string().optional(),
      /** Nguồn kinh phí, ví dụ "Quỹ MEDSEED 2026"; hiện ở hàng thông tin chính của trang dự án. */
      funding: z.string().optional(),
      /** Số liệu nổi bật (tối đa 4) hiện thành dải ở trang dự án; trống thì ẩn dải. */
      results: z.array(projectResult).max(4).default([]),
      /** Hình minh hoạ tự sinh khi chưa có ảnh bìa. */
      art: z.enum(['cells', 'ultrasound', 'chromosome', 'network']).optional(),
      featured: z.boolean().default(false),
      joinUrl: z.url().optional(),
      links: z
        .object({
          paper: z.string().optional(),
          code: z.string().optional(),
          data: z.string().optional(),
          poster: z.string().optional(),
        })
        .default({}),
      updated: z.coerce.date().optional(),
    }),
});

const projectsEn = defineCollection({
  loader: longForm('projects', 'en'),
  schema: z.object({
    title: z.string(),
    summary: z.string().optional(),
    coverAlt: z.string().optional(),
    coverCaption: z.string().optional(),
    funding: z.string().optional(),
    /** Bản EN của số liệu nổi bật; bỏ trống thì dùng bản VI. */
    results: z.array(projectResult).max(4).optional(),
  }),
});

const notes = defineCollection({
  loader: longForm('notes', 'vi'),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      summary: z.string().optional(),
      authors: z.array(reference('people')).default([]),
      tags: z.array(z.string()).default([]),
      area: reference('areas').optional(),
      projects: z.array(reference('projects')).default([]),
      cover: image().optional(),
      /** Mô tả ảnh bìa cho trình đọc màn hình. */
      coverAlt: z.string().optional(),
      /** Chú thích dưới ảnh ở trang bài, ghi cả nguồn ảnh (ví dụ "… Ảnh: TTXVN phát"). */
      coverCaption: z.string().optional(),
      references: z
        .array(z.object({ text: z.string(), doi: z.string().optional(), url: z.string().optional() }))
        .default([]),
    }),
});

const notesEn = defineCollection({
  loader: longForm('notes', 'en'),
  schema: z.object({
    title: z.string(),
    summary: z.string().optional(),
    coverAlt: z.string().optional(),
    coverCaption: z.string().optional(),
  }),
});

const programs = defineCollection({
  loader: longForm('programs', 'vi'),
  schema: z.object({
    title: z.string(),
    lede: z.string(),
    order: z.number().default(0),
    coOrganisers: z.array(z.string()).default([]),
  }),
});

const programsEn = defineCollection({
  loader: longForm('programs', 'en'),
  schema: z.object({ title: z.string(), lede: z.string().optional() }),
});

const training = defineCollection({
  loader: longForm('training', 'vi'),
  schema: z.object({ title: z.string(), lede: z.string().optional(), order: z.number().default(0) }),
});

const trainingEn = defineCollection({
  loader: longForm('training', 'en'),
  schema: z.object({ title: z.string(), lede: z.string().optional() }),
});

/* ---------- Dữ liệu ngắn ---------- */

const areas = defineCollection({
  loader: dataFiles('areas'),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      name_en: z.string().optional(),
      summary: z.string(),
      summary_en: z.string().optional(),
      icon: icon.default('flask'),
      /** Ảnh thẻ hướng (trang chủ) và hình lớn ở trang hướng (ngang, ~1600×1000). Không có thì dùng hình minh hoạ tự sinh. */
      cover: image().optional(),
      /** Chú thích hình ở trang hướng: ảnh chụp gì. */
      coverCaption: z.string().optional(),
      coverCaption_en: z.string().optional(),
      /** Tác giả và giấy phép ảnh, ví dụ "Mikael Häggström, M.D., CC0, qua Wikimedia Commons". */
      coverCredit: z.string().optional(),
      coverCredit_en: z.string().optional(),
      /** Trang gốc của ảnh; dòng ghi nguồn dẫn tới đây. */
      coverSource: z.url().optional(),
      lead: reference('people').optional(),
      recruiting: z.boolean().default(false),
      order: z.number().default(0),
    }),
});

const people = defineCollection({
  loader: frontmatterOnly('people'),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      photo: image().optional(),
      /** Chỉ hiện ảnh khi đã có đồng ý của người đó. */
      photoConsent: z.boolean().default(false),
      affiliation: z.string().optional(),
      affiliation_en: z.string().optional(),
      cardAffiliation: z.string().optional(),
      cardAffiliation_en: z.string().optional(),
      qualifications: z.string().optional(),
      qualifications_en: z.string().optional(),
      /** Nội dung thẻ người hướng dẫn trên trang Đội ngũ nghiên cứu. */
      supervisorCard: z.object({
        order: z.number().int().positive(),
        name: z.string(),
        name_en: z.string(),
        qualifications: z.string(),
        qualifications_en: z.string(),
        qualificationLabel: z.enum(['academicTitles', 'qualification', 'qualifications']).default('qualifications'),
        position: z.string().optional(),
        position_en: z.string().optional(),
        researchExperience: z.string().optional(),
        researchExperience_en: z.string().optional(),
        interests: z.array(z.string()).min(1).max(3).optional(),
        interests_en: z.array(z.string()).min(1).max(3).optional(),
        /** false: thẻ không ghi dòng đơn vị công tác; trường `affiliation` vẫn dùng cho trang hồ sơ và số liệu. */
        showAffiliation: z.boolean().default(true),
      }).optional(),
      /** Chức vụ tại đơn vị công tác (ví dụ "Trưởng khoa Công nghệ phần mềm"); khác với vai trò tại nhóm trong `roles`. */
      position: z.string().optional(),
      position_en: z.string().optional(),
      /** Giới thiệu: dòng trống ngăn các đoạn. Hiện ở trang hồ sơ và thẻ ban điều hành. */
      bio: z.string().optional(),
      bio_en: z.string().optional(),
      /** Lĩnh vực quan tâm, mỗi mục vài từ. Thiếu bản EN thì trang tiếng Anh hiện bản VI. */
      interests: z.array(z.string()).default([]),
      interests_en: z.array(z.string()).default([]),
      /** Công bố tiêu biểu tự điền: mỗi mục một trích dẫn đầy đủ (`text`), giữ nguyên ngôn ngữ gốc, mới nhất ở trên, kèm
       *  xếp hạng nơi công bố nếu có (`venueRank`); ghi chữ trơn cũng được. Có danh sách này thì trang hồ sơ dùng nó thay
       *  cho các công bố tự gom từ mục Kết quả. */
      publications: z.array(z.union([z.string(), z.object({ text: z.string(), ...venueRank })])).default([]),
      /** Sách chuyên khảo, giáo trình tự điền: mỗi mục một trích dẫn đầy đủ, giữ nguyên ngôn ngữ gốc, mới nhất ở trên.
       *  Trang hồ sơ hiện thành mục riêng ngay sau Công bố tiêu biểu. Chương sách ghi ở publications. */
      books: z.array(z.string()).default([]),
      /** Sáng chế tự điền (đơn đăng ký hoặc bằng đã cấp): mỗi mục một trích dẫn đầy đủ, giữ nguyên ngôn ngữ gốc,
       *  mới nhất ở trên. Trang hồ sơ hiện thành mục riêng ngay sau Sách chuyên khảo, giáo trình. */
      patents: z.array(z.string()).default([]),
      /** Nhiệm vụ khoa học và công nghệ ngoài nhóm (đề tài, dự án các cấp), mới nhất ở trên. Dự án của nhóm đã có cấp
       *  đề tài (`level`) tự hiện cùng mục "Nhiệm vụ KH&CN các cấp" trên trang hồ sơ, không ghi lại ở đây. */
      grants: z
        .array(
          z.object({
            title: z.string(),
            title_en: z.string().optional(),
            /** Mã số nhiệm vụ, ví dụ "CS-2023-01". */
            code: z.string().optional(),
            /** Bỏ trống khi nguồn không ghi cấp (ví dụ đề tài của quỹ tư nhân). */
            level: z.enum(['national', 'ministerial', 'provincial', 'institutional', 'international']).optional(),
            /** Cơ quan quản lý hoặc tài trợ. */
            funder: z.string().optional(),
            funder_en: z.string().optional(),
            /** Bỏ trống khi nguồn không ghi vai trò: nhiệm vụ xếp vào nhóm Tham gia, dòng không ghi vai trò. */
            role: z.enum(['lead', 'colead', 'secretary', 'key', 'member']).optional(),
            /** Ví dụ "2020–2023", "10/2016–10/2020" hoặc "2025–nay"; bản tiếng Anh tự đổi chữ "nay". */
            period: z.string().optional(),
            status: z.enum(['active', 'completed']).optional(),
            /** Xếp loại nghiệm thu: Đạt, Khá, Tốt, Xuất sắc. */
            rating: z.enum(['pass', 'fair', 'good', 'excellent']).optional(),
          }),
        )
        .default([]),
      /** Cách tên người này xuất hiện trong danh sách tác giả, để in đậm (ví dụ "B. M. Tran").
       *  Bỏ trống thì tự suy từ họ tên: "Trần Bình Minh" → "B. M. Tran"; tên đầy đủ luôn được in đậm. */
      citationNames: z.array(z.string()).default([]),
      /** Giải thưởng tự điền, mỗi mục một dòng (ví dụ "2026 · Giải Ba, …"), mới nhất ở trên. */
      awards: z.array(z.string()).default([]),
      awards_en: z.array(z.string()).default([]),
      /** Học vấn và đào tạo, mục mới nhất ở trên. */
      education: z
        .array(
          z.object({
            degree: z.string(),
            degree_en: z.string().optional(),
            place: z.string(),
            place_en: z.string().optional(),
            /** Ví dụ "2020–2026", "2024–nay" hoặc "2027–2031, dự kiến"; bản tiếng Anh tự đổi "nay", "dự kiến", "đang học". */
            period: z.string().optional(),
          }),
        )
        .default([]),
      /** Hồ sơ mẫu để tham khảo cách điền: không vào danh sách hay số liệu, trang chỉ sinh khi chạy trên máy. */
      sample: z.boolean().default(false),
      /** Tạm ẩn khỏi web: không vào danh sách, số liệu hay nhóm thực hiện, không sinh trang hồ sơ. Bỏ cờ để hiện lại. */
      hidden: z.boolean().default(false),
      links: z
        .object({
          website: z.url().optional(),
          linkedin: z.url().optional(),
          github: z.url().optional(),
          scholar: z.url().optional(),
          orcid: z.string().optional(),
        })
        .default({}),
      roles: z
        .array(
          z.object({
            term,
            /** leader = Trưởng nhóm nghiên cứu (Group Leader; thường kèm thêm một vai trò khác, ví dụ mentor),
             *  lead = Nghiên cứu viên chính (Lead Researcher), member = Nghiên cứu viên (Researcher),
             *  mentor = Người hướng dẫn khoa học (Research Supervisor). */
            group: z.enum(['leader', 'committee', 'lead', 'member', 'mentor']),
            title: z.string().optional(),
            title_en: z.string().optional(),
            area: reference('areas').optional(),
          }),
        )
        .default([]),
    }),
});

const outputs = defineCollection({
  loader: dataFiles('outputs'),
  schema: z.object({
    /** preprint: bản thảo công bố trước (bioRxiv, medRxiv…), không tính vào số công bố. */
    type: z.enum(['paper', 'preprint', 'poster', 'award', 'dataset', 'code', 'talk']),
    /** Tiêu đề gốc, giữ nguyên ngôn ngữ công bố; title_en cho bài/giải có tên tiếng Việt. */
    title: z.string(),
    title_en: z.string().optional(),
    /** Danh sách tác giả theo đúng thứ tự trên bài (ví dụ "B. M. Tran, D. H. Tran"). Giải thưởng có thể bỏ trống. */
    authors: z.string().optional(),
    people: z.array(reference('people')).default([]),
    venue: z.string().optional(),
    venue_en: z.string().optional(),
    /** Tập, số, trang (ví dụ "LNAI 16918, Part I, Springer, pp. 102–114"). */
    details: z.string().optional(),
    /** Ghi chú ngắn, ví dụ "Đã được chấp nhận đăng" / "Accepted". */
    note: z.string().optional(),
    note_en: z.string().optional(),
    date: z.coerce.date(),
    doi: z.string().optional(),
    ...venueRank,
    url: z.string().optional(),
    pdf: z.string().optional(),
    codeUrl: z.string().optional(),
    dataUrl: z.string().optional(),
    project: reference('projects').optional(),
    featured: z.boolean().default(false),
  }),
});

const editions = defineCollection({
  loader: dataFiles('editions'),
  schema: z.object({
    program: reference('programs'),
    year: z.number().int(),
    title: z.string().optional(),
    title_en: z.string().optional(),
    status: z.enum(['upcoming', 'open', 'closed', 'done']),
    deadline: z.coerce.date().optional(),
    timeline: z
      .array(z.object({ label: z.string(), label_en: z.string().optional(), date: z.coerce.date() }))
      .default([]),
    rulesPdf: z.string().optional(),
    submitUrl: z.string().optional(),
    faq: z
      .array(
        z.object({
          q: z.string(),
          q_en: z.string().optional(),
          a: z.string(),
          a_en: z.string().optional(),
        }),
      )
      .default([]),
    results: z
      .array(
        z.object({
          award: z.string(),
          award_en: z.string().optional(),
          project: z.string(),
          team: z.string().optional(),
          university: z.string().optional(),
        }),
      )
      .default([]),
  }),
});

const events = defineCollection({
  loader: dataFiles('events'),
  schema: z.object({
    title: z.string(),
    title_en: z.string().optional(),
    program: reference('programs').optional(),
    start: z.coerce.date(),
    end: z.coerce.date().optional(),
    place: z.string().optional(),
    speakers: z.string().optional(),
    registerUrl: z.string().optional(),
    recordingUrl: z.string().optional(),
  }),
});

const problems = defineCollection({
  loader: dataFiles('problems'),
  schema: z.object({
    title: z.string(),
    title_en: z.string().optional(),
    summary: z.string(),
    summary_en: z.string().optional(),
    proposer: z.string(),
    area: reference('areas').optional(),
    status: z.enum(['open', 'matched', 'closed']),
    deadline: z.coerce.date().optional(),
    briefPdf: z.string().optional(),
    contactUrl: z.string().optional(),
  }),
});

const partners = defineCollection({
  loader: frontmatterOnly('partners'),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      name_en: z.string().optional(),
      /** Tên viết tắt hiện trong ô vuông khi chưa có logo (SVAU, HMU…). */
      shortName: z.string().optional(),
      logo: image().optional(),
      /** Logo cho nền tối (footer). */
      logoDark: image().optional(),
      url: z.url().optional(),
      /** patron = đơn vị bảo trợ, strategic = đồng sáng lập nhóm. */
      tier: z.enum(['patron', 'strategic', 'academic', 'community', 'supporter']),
      blurb: z.string().optional(),
      blurb_en: z.string().optional(),
      order: z.number().default(0),
      /** Tạm ẩn khỏi các mục đơn vị của nhóm (bảo trợ, đồng sáng lập; chân trang, trang Giới thiệu). Trang Quỹ MEDSEED
       *  gọi đơn vị theo id riêng nên vẫn hiện. */
      hidden: z.boolean().default(false),
    }),
});

/** Cơ sở (trường, viện, bệnh viện) nơi thành viên học tập, làm việc. Hiện chỉ dùng tọa độ thành phố cho các cung nối
 *  trên địa cầu hero và ảnh chia sẻ (thành phố Australia có thành viên); bản đồ cơ sở và số "cơ sở nghiên cứu" đã bỏ
 *  khỏi web (dễ bị hiểu nhầm là cơ sở nghiên cứu của nhóm). Thành viên được tính vào cơ sở khi phần sau dấu phẩy cuối
 *  của một đơn vị trong `affiliation` trùng một tên trong `match`. */
const institutions = defineCollection({
  loader: dataFiles('institutions'),
  schema: z.object({
    name: z.string(),
    name_en: z.string().optional(),
    url: z.url().optional(),
    city: z.string(),
    city_en: z.string().optional(),
    country: z.enum(['vn', 'au']),
    lat: z.number().min(-90).max(90),
    lon: z.number().min(-180).max(180),
    match: z.array(z.string()).min(1),
    order: z.number().default(0),
  }),
});

/** Mục Quỹ MEDSEED: mỗi ngôn ngữ một file (vi.yml, en.yml) cùng cấu trúc. */
const titled = z.array(z.object({ title: z.string(), text: z.string() })).default([]);
const medseed = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/medseed', generateId: byFileName }),
  schema: z.object({
    title: z.string(),
    fullName: z.string(),
    tagline: z.string().optional(),
    lede: z.string(),
    about: z.string(),
    vision: z.string(),
    mission: z.string(),
    support: titled,
    audience: z.string(),
    principles: titled,
    manager: z.string(),
    closing: z.object({ opening: z.string(), text: z.string(), signoff: z.string() }),
    /** Mô tả ngắn (≤ 160 ký tự) cho Google và khi chia sẻ link. */
    description: z.string().max(170).optional(),
    /** Ghi chú trạng thái (ví dụ đang là dự thảo); xoá khi không còn cần. */
    statusNote: z.string().optional(),
    launchNote: z.string().optional(),
    /** Link đăng ký đề tài; để trống khi chưa mở. */
    registerUrl: z.string().optional(),
    /** Hiện thay nút đăng ký khi chưa có registerUrl. */
    registerNote: z.string().optional(),
    facts: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
    requirements: z.array(z.string()).default([]),
    benefits: z.array(z.string()).default([]),
    fundingAllowed: z.array(z.string()).default([]),
    fundingNotAllowed: z.array(z.string()).default([]),
    steps: titled,
    governance: titled,
    ethics: z.array(z.string()).default([]),
    sponsors: z.array(z.string()).default([]),
    /** Đơn vị đồng sáng lập Quỹ (id trong collection partners). */
    founders: z.array(reference('partners')).default([]),
    acknowledgementVi: z.string().optional(),
    acknowledgementEn: z.string().optional(),
  }),
});

/** Vị trí đang tuyển của từng dự án (trang Cơ hội). Một file .yml cho mỗi vị trí. */
const opportunities = defineCollection({
  loader: dataFiles('opportunities'),
  schema: z.object({
    title: z.string(),
    title_en: z.string().optional(),
    project: reference('projects'),
    projectLabel: z.string().optional(),
    projectLabel_en: z.string().optional(),
    /** closed = ẩn khỏi trang; vị trí quá hạn nộp cũng tự ẩn ở lần build kế tiếp. */
    status: z.enum(['open', 'closed']).default('open'),
    /** Hạn nộp hồ sơ; để trống thì ghi "đến khi tuyển đủ". */
    deadline: z.coerce.date().optional(),
    summary: z.string(),
    summary_en: z.string().optional(),
    audience: z.string().optional(),
    audience_en: z.string().optional(),
    /** Hình thức làm việc, ví dụ "Trực tuyến". */
    mode: z.string().optional(),
    mode_en: z.string().optional(),
    /** Thời gian tham gia, ví dụ "Đến tháng 11/2027". */
    commitment: z.string().optional(),
    commitment_en: z.string().optional(),
    tasks: z.array(z.string()).default([]),
    tasks_en: z.array(z.string()).default([]),
    requirements: z.array(z.string()).default([]),
    requirements_en: z.array(z.string()).default([]),
    preferred: z.array(z.string()).default([]),
    preferred_en: z.array(z.string()).default([]),
    development: z.array(z.string()).default([]),
    development_en: z.array(z.string()).default([]),
    order: z.number().default(0),
  }),
});

/** Nội dung chung của trang Cơ hội: mỗi ngôn ngữ một file (vi.yml, en.yml) cùng cấu trúc. */
/** Trang Giới thiệu: một file, trường tiếng Anh đặt cạnh trường tiếng Việt (hậu tố _en). */
const aboutItem = z.object({
  icon,
  title: z.string(),
  title_en: z.string().optional(),
  text: z.string(),
  text_en: z.string().optional(),
});
const aboutPage = defineCollection({
  loader: glob({ pattern: 'about.yml', base: './src/content/about-page', generateId: byFileName }),
  schema: z.object({
    /** Mô tả ngắn (≤ 160 ký tự) cho Google và khi chia sẻ link. */
    description: z.string().max(170),
    description_en: z.string().max(170).optional(),
    /** Các cụm ngắn dưới câu khẩu hiệu trên banner. */
    pillars: z.array(z.string()).default([]),
    pillars_en: z.array(z.string()).default([]),
    /** Về chúng tôi: các đoạn cách nhau một dòng trống; hai đoạn đầu cũng hiện ở trang chủ. */
    intro: z.string(),
    intro_en: z.string().optional(),
    vision: z.string(),
    vision_en: z.string().optional(),
    mission: z.string(),
    mission_en: z.string().optional(),
    values: z.array(aboutItem).default([]),
    /** Định hướng hoạt động; link = trang liên quan trên web. */
    focus: z
      .array(
        aboutItem.extend({
          link: z.enum(['research', 'outputs', 'people', 'notes', 'opportunities', 'medseed', 'join']).optional(),
        }),
      )
      .default([]),
    alignment: z.string().optional(),
    alignment_en: z.string().optional(),
    documents: z
      .array(
        z.object({
          name: z.string(),
          name_en: z.string().optional(),
          url: z.url().optional(),
          /** Cơ quan ban hành và ngày, ví dụ "Bộ Chính trị · 22/12/2024". */
          issuer: z.string().optional(),
          issuer_en: z.string().optional(),
          text: z.string(),
          text_en: z.string().optional(),
        }),
      )
      .default([]),
    themesLabel: z.string().optional(),
    themesLabel_en: z.string().optional(),
    themes: z.array(z.string()).default([]),
    themes_en: z.array(z.string()).default([]),
    /** Đoạn giới thiệu ở mục Đơn vị đồng sáng lập (logo, tên lấy từ Đối tác hạng strategic). */
    founders: z.string().optional(),
    founders_en: z.string().optional(),
  }),
});

const opportunitiesPage = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/opportunities-page', generateId: byFileName }),
  schema: z.object({
    title: z.string(),
    lede: z.string(),
    /** Mô tả ngắn (≤ 160 ký tự) cho Google và khi chia sẻ link. */
    description: z.string().max(170).optional(),
    benefits: titled,
    eligibility: z.array(z.string()).default([]),
    documents: z.array(z.string()).default([]),
    steps: titled,
    /** Hiện ở bước nộp hồ sơ khi Cài đặt chung chưa có email hoặc link form. */
    applyNote: z.string().optional(),
  }),
});

const settings = defineCollection({
  loader: glob({ pattern: 'site.yml', base: './src/content/settings', generateId: byFileName }),
  schema: z.object({
    labName: z.string(),
    labName_en: z.string().optional(),
    /** Dòng nhỏ dưới tên nhóm trên header và footer. */
    tagline: z.string().optional(),
    tagline_en: z.string().optional(),
    affiliation: z.string(),
    affiliation_en: z.string().optional(),
    heroEyebrow: z.string(),
    heroEyebrow_en: z.string().optional(),
    heroTitle: z.string(),
    heroTitle_en: z.string().optional(),
    heroLede: z.string(),
    heroLede_en: z.string().optional(),
    accent: hex.refine(
      (value) => contrastRatio(value, BASE_BG) >= MIN_CONTRAST,
      `Màu nhấn phải có độ tương phản ≥ ${MIN_CONTRAST}:1 trên nền trắng`,
    ),
    currentTerm: term,
    /** Bật khi trang còn dùng nội dung mẫu: hiện dải thông báo trên đầu mọi trang. */
    sampleContent: z.boolean().default(false),
    /** Tính năng Tham gia và ứng tuyển (nút Tham gia, trang Tham gia, trang Cơ hội, nút ứng tuyển ở dự án, vị trí đang
     *  tuyển, dải mời tham gia ở trang chủ). Tắt từ 05/12/2026 theo góp ý của nhóm: mọi nút và mục đều ẩn, bốn trang
     *  /tham-gia/, /co-hoi/ (và bản EN) chuyển về trang chủ. Code và nội dung giữ nguyên để bật lại. */
    joinEnabled: z.boolean().default(false),
    joinTracks: z
      .array(
        z.object({
          icon: icon,
          title: z.string(),
          title_en: z.string().optional(),
          text: z.string(),
          text_en: z.string().optional(),
          url: z.string().optional(),
        }),
      )
      .max(3)
      .default([]),
    forms: z
      .object({ join: z.string().optional(), proposal: z.string().optional(), contact: z.string().optional() })
      .default({}),
    contactEmail: z.email().optional(),
    socials: z.array(z.object({ name: z.string(), url: z.url() })).default([]),
  }),
});

export const collections = {
  projects,
  projectsEn,
  notes,
  notesEn,
  programs,
  programsEn,
  training,
  trainingEn,
  areas,
  people,
  outputs,
  editions,
  events,
  problems,
  partners,
  institutions,
  medseed,
  opportunities,
  opportunitiesPage,
  aboutPage,
  settings,
};
