/**
 * 资料库解析器
 * ------------------------------------------------------------
 * 唯一数据源：src/data/airport-database.md（站长提供的 34 家资料库原文）。
 * 构建时把原文解析成结构化数据，所有工具页、对比表、优惠码表、实测汇总都由此生成。
 * 更新资料时只需替换该 MD 文件并重新构建，无需改动页面代码。
 *
 * 本文件只依赖 Node 内置模块，可被 `node scripts/check-data.mjs` 直接加载做数据自检。
 */
import fs from 'node:fs';
import path from 'node:path';

/* ---------- 类型 ---------- */

export interface ListItem {
  key?: string;
  value: string;
  children: ListItem[];
}

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h3'; label: string; text: string }
  | { type: 'h4'; text: string }
  | { type: 'list'; items: ListItem[] }
  | { type: 'ol'; items: string[] }
  | { type: 'titled'; items: { title: string; body: string }[] }
  | { type: 'table'; head: string[]; rows: string[][] };

export type SectionKey =
  | 'basic'
  | 'nodes'
  | 'plans'
  | 'traffic'
  | 'clients'
  | 'streaming'
  | 'coupon'
  | 'support'
  | 'buy'
  | 'speedtest';

export interface Section {
  key: SectionKey;
  no: string;
  title: string;
  blocks: Block[];
}

export const PERIODS = ['月付', '季付', '半年付', '年付', '两年付', '三年付'] as const;
export type Period = (typeof PERIODS)[number];

export interface Plan {
  name: string;
  traffic: string;
  trafficGB: number | null;
  prices: Partial<Record<Period, number>>;
  note: string;
  raw: string;
}

export interface PlanGroup {
  title: string;
  items: ListItem[];
}

export interface RegionLatency {
  region: string;
  nodes: number;
  responded: number;
  timeout: number;
  avg: number | null;
  avgText: string;
  min: number | null;
  max: number | null;
}

export interface LatencyTest {
  when: string;
  slot: string;
  /** 资料库里的「图片说明」原文，用作实测图的替代文字和图注 */
  caption: string;
  conclusion: string;
  nodes: number | null;
  responded: number | null;
  rate: string;
  avg: number | null;
  /** 平均延迟的原始写法（保留「74.0」这样的小数位） */
  avgText: string;
  min: number | null;
  max: number | null;
  regions: RegionLatency[];
  mainHours: string;
  audience: string;
  advice: string;
}

export interface TestRecord {
  label: string; // 宽带节点实测图 / 站长实测 / 品牌方提供测速 / 品牌方提供连通性检测
  when: string;
  blocks: Block[];
}

export interface Coupon {
  code: string;
  discount: string;
  applies: string;
  excludes: string;
  limit: string;
  stack: string;
}

export interface Airport {
  rank: number;
  slug: string;
  /** 资料库里的「中文名」原文，例如「U1S1（有一说一）」 */
  name: string;
  /** 去掉括号别名后的简称，用于句子和问答，例如「U1S1」 */
  shortName: string;
  listName: string;
  enName: string;
  alias: string;
  founded: string;
  affiliateUrl: string;
  title: string;
  lead: string[];
  description: string;
  verifyNote: string;
  updated: string;
  tagline: string;
  brandIntro: Block[];
  sections: Section[];

  position: string;
  advantage: string;
  audience: string;

  regionsText: string;
  regions: string[];
  nodeCount: string;
  lineType: string;
  lineTags: string[];
  protocols: string[];
  multiplier: string;

  plans: Plan[];
  planGroups: PlanGroup[];
  priceFrom: number | null;
  entryPlan: Plan | null;
  perGB: number | null;
  maxTrafficGB: number | null;
  annualSmall: { name: string; price: number; traffic: string } | null;
  hasTrafficPack: boolean;

  devices: string;
  os: string;
  clash: string;
  subscription: string;

  streaming: string;
  ai: string;

