import type { Airport } from './airports.ts';

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** 推广链接统一使用的 rel：向搜索引擎声明商业关系，且不传递权重 */
export const AFF_REL = 'sponsored nofollow noopener';

/**
 * 把资料库里的一行文字转成安全的行内 HTML：
 * 转义 → **加粗** → `代码` → 自动识别网址。
 * 推广域名的链接加 rel="sponsored"，其余外链加 rel="nofollow"。
 */
export function inline(text: string, affiliateUrl = ''): string {
  let s = escapeHtml(text);
  s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  let affHost = '';
  try {
    affHost = affiliateUrl ? new URL(affiliateUrl).host : '';
  } catch {
    affHost = '';
  }
  s = s.replace(/https?:\/\/[^\s）)，。｜、<]+/g, (u) => {
    const isAff = affHost !== '' && u.includes(affHost);
    return `<a href="${u}" target="_blank" rel="${isAff ? AFF_REL : 'nofollow noopener'}">${u.replace(/^https?:\/\//, '')}</a>`;
  });
  return s;
}

export function yuan(n: number | null | undefined): string {
  if (n === null || n === undefined) return '—';
  return `¥${Number.isInteger(n) ? n : String(n)}`;
}

export function gb(n: number | null | undefined): string {
  if (n === null || n === undefined) return '—';
  return n >= 1000 && n % 100 === 0 ? `${n / 1000} TB` : `${n} GB`;
}

/** 2026-12-09 → 2026 年 12 月 9 日 */
export function cnDate(d: string): string {
  const m = d.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[1]} 年 ${Number(m[2])} 月 ${Number(m[3])} 日` : d;
}

/** 东八区零点的 ISO 时间，供结构化数据与 RSS 使用 */
export function isoDate(d: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d}T00:00:00+08:00` : d;
}

export function entryLabel(a: Airport): string {
  if (!a.entryPlan || a.priceFrom === null) return '—';
  return `${yuan(a.priceFrom)}/月`;
}

export function testLabel(a: Airport): string {
  if (a.hasOwnerTest) return '站长实测';
  if (a.hasBrandTest) return '品牌方测速';
  return '待观察';
}

export const toolUrl = (a: Airport | string) => `/tools/${typeof a === 'string' ? a : a.slug}/`;

export function median(values: number[]): number {
  const s = [...values].sort((x, y) => x - y);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}
