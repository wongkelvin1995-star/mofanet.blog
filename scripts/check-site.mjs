// 构建产物 SEO 自检：npm run build 之后执行 npm run check:site
// 检查项：站内死链、每页唯一 H1、标题 / 描述是否缺失或重复、canonical、
//         JSON-LD 能否解析、推广链接是否都带 rel="sponsored"、sitemap 是否覆盖全部页面。
import fs from 'node:fs';
import path from 'node:path';

const dist = path.join(process.cwd(), 'dist');
if (!fs.existsSync(dist)) {
  console.error('没有找到 dist/，请先运行 npm run build');
  process.exit(1);
}

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const files = walk(dist);
const pages = files.filter((f) => f.endsWith('.html'));
const urlOf = (f) => '/' + path.relative(dist, f).replace(/\\/g, '/').replace(/index\.html$/, '');
const exists = (href) => {
  const clean = decodeURI(href.split('#')[0].split('?')[0]);
  const target = path.join(dist, clean);
  return fs.existsSync(clean.endsWith('/') ? path.join(target, 'index.html') : target);
};

const problems = [];
const titles = new Map();
const descs = new Map();
let affLinks = 0;
let internalLinks = 0;
let ldBlocks = 0;
let images = 0;
const stats = [];

for (const f of pages) {
  const html = fs.readFileSync(f, 'utf8');
  const url = urlOf(f);
  const is404 = url === '/404.html';

  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] ?? '';
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;

  if (!title) problems.push(`${url}: 缺少 <title>`);
  if (!desc) problems.push(`${url}: 缺少 meta description`);
  if (h1 !== 1) problems.push(`${url}: H1 数量为 ${h1}`);
  if (!is404) {
    if (!canonical.endsWith(url)) problems.push(`${url}: canonical 不匹配 → ${canonical}`);
    if (titles.has(title)) problems.push(`${url}: 标题与 ${titles.get(title)} 重复`);
    if (descs.has(desc)) problems.push(`${url}: 描述与 ${descs.get(desc)} 重复`);
    titles.set(title, url);
    descs.set(desc, url);
    if (desc.length < 50) problems.push(`${url}: 描述偏短（${desc.length} 字）`);
    if (desc.length > 160) problems.push(`${url}: 描述偏长（${desc.length} 字）`);
  }
  stats.push({ url, title: title.length, desc: desc.length });

  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    ldBlocks++;
    try {
      JSON.parse(m[1]);
    } catch {
      problems.push(`${url}: JSON-LD 无法解析`);
    }
  }

  // 图片：必须有替代文字和宽高（避免布局跳动），文件必须存在
  for (const m of html.matchAll(/<img\s[^>]*>/g)) {
    images++;
    const tag = m[0];
    const src = tag.match(/\ssrc="([^"]+)"/)?.[1] ?? '';
    if (!/\salt="[^"]+"/.test(tag)) problems.push(`${url}: 图片缺少 alt → ${src}`);
    if (!/\swidth="\d+"/.test(tag) || !/\sheight="\d+"/.test(tag)) problems.push(`${url}: 图片缺少宽高 → ${src}`);
    if (src.startsWith('/') && !exists(src)) problems.push(`${url}: 图片文件不存在 → ${src}`);
  }

  for (const m of html.matchAll(/<a\s[^>]*href="([^"]+)"[^>]*>/g)) {
    const href = m[1];
    const tag = m[0];
    if (href.startsWith('/')) {
      internalLinks++;
      if (!exists(href)) problems.push(`${url}: 站内死链 ${href}`);
      if (!/\/$|\.[a-z0-9]+$/i.test(href.split('#')[0])) problems.push(`${url}: 链接缺少结尾斜杠 ${href}`);
    } else if (/^https?:\/\//.test(href)) {
      if (/[?&]code=/.test(href)) {
        affLinks++;
        if (!/rel="[^"]*sponsored/.test(tag)) problems.push(`${url}: 推广链接缺少 rel="sponsored" → ${href}`);
      } else if (!/rel="[^"]*nofollow/.test(tag)) {
        problems.push(`${url}: 外链缺少 rel="nofollow" → ${href}`);
      }
    }
  }
}

// sitemap 覆盖率
const sitemapUrls = files
  .filter((f) => /sitemap-\d+\.xml$/.test(f))
  .flatMap((f) => [...fs.readFileSync(f, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));
for (const f of pages) {
  const url = urlOf(f);
  if (url !== '/404.html' && !sitemapUrls.includes(url)) problems.push(`${url}: 未出现在 sitemap 中`);
}

const longest = [...stats].sort((a, b) => b.title - a.title)[0];
console.log(`页面 ${pages.length} 个｜sitemap 网址 ${sitemapUrls.length} 个｜站内链接 ${internalLinks} 条｜推广链接 ${affLinks} 条｜JSON-LD ${ldBlocks} 段｜图片 ${images} 张`);
console.log(`最长标题 ${longest.title} 字（${longest.url}）｜描述长度 ${Math.min(...stats.map((s) => s.desc))}–${Math.max(...stats.map((s) => s.desc))} 字`);
console.log(problems.length ? `\n发现 ${problems.length} 个问题：\n- ${problems.join('\n- ')}` : '\n全部检查通过。');
process.exit(problems.length ? 1 : 0);