  coupon: Coupon;

  supportChannels: string;
  supportHours: string;
  refund: string;
  trial: string;
  payment: string;

  tests: TestRecord[];
  latency: LatencyTest[];
  hasOwnerTest: boolean;
  hasBrandTest: boolean;
  testPending: boolean;

  categories: string[];
}

export interface Database {
  updated: string;
  airports: Airport[];
}

/* ---------- 固定映射 ---------- */

const SECTION_KEYS: Record<string, SectionKey> = {
  一: 'basic',
  二: 'nodes',
  三: 'plans',
  四: 'traffic',
  五: 'clients',
  六: 'streaming',
  七: 'coupon',
  八: 'support',
  九: 'buy',
  十: 'speedtest',
};

/** URL 别名：中文品牌名 → 稳定的拼音 / 英文 slug（上线后不要随意改动，避免死链） */
const SLUGS: Record<string, string> = {
  灵动云: 'lingdongyun',
  暮光加速: 'muguang',
  微风网络: 'weifeng',
  飞猫云: 'feimaoyun',
  大佬云: 'dalaoyun',
  飞V: 'flyv',
  浪网: 'langwang',
  隐形人: 'yinxingren',
  梯子云: 'tiziyun',
  无忧连接: 'wuyou',
  Firefly: 'firefly',
  全球云: 'quanqiuyun',
  唯兔云: 'weituyun',
  灵猫网络: 'lingmao',
  跨界云: 'kuajieyun',
  闪跃: 'shanyue',
  Sogo云: 'sogoyun',
  星岛梦: 'xingdaomeng',
  光速云: 'guangsuyun',
  U1S1: 'u1s1',
  极连云: 'jilianyun',
  光年梯: 'guangnianti',
  宇宙云: 'yuzhouyun',
  二猫云: 'ermaoyun',
  一翻云: 'yifanyun',
  边缘节点: 'bianyuanjiedian',
  可信云: 'kexinyun',
  速界: 'sujie',
  快狸: 'kuaili',
  榴莲云: 'liulianyun',
  闪电云: 'shandianyun',
  环球云: 'huanqiuyun',
  神行云: 'shenxingyun',
  云界云: 'yunjieyun',
};

const KNOWN_REGIONS = [
  '香港', '台湾', '日本', '新加坡', '美国', '韩国', '马来西亚', '越南', '菲律宾', '泰国',
  '印度', '印尼', '英国', '法国', '德国', '荷兰', '俄罗斯', '土耳其', '澳大利亚', '加拿大',
  '阿根廷', '巴西', '东南亚', '欧美', '欧洲', '南美',
];

/* ---------- 基础解析 ---------- */

const isRule = (line: string | undefined, ch: '=' | '-') =>
  !!line && new RegExp(`^\\${ch}{10,}\\s*$`).test(line);

const stripBold = (s: string) => s.replace(/\*\*/g, '').trim();

function parseItem(text: string): ListItem {
  const t = text.trim();
  const ascii = t.match(/^([^：:]{1,12}): (.+)$/);
  const idx = t.indexOf('：');
  if (ascii && (idx === -1 || ascii[1].length < idx)) {
    return { key: stripBold(ascii[1]), value: ascii[2].trim(), children: [] };
  }
  if (idx > 0 && idx <= 40) {
    const key = t.slice(0, idx);
    if (!/[。；]/.test(key)) {
      return { key: stripBold(key), value: t.slice(idx + 1).trim(), children: [] };
    }
  }
  return { value: t, children: [] };
}

function isSpecial(line: string): boolean {
  const t = line.trim();
  return (
    !t ||
    t.startsWith('- ') ||
    t.startsWith('|') ||
    t.startsWith('【') ||
    /^\d+\. /.test(t) ||
    /^[①-⑩]/.test(t) ||
    /：$/.test(t)
  );
}

