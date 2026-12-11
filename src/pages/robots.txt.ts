import type { APIRoute } from 'astro';
import { SITE } from '../config';

// robots.txt：全站允许抓取，并声明 sitemap 位置（Bing / Google 都会读取）
export const GET: APIRoute = () => {
  const body = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${new URL('/sitemap-index.xml', SITE.url).href}`,
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
