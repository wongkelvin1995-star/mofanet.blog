// 根据资料库重新生成 README.md 里的「机场一览」表格。
// 用法：npm run readme（更新资料库后运行）。只改写两个标记之间的内容，其余文字不动。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDatabase } from '../src/lib/airports.ts';
import { cnDate, median, yuan } from '../src/lib/format.ts';

const README = path.join(process.cwd(), 'README.md');
const START = '<!-- AIRPORTS:START 本段由 npm run readme 根据资料库生成，请勿手改 -->';
const END = '<!-- AIRPORTS:END -->';

const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ').trim();

/** 生成两个标记之间的 Markdown。 */
export function renderAirports(db = loadDatabase()) {
  const list = db.airports;
  const prices = list.map((a) => a.priceFrom).filter((n) => n !== null);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const cheapest = list.filter((a) => a.priceFrom === min).map((a) => a.shortName);
  const iepl = list.filter((a) => a.lineTags.includes('IEPL')).length;
  const iplc = list.filter((a) => a.lineTags.includes('IPLC')).length;

  const rows = list.map((a) => {
    const price = a.priceFrom === null ? '—' : `**${yuan(a.priceFrom)}**/月`;
    const traffic = a.entryPlan?.traffic ? a.entryPlan.traffic.replace(/\/月$/, '') : '—';
    return `| ${String(a.rank).padStart(2, '0')} | **${cell(a.name)}** | ${price} | ${cell(traffic)} | ${cell(a.position) || '—'} | [前往官网](${a.affiliateUrl}) |`;
  });

  return [
    '<a id="airports"></a>',
    '',
    `## ${list.length} 家机场一览：最低月付、主打与官网`,
    '',
    `资料核对日期：${cnDate(db.updated)}。共 ${list.length} 家，最低月付在 ${yuan(min)}–${yuan(max)} 之间，中位数 ${yuan(median(prices))}，最低的是${cheapest.join('、')}（${yuan(min)}/月）。其中 ${iepl} 家的线路说明出现 IEPL，${iplc} 家出现 IPLC。`,
    '',
    '| 排序 | 机场 | 最低月付 | 含流量 | 主打 | 官网（推广链接） |',
    '|:-:|---|---|---|---|---|',
    ...rows,
  ].join('\n');
}

/** README 里现有的那一段；没有标记时返回 null。 */
export function currentAirports(text = fs.readFileSync(README, 'utf8')) {
  const s = text.indexOf(START);
  const e = text.indexOf(END);
  if (s === -1 || e === -1 || e < s) return null;
  return text.slice(s + START.length, e).replace(/\r\n/g, '\n').trim();
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const text = fs.readFileSync(README, 'utf8').replace(/\r\n/g, '\n');
  const s = text.indexOf(START);
  const e = text.indexOf(END);
  if (s === -1 || e === -1 || e < s) {
    console.error(`README.md 里找不到标记：\n${START}\n${END}`);
    process.exit(1);
  }
  const db = loadDatabase();
  const next = `${text.slice(0, s)}${START}\n${renderAirports(db)}\n${text.slice(e)}`;
  if (next === text) {
    console.log('README.md 的机场表格已是最新。');
  } else {
    fs.writeFileSync(README, next);
    console.log(`README.md 已更新：${db.airports.length} 家，资料日期 ${db.updated}。`);
  }
}
