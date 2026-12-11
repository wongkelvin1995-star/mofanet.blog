/**
 * 结构化数据（JSON-LD）生成器。
 * 原则：只描述页面上真实可见的内容；不生成评分（aggregateRating）等资料库里没有的数据。
 */
import { SITE } from '../config.ts';
import type { Airport } from './airports.ts';
import { isoDate } from './format.ts';

export const abs = (path: string) => new URL(path, SITE.url).href;

export interface Crumb {
  name: string;
  href: string;
}

export interface Faq {
  q: string;
  a: string;
}

const publisher = () => ({
  '@type': 'Organization',
  '@id': abs('/#organization'),
  name: SITE.name,
  url: abs('/'),
  logo: { '@type': 'ImageObject', url: abs('/logo.png'), width: 512, height: 512 },
});

export function websiteLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': abs('/#website'),
    name: SITE.name,
    alternateName: ['魔法上网工具百科', 'mofanet.blog'],
    url: abs('/'),
    description: SITE.description,
    inLanguage: SITE.lang,
    publisher: { '@id': abs('/#organization') },
  };
}

export function organizationLd() {
  return {
    '@context': 'https://schema.org',
    ...publisher(),
    description: SITE.tagline,
    publishingPrinciples: abs('/methodology/'),
    ownershipFundingInfo: abs('/disclosure/'),
  };
}

export function breadcrumbLd(crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: abs(c.href),
    })),
  };
}

export function faqLd(faqs: Faq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

export function itemListLd(name: string, path: string, items: { name: string; href: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    url: abs(path),
    inLanguage: SITE.lang,
    isPartOf: { '@id': abs('/#website') },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((it, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: it.name,
        url: abs(it.href),
      })),
    },
  };
}

export function articleLd(opts: {
  path: string;
  headline: string;
  description: string;
  published: string;
  modified: string;
  section?: string;
  about?: Record<string, unknown>;
  /** 页面里的配图（绝对地址），排在默认分享图之前 */
  images?: string[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    mainEntityOfPage: { '@type': 'WebPage', '@id': abs(opts.path) },
    headline: opts.headline,
    description: opts.description,
    inLanguage: SITE.lang,
    image: [...(opts.images ?? []), abs(SITE.ogImage)],
    datePublished: isoDate(opts.published),
    dateModified: isoDate(opts.modified),
    author: { '@type': 'Organization', name: SITE.author, url: abs('/about/') },
    publisher: publisher(),
    isPartOf: { '@id': abs('/#website') },
    ...(opts.section ? { articleSection: opts.section } : {}),
    ...(opts.about ? { about: opts.about } : {}),
  };
}

/** 测评页：Article + 被评对象（Service，带资料库中的真实月付价格区间） */
export function toolArticleLd(a: Airport, images: string[] = []) {
  const monthly = a.plans.map((p) => p.prices['月付']).filter((n): n is number => n !== undefined);
  const about: Record<string, unknown> = {
    '@type': 'Service',
    name: a.enName ? `${a.shortName}（${a.enName}）` : a.shortName,
    serviceType: '网络加速服务',
    ...(a.position ? { description: a.position } : {}),
    ...(monthly.length
      ? {
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: 'CNY',
            lowPrice: Math.min(...monthly),
            highPrice: Math.max(...monthly),
            offerCount: monthly.length,
          },
        }
      : {}),
  };
  return articleLd({
    path: `/tools/${a.slug}/`,
    headline: a.title,
    description: a.description,
    published: a.updated,
    modified: a.updated,
    section: '上网工具测评',
    about,
    images,
  });
}
