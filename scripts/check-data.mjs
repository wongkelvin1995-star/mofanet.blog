// 数据自检：解析 src/data/airport-database.md 并打印每家的关键字段，
// 用来在更新资料库后快速确认解析结果没有缺项。用法：npm run check:data
import fs from 'node:fs';
import path from 'node:path';
import { loadDatabase } from '../src/lib/airports.ts';
import { currentAirports, renderAirports } from './make-readme.mjs';

const db = loadDatabase();
console.log(`资料库更新日期：${db.updated}｜共 ${db.airports.length} 家\n`);

const pad = (s, n) => {
  s = String(s ?? '');
  const w = [...s].reduce((a, c) => a + (c.charCodeAt(0) > 255 ? 2 : 1), 0);
  return s + ' '.repeat(Math.max(0, n - w));
};

console.log(
  pad('#', 4) + pad('名称', 12) + pad('slug', 18) + pad('起价', 8) + pad('入门流量', 12) + pad('最高GB', 8) +
    pad('节点', 6) + pad('线路', 12) + pad('优惠码', 12) + pad('折扣', 8) + pad('年付小包', 10) + pad('章节', 5) + '实测 / 分类',
);
const problems = [];
for (const a of db.airports) {
  console.log(
    pad(a.rank, 4) + pad(a.name, 12) + pad(a.slug, 18) + pad(a.priceFrom ?? '—', 8) + pad(a.entryPlan?.traffic ?? '—', 12) +
      pad(a.maxTrafficGB ?? '—', 8) + pad(a.nodeCount || '—', 6) + pad(a.lineTags.join('+') || '—', 12) +
      pad(a.coupon.code || '—', 12) + pad(a.coupon.discount.slice(0, 4) || '—', 8) + pad(a.annualSmall ? `¥${a.annualSmall.price}` : '—', 10) +
      pad(a.sections.length, 5) + `${a.tests.map((t) => t.label).join(',') || '待观察'} / ${a.categories.join(',')}`,
  );
  if (a.sections.length !== 10) problems.push(`${a.name}: 章节数 ${a.sections.length}`);
  if (!a.affiliateUrl) problems.push(`${a.name}: 缺推广链接`);
  if (a.priceFrom === null) problems.push(`${a.name}: 未解析出月付起步价`);
  if (!a.coupon.code) problems.push(`${a.name}: 缺优惠码`);
  if (a.slug.startsWith('tool-')) problems.push(`${a.name}: 未配置 slug，使用了兜底值 ${a.slug}`);
  if (!a.updated) problems.push(`${a.name}: 缺更新日期`);
  for (const p of a.plans) if (!Object.keys(p.prices).length) problems.push(`${a.name}: 套餐「${p.name}」未解析出价格 → ${p.raw}`);
}
const slugs = new Set(db.airports.map((a) => a.slug));
if (slugs.size !== db.airports.length) problems.push('存在重复 slug');

// 测速图：核对 src/assets/speedtest/ 里的文件与品牌是否对得上
const imgDir = path.join(process.cwd(), 'src', 'assets', 'speedtest');
const imgFiles = fs.existsSync(imgDir) ? fs.readdirSync(imgDir).map((f) => f.replace(/\.[a-z0-9]+$/i, '')) : [];
const registered = [...fs.readFileSync(path.join(process.cwd(), 'src', 'lib', 'testImages.ts'), 'utf8').matchAll(/file:\s*'([^']+)'/g)].map((m) => m[1]);
const matched = [];
for (const f of imgFiles) {
  const m = f.match(/^(.+)-node-latency-test(?:-\d+)?$/);
  if (m && slugs.has(m[1])) matched.push(f);
  else if (registered.includes(f)) matched.push(f);
  else problems.push(`测速图 ${f} 没有对应的品牌，也没有在 src/lib/testImages.ts 登记，不会显示在页面上`);
}
for (const r of registered) if (!imgFiles.includes(r)) problems.push(`src/lib/testImages.ts 登记的图片 ${r} 找不到文件`);
for (const a of db.airports) {
  const n = imgFiles.filter((f) => new RegExp(`^${a.slug}-node-latency-test(-\\d+)?$`).test(f)).length;
  if (a.latency.length > n) problems.push(`${a.name}: 有 ${a.latency.length} 组延迟实测，只找到 ${n} 张实测图`);
  if (n > a.latency.length) problems.push(`${a.name}: 有 ${n} 张延迟实测图，但资料库只有 ${a.latency.length} 组延迟实测，多出的图不会显示`);
}
console.log(`\n测速图：${imgFiles.length} 张，已匹配 ${matched.length} 张`);

// README：机场一览表格是否与资料库一致
const readmeNow = currentAirports();
if (readmeNow === null) problems.push('README.md 里找不到机场一览的标记，npm run readme 无法更新表格');
else if (readmeNow !== renderAirports(db)) problems.push('README.md 的机场一览与资料库不一致，请运行 npm run readme');
else console.log('README 机场一览：与资料库一致');

console.log(problems.length ? `\n需要留意：\n- ${problems.join('\n- ')}` : '\n全部字段解析正常。');