export function parseBlocks(lines: string[]): Block[] {
  const blocks: Block[] = [];
  const last = () => blocks[blocks.length - 1];
  const pushList = (item: ListItem) => {
    const l = last();
    if (l && l.type === 'list') l.items.push(item);
    else blocks.push({ type: 'list', items: [item] });
  };
  const pushOl = (text: string) => {
    const l = last();
    if (l && l.type === 'ol') l.items.push(text);
    else blocks.push({ type: 'ol', items: [text] });
  };
  const pushTitled = (item: { title: string; body: string }) => {
    const l = last();
    if (l && l.type === 'titled') l.items.push(item);
    else blocks.push({ type: 'titled', items: [item] });
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trimEnd();
    const t = line.trim();
    if (!t) {
      i++;
      continue;
    }

    if (t.startsWith('|')) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const cells = lines[i]
          .trim()
          .replace(/^\||\|$/g, '')
          .split('|')
          .map((c) => c.trim());
        if (!cells.every((c) => /^:?-{2,}:?$/.test(c))) rows.push(cells);
        i++;
      }
      blocks.push({ type: 'table', head: rows[0] ?? [], rows: rows.slice(1) });
      continue;
    }

    let m = t.match(/^【(.+?)】(.*)$/);
    if (m) {
      blocks.push({ type: 'h3', label: m[1].trim(), text: m[2].trim() });
      i++;
      continue;
    }

    if (/^- /.test(line)) {
      const item = parseItem(line.slice(2));
      i++;
      while (i < lines.length && /^\s{2,}(- |\d+\. )/.test(lines[i])) {
        item.children.push(parseItem(lines[i].trim().replace(/^(- |\d+\. )/, '')));
        i++;
      }
      pushList(item);
      continue;
    }

    m = t.match(/^(\d+)\. (.+)$/);
    if (m) {
      const next = lines[i + 1] ?? '';
      if (next.trim() && !isSpecial(next)) {
        pushTitled({ title: m[2].trim(), body: next.trim() });
        i += 2;
      } else {
        pushOl(m[2].trim());
        i++;
      }
      continue;
    }

    m = t.match(/^[①-⑩]\s*(.+)$/);
    if (m) {
      let j = i + 1;
      while (j < lines.length && !lines[j].trim()) j++;
      const body = j < lines.length && !isSpecial(lines[j]) ? lines[j].trim() : '';
      pushTitled({ title: m[1].trim(), body });
      i = body ? j + 1 : i + 1;
      continue;
    }

    if (/：$/.test(t) && t.length <= 30) {
      blocks.push({ type: 'h4', text: t.slice(0, -1) });
      i++;
      continue;
    }

    blocks.push({ type: 'p', text: t });
    i++;
  }
  return blocks;
}

/* ---------- 取值工具 ---------- */

function allItems(blocks: Block[]): ListItem[] {
  const out: ListItem[] = [];
  for (const b of blocks) if (b.type === 'list') out.push(...b.items);
  return out;
}

function findItem(sec: Section | undefined, ...keys: string[]): ListItem | undefined {
  if (!sec) return undefined;
  const items = allItems(sec.blocks);
  for (const k of keys) {
    const hit = items.find((it) => it.key === k);
    if (hit) return hit;
  }
  return undefined;
}

function val(sec: Section | undefined, ...keys: string[]): string {
  return findItem(sec, ...keys)?.value ?? '';
}

const num = (s: string | undefined | null): number | null => {
  if (!s) return null;
  const n = Number(String(s).replace(/,/g, ''));
  return Number.isFinite(n) ? n : null;
};

/* ---------- 套餐解析 ---------- */

