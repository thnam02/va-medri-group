// Dữ liệu có cấu trúc (schema.org, JSON-LD) cho công cụ tìm kiếm.
import type { CollectionEntry } from 'astro:content';
import { personUrl, route, withBase, type Lang } from '../i18n/routes';
import { loc, type Settings } from './content';

type JsonLd = Record<string, unknown>;
const abs = (path: string, site: URL) => new URL(path, site).href;

/** Trang chủ: tổ chức nghiên cứu + website. */
export function homeJsonLd(settings: Settings, lang: Lang, site: URL): JsonLd[] {
  const url = abs(route('home', lang), site);
  const name = loc(settings, 'labName', lang).text;
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'ResearchOrganization',
      name,
      alternateName: 'Vietnam–Australia Medical Research and Innovation Group',
      url,
      logo: abs(withBase('/brand/va-medri-icon-512.png'), site),
      description: loc(settings, 'affiliation', lang).text,
      ...(settings.contactEmail ? { email: settings.contactEmail } : {}),
      ...(settings.socials.length > 0 ? { sameAs: settings.socials.map((social) => social.url) } : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name,
      url,
      inLanguage: lang,
    },
  ];
}

/** Trang hồ sơ: một người (ảnh chỉ khi đã đồng ý). */
export function personJsonLd(
  person: CollectionEntry<'people'>,
  lang: Lang,
  site: URL,
  options: { image?: string; jobTitle?: string; affiliation?: string; labName: string },
): JsonLd {
  const links = Object.values(person.data.links)
    .filter((value): value is string => Boolean(value))
    .map((value) => (value.startsWith('http') ? value : `https://orcid.org/${value}`));
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: person.data.name,
    url: abs(personUrl(person.id, lang), site),
    ...(options.image ? { image: abs(options.image, site) } : {}),
    ...(options.jobTitle ? { jobTitle: options.jobTitle } : {}),
    ...(options.affiliation ? { affiliation: { '@type': 'Organization', name: options.affiliation } } : {}),
    memberOf: { '@type': 'ResearchOrganization', name: options.labName, url: abs(route('home', lang), site) },
    ...(links.length > 0 ? { sameAs: links } : {}),
  };
}

/** Trang Kết quả: danh sách bài báo và preprint (ScholarlyArticle) để công cụ tìm kiếm đọc được. */
export function outputsJsonLd(
  outputs: CollectionEntry<'outputs'>[],
  lang: Lang,
  site: URL,
  options: { name: string; description: string; labName: string },
): JsonLd {
  const articles = outputs.filter((output) => ['paper', 'preprint'].includes(output.data.type));
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: options.name,
    description: options.description,
    url: abs(route('outputs', lang), site),
    inLanguage: lang,
    isPartOf: { '@type': 'WebSite', name: options.labName, url: abs(route('home', lang), site) },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: articles.map((output, index) => {
        const d = output.data;
        const doiUrl = d.doi ? `https://doi.org/${d.doi}` : undefined;
        return {
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'ScholarlyArticle',
            headline: loc(d, 'title', lang).text,
            ...(d.authors
              ? { author: d.authors.split(', ').map((name) => ({ '@type': 'Person', name: name.replace(/[†*]/g, '') })) }
              : {}),
            ...(d.venue ? { isPartOf: { '@type': 'Periodical', name: loc(d, 'venue', lang).text } } : {}),
            datePublished: String(d.date.getFullYear()),
            ...(doiUrl ? { sameAs: doiUrl, identifier: { '@type': 'PropertyValue', propertyID: 'DOI', value: d.doi } } : {}),
            ...((doiUrl ?? d.url) ? { url: doiUrl ?? d.url } : {}),
          },
        };
      }),
    },
  };
}

/** Trang Giới thiệu: AboutPage, nội dung chính là tổ chức nghiên cứu cùng các đơn vị đồng sáng lập. */
export function aboutJsonLd(
  settings: Settings,
  lang: Lang,
  site: URL,
  options: { description: string; founders: CollectionEntry<'partners'>[] },
): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    url: abs(route('about', lang), site),
    inLanguage: lang,
    description: options.description,
    mainEntity: {
      '@type': 'ResearchOrganization',
      name: loc(settings, 'labName', lang).text,
      alternateName: 'Vietnam–Australia Medical Research and Innovation Group',
      url: abs(route('home', lang), site),
      logo: abs(withBase('/brand/va-medri-icon-512.png'), site),
      ...(options.founders.length > 0
        ? {
            founder: options.founders.map((partner) => ({
              '@type': 'Organization',
              name: loc(partner.data, 'name', lang).text,
              ...(partner.data.url ? { url: partner.data.url } : {}),
            })),
          }
        : {}),
    },
  };
}

/** Hàng đường dẫn (BreadcrumbList): trang chủ → … → trang hiện tại. */
export function breadcrumbJsonLd(items: { name: string; path: string }[], site: URL): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: abs(item.path, site),
    })),
  };
}

/** Trang hướng nghiên cứu: CollectionPage về một chủ đề, liệt kê các dự án của hướng. */
export function areaJsonLd(
  lang: Lang,
  site: URL,
  options: { name: string; description: string; path: string; image?: string; labName: string; projects: { name: string; path: string }[] },
): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: options.name,
    description: options.description,
    url: abs(options.path, site),
    inLanguage: lang,
    about: { '@type': 'Thing', name: options.name },
    ...(options.image ? { image: abs(options.image, site) } : {}),
    isPartOf: { '@type': 'WebSite', name: options.labName, url: abs(route('home', lang), site) },
    ...(options.projects.length > 0
      ? {
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: options.projects.map((project, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: project.name,
              url: abs(project.path, site),
            })),
          },
        }
      : {}),
  };
}

/** Trang dự án: ResearchProject của nhóm, kèm thành viên (có link hồ sơ khi có), hướng và thời gian. */
export function projectJsonLd(
  lang: Lang,
  site: URL,
  options: {
    name: string;
    description?: string;
    path: string;
    image?: string;
    area?: string;
    funding?: string;
    startDate?: Date;
    labName: string;
    members: { name: string; path?: string }[];
  },
): JsonLd {
  const day = (date: Date) => date.toISOString().slice(0, 10);
  return {
    '@context': 'https://schema.org',
    '@type': 'ResearchProject',
    name: options.name,
    ...(options.description ? { description: options.description } : {}),
    url: abs(options.path, site),
    ...(options.image ? { image: abs(options.image, site) } : {}),
    ...(options.area ? { knowsAbout: options.area } : {}),
    ...(options.funding ? { funder: { '@type': 'Organization', name: options.funding } } : {}),
    ...(options.startDate ? { foundingDate: day(options.startDate) } : {}),
    parentOrganization: { '@type': 'ResearchOrganization', name: options.labName, url: abs(route('home', lang), site) },
    ...(options.members.length > 0
      ? {
          member: options.members.map((member) => ({
            '@type': 'Person',
            name: member.name,
            ...(member.path ? { url: abs(member.path, site) } : {}),
          })),
        }
      : {}),
  };
}
