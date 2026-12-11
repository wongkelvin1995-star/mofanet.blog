import type { APIRoute } from 'astro';
import { SITE } from '../config';
import { getAirports } from '../lib/airports';
import { isoDate, toolUrl } from '../lib/format';
import { getGuides, guideUrl, ymd } from '../lib/guides';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// RSS：百科文章 + 工具测评，按更新时间倒序
export const GET: APIRoute = async () => {
  const guides = await getGuides();
  const items = [
    ...guides.map((g) => ({
      title: g.data.title,
      link: new URL(guideUrl(g), SITE.url).href,
      description: g.data.description,
      date: new Date(isoDate(ymd(g.data.updatedDate ?? g.data.pubDate))),
    })),
    ...getAirports().map((a) => ({
      title: a.title,
      link: new URL(toolUrl(a), SITE.url).href,
      description: a.description,
      date: new Date(isoDate(a.updated)),
    })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime());

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc(SITE.name)}</title>
<link>${SITE.url}/</link>
<description>${esc(SITE.description)}</description>
<language>zh-cn</language>
<atom:link href="${SITE.url}/rss.xml" rel="self" type="application/rss+xml"/>
${items
  .map(
    (i) => `<item>
<title>${esc(i.title)}</title>
<link>${i.link}</link>
<guid isPermaLink="true">${i.link}</guid>
<description>${esc(i.description)}</description>
<pubDate>${i.date.toUTCString()}</pubDate>
</item>`,
  )
  .join('\n')}
</channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