function parsePlan(item: ListItem): Plan {
  const raw = item.value;
  const prices: Partial<Record<Period, number>> = {};

  const tm = raw.match(/^([\d.]+)\s*(GB|TB|G|T)\b/i);
  let traffic = '';
  let trafficGB: number | null = null;
  if (tm) {
    const n = Number(tm[1]);
    const unit = tm[2].toUpperCase();
    trafficGB = unit.startsWith('T') ? n * 1000 : n;
    traffic = `${tm[1]} ${unit.startsWith('T') ? 'TB' : 'GB'}/月`;
  }

  const re = /(月付|季付|半年付|年付|两年付|二年付|三年付)\s*¥\s*([\d.]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw))) {
    const period = (m[1] === '二年付' ? '两年付' : m[1]) as Period;
    prices[period] = Number(m[2]);
  }
  const perMonth = raw.match(/¥\s*([\d.]+)\s*\/\s*月/);
  if (perMonth && prices['月付'] === undefined) prices['月付'] = Number(perMonth[1]);
  const perYear = raw.match(/¥\s*([\d.]+)\s*\/\s*年/);
  if (perYear && prices['年付'] === undefined) prices['年付'] = Number(perYear[1]);

  const noteMatch = raw.match(/（([^（）]+)）\s*$/);
  return {
    name: item.key ?? '',
    traffic,
    trafficGB,
    prices,
    note: noteMatch ? noteMatch[1] : '',
    raw,
  };
}

/* ---------- 实测解析 ---------- */

function parseTests(sec: Section | undefined): { tests: TestRecord[]; latency: LatencyTest[] } {
  const tests: TestRecord[] = [];
  const latency: LatencyTest[] = [];
  if (!sec) return { tests, latency };

  let current: TestRecord | null = null;
  for (const b of sec.blocks) {
    if (b.type === 'h3') {
      current = { label: b.label, when: b.text, blocks: [] };
      tests.push(current);
    } else if (current) {
      current.blocks.push(b);
    }
  }

  for (const t of tests) {
    if (t.label !== '宽带节点实测图') continue;
    const items = allItems(t.blocks);
    const table = t.blocks.find((b) => b.type === 'table') as Extract<Block, { type: 'table' }> | undefined;
    const regions: RegionLatency[] = (table?.rows ?? []).map((r) => ({
      region: r[0],
      nodes: num(r[1]) ?? 0,
      responded: num(r[2]) ?? 0,
      timeout: num(r[3]) ?? 0,
      // 没有读数的地区（例如唯一的节点超时，表格里写作「—」）保持为 null，不能当成 0 ms
      avg: /\d/.test(r[4] ?? '') ? num(r[4].replace(/\s*ms/, '')) : null,
      avgText: r[4] ?? '',
      min: /\d/.test(r[5] ?? '') ? num(r[5].replace(/\s*ms/, '')) : null,
      max: /\d/.test(r[6] ?? '') ? num(r[6].replace(/\s*ms/, '')) : null,
    }));
    const core = items.map((it) => (it.key ? `${it.key}：${it.value}` : it.value));
    // 兼容「节点 60 个」与「可识别节点 49 个」两种写法
    const nodeLine = core.find((s) => /^(可识别)?节点 \d+/.test(s)) ?? '';
    const avgLine = core.find((s) => /^平均延迟/.test(s)) ?? '';
    const conclusion =
      (t.blocks.find((b) => b.type === 'p' && b.text.startsWith('结论：')) as { text: string } | undefined)?.text.replace(/^结论：/, '') ?? '';
    const slot = t.when.match(/北京时间\s*([\d:：]+\s*[–-]\s*[\d:：]+)/)?.[1] ?? '';
    const caption =
      (t.blocks.find((b) => b.type === 'p' && b.text.startsWith('图片说明：')) as { text: string } | undefined)?.text.replace(/^图片说明：/, '') ?? '';
    latency.push({
      when: t.when,
      slot,
      caption,
      conclusion,
      nodes: num(nodeLine.match(/节点 (\d+) 个/)?.[1]),
      responded: num(nodeLine.match(/响应 (\d+) 个/)?.[1]),
      rate: nodeLine.match(/响应率 ([\d.]+%)/)?.[1] ?? '',
      avg: num(avgLine.match(/平均延迟 ([\d.]+) ms/)?.[1]),
      avgText: avgLine.match(/平均延迟 ([\d.]+) ms/)?.[1] ?? '',
      min: num(avgLine.match(/最低 ([\d.]+) ms/)?.[1]),
      max: num(avgLine.match(/最高 ([\d.]+) ms/)?.[1]),
      regions,
      mainHours: items.find((it) => it.key === '推荐主力时段')?.value ?? '',
      audience: items.find((it) => it.key === '图中标注的适合人群')?.value ?? '',
      advice: items.find((it) => it.key === '使用建议')?.value ?? '',
    });
  }
  return { tests, latency };
}

/* ---------- 单个品牌 ---------- */

function buildDescription(lead: string[]): string {
  const text = lead.join('');
  if (text.length <= 150) return text;
  const sentences = text.split(/(?<=。)/);
  let out = '';
  for (const s of sentences) {
    if ((out + s).length > 150) break;
    out += s;
  }
  return out || text.slice(0, 148) + '…';
}

function parseBrand(title: string, body: string[], rank: number, listName: string, tableUrl: string): Airport {
  // 切分章节
  const secStarts: number[] = [];
  for (let i = 0; i < body.length - 1; i++) {
    if (isRule(body[i + 1], '-') && /^[一二三四五六七八九十]+、/.test(body[i])) secStarts.push(i);
  }
  const introLines = body.slice(0, secStarts[0] ?? body.length);
  const sections: Section[] = secStarts.map((start, k) => {
    const end = secStarts[k + 1] ?? body.length;
    const m = body[start].match(/^([一二三四五六七八九十]+)、(.+)$/)!;
    return {
      key: SECTION_KEYS[m[1]] ?? 'basic',
      no: m[1],
      title: m[2].trim(),
      blocks: parseBlocks(body.slice(start + 2, end)),
    };
  });
  const sec = (k: SectionKey) => sections.find((s) => s.key === k);

  // 导语
  const verifyIdx = introLines.findIndex((l) => l.startsWith('资料核实：'));
  const lead = introLines
    .slice(0, verifyIdx === -1 ? introLines.length : verifyIdx)
    .map((l) => l.trim())
    .filter(Boolean);
  const verifyLine = verifyIdx === -1 ? '' : introLines[verifyIdx].trim();
  const updated = verifyLine.match(/更新日期：(\d{4}-\d{2}-\d{2})/)?.[1] ?? '';
  const verifyNote = verifyLine.replace(/｜更新日期：.*$/, '').replace(/^资料核实：/, '');
  const brandIntro = verifyIdx === -1 ? [] : parseBlocks(introLines.slice(verifyIdx + 1));
  let tagline = '';
  if (brandIntro[0]?.type === 'p' && brandIntro[0].text.includes('｜') && brandIntro[0].text.length <= 40) {
    tagline = (brandIntro.shift() as { text: string }).text;
  }

  // 基本信息
  const basic = sec('basic');
  const name = val(basic, '中文名') || listName;
  const affiliateUrl = val(basic, '推广链接') || tableUrl;

  // 线路与节点
  const nodes = sec('nodes');
  const regionsText = val(nodes, '节点地区');
  const regions = KNOWN_REGIONS.filter((r) => regionsText.includes(r));
  const nodeCount = regionsText.match(/共\s*(\d+\+?)\s*个节点/)?.[1] ?? regionsText.match(/(\d+\+?)\s*个节点/)?.[1] ?? '';
  let lineType = val(nodes, '线路类型');
  if (!lineType) {
    const alt = findItem(nodes, '各地区线路类型', '线路类型（按套餐档位）');
    if (alt) lineType = alt.children.map((c) => (c.key ? `${c.key} ${c.value}` : c.value)).join('；');
  }
  const position = val(basic, '品牌定位');
  const lineSource = `${lineType} ${position} ${title}`;
  const lineTags = ['IEPL', 'IPLC', 'BGP'].filter((tag) => lineSource.includes(tag));
  const protocols = val(nodes, '协议')
    .split(/[、,，]/)
    .map((s) => s.trim())
    .filter(Boolean);

  // 套餐
  const planSec = sec('plans');
  const planItems = allItems(planSec?.blocks ?? []);
  const periodic = planItems.find((it) => it.key === '周期套餐');
  const plans = (periodic?.children ?? []).filter((c) => c.key).map(parsePlan);
  const longTerm = planItems.find((it) => it.key === '长周期');
  if (longTerm) {
    for (const c of longTerm.children) {
      const target = plans.find((p) => p.name === c.key);
      if (target) Object.assign(target.prices, { ...parsePlan(c).prices, ...target.prices });
    }
  }
  const planGroups: PlanGroup[] = planItems
    .filter((it) => it.key !== '周期套餐')
    .map((it) => ({
      title: it.key ?? '',
      items: it.children.length ? it.children : [{ value: it.value, children: [] }],
    }))
    .filter((g) => g.title);

  // 最低月付：取有月付价的周期套餐里最便宜的一档；
  // 「节假日限时」「限时体验」这类不一定长期在售的档位不计入（除非没有别的档位）
  const pricedAll = plans.filter((p) => p.prices['月付'] !== undefined);
  const regular = pricedAll.filter((p) => !/限时|节假日/.test(p.name + p.note));
  const priced = regular.length ? regular : pricedAll;
  const entryPlan = priced.length ? priced.reduce((a, b) => (b.prices['月付']! < a.prices['月付']! ? b : a)) : null;
  const priceFrom = entryPlan?.prices['月付'] ?? null;
  const perGB = entryPlan && entryPlan.trafficGB ? Math.round((priceFrom! / entryPlan.trafficGB) * 1000) / 1000 : null;
  const trafficValues = plans.map((p) => p.trafficGB).filter((n): n is number => n !== null);
  const maxTrafficGB = trafficValues.length ? Math.max(...trafficValues) : null;

  const annualItem = planItems.find((it) => it.key === '年付小包' || it.key === '年付轻量版');
  let annualSmall: Airport['annualSmall'] = null;
  if (annualItem?.children[0]) {
    const p = parsePlan(annualItem.children[0]);
    if (p.prices['年付'] !== undefined) annualSmall = { name: p.name, price: p.prices['年付']!, traffic: p.traffic };
  }
  const hasTrafficPack = planItems.some((it) => (it.key ?? '').startsWith('不限时流量包'));

  // 客户端
  const clients = sec('clients');
  const streamingSec = sec('streaming');
  const couponSec = sec('coupon');
  const support = sec('support');

  // 实测
  const speed = sec('speedtest');
  const { tests, latency } = parseTests(speed);
  const testPending = tests.length === 0;
  const hasOwnerTest = tests.some((t) => t.label === '站长实测' || t.label === '宽带节点实测图');
  const hasBrandTest = tests.some((t) => t.label.startsWith('品牌方'));

  // 分类
  const categories: string[] = [];
  if (lineTags.includes('IEPL')) categories.push('iepl');
  if (lineTags.includes('IPLC')) categories.push('iplc');
  if (priceFrom !== null && priceFrom <= 20) categories.push('budget');
  if (maxTrafficGB !== null && maxTrafficGB >= 1000) categories.push('big-traffic');
  if (hasTrafficPack) categories.push('traffic-pack');
  if (hasOwnerTest) categories.push('tested');

  const shortName = name.replace(/（.*?）/g, '').trim() || name;
  const slug = SLUGS[shortName] ?? SLUGS[name] ?? SLUGS[listName] ?? `tool-${String(rank).padStart(2, '0')}`;

  return {
    rank,
    slug,
    name,
    shortName,
    listName,
    enName: val(basic, '英文名', '英文品牌'),
    alias: val(basic, '别名'),
    founded: val(basic, '成立时间'),
    affiliateUrl,
    title,
    lead,
    description: buildDescription(lead),
    verifyNote,
    updated,
    tagline,
    brandIntro,
    sections,
    position,
    advantage: val(basic, '最大优势'),
    audience: val(basic, '适合人群'),
    regionsText,
    regions,
    nodeCount,
    lineType,
    lineTags,
    protocols,
    multiplier: val(nodes, '倍率'),
    plans,
    planGroups,
    priceFrom,
    entryPlan,
    perGB,
    maxTrafficGB,
    annualSmall,
    hasTrafficPack,
    devices: val(clients, '设备数'),
    os: val(clients, '支持系统'),
    clash: val(clients, '可导入 Clash'),
    subscription: val(clients, '订阅链接获取'),
    streaming: val(streamingSec, '流媒体'),
    ai: val(streamingSec, 'AI 工具'),
    coupon: {
      code: val(couponSec, '优惠码'),
      discount: val(couponSec, '折扣'),
      applies: val(couponSec, '适用套餐'),
      excludes: val(couponSec, '不适用'),
      limit: val(couponSec, '使用限制'),
      stack: val(couponSec, '叠加'),
    },
    supportChannels: val(support, '客服渠道'),
    supportHours: val(support, '客服时间'),
    refund: val(support, '退款'),
    trial: val(support, '试用'),
    payment: val(support, '付款方式'),
    tests,
    latency,
    hasOwnerTest,
    hasBrandTest,
    testPending,
    categories,
  };
}

/* ---------- 整库 ---------- */

let cache: Database | null = null;

export function loadDatabase(file = path.join(process.cwd(), 'src', 'data', 'airport-database.md')): Database {
  if (cache) return cache;
  const text = fs.readFileSync(file, 'utf8').replace(/^﻿/, '');
  let lines = text.split(/\r?\n/);

  // 文末的「# 宽带节点实测图 · 全时段整理」附录不属于任何品牌，截掉
  const appendix = lines.findIndex((l) => /^# /.test(l));
  if (appendix !== -1) lines = lines.slice(0, appendix);

  const updated = lines.slice(0, 10).join('\n').match(/更新日期：(\d{4}-\d{2}-\d{2})/)?.[1] ?? '';

  // 排名表
  const ranking: { rank: number; name: string; url: string }[] = [];
  for (const l of lines.slice(0, 80)) {
    const m = l.match(/^\|\s*(\d+)\s*\|\s*(.+?)\s*\|\s*(https?:\/\/\S+)\s*\|/);
    if (m) ranking.push({ rank: Number(m[1]), name: m[2], url: m[3] });
  }

  // 品牌块
  const starts: number[] = [];
  for (let i = 1; i < lines.length - 1; i++) {
    if (isRule(lines[i + 1], '=')) starts.push(i);
  }
  const airports: Airport[] = starts.map((start, k) => {
    const end = starts[k + 1] ?? lines.length;
    const body = lines.slice(start + 2, end);
    const linkLine = body.find((l) => /^- 推广链接[：:]/.test(l)) ?? '';
    const url = linkLine.match(/https?:\/\/\S+/)?.[0] ?? '';
    const row = ranking.find((r) => r.url === url) ?? ranking[k];
    return parseBrand(lines[start].trim(), body, row?.rank ?? k + 1, row?.name ?? '', row?.url ?? url);
  });
  airports.sort((a, b) => a.rank - b.rank);

  cache = { updated, airports };
  return cache;
}

export function getAirports(): Airport[] {
  return loadDatabase().airports;
}

export function getAirport(slug: string): Airport | undefined {
  return getAirports().find((a) => a.slug === slug);
}

export function getUpdated(): string {
  return loadDatabase().updated;
}
