/**
 * 测速图
 * ------------------------------------------------------------
 * 图片放在 src/assets/speedtest/，构建时由 Astro 自动压缩并生成多种尺寸。
 *
 * 一、延迟实测图（按文件名自动匹配，不用改代码）
 *    文件名：<品牌 slug>-node-latency-test.webp
 *    它会出现在该品牌测评页「宽带节点实测图」的「图片说明」位置，以及实测汇总页。
 *    图片的替代文字和图注直接取资料库里的「图片说明：……」原文。
 *    同一品牌有第二张时命名为 <slug>-node-latency-test-2.webp，以此类推。
 *
 * 二、资料库里没有对应文字的补充测速图
 *    在下面的 EXTRA_FIGURES 里登记，文字说明写在这里。
 */
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/speedtest/*.{webp,png,jpg,jpeg,avif}', { eager: true });

const byName = new Map<string, ImageMetadata>();
for (const [path, mod] of Object.entries(files)) {
  byName.set(path.split('/').pop()!.replace(/\.[a-z0-9]+$/i, ''), mod.default);
}

/** 某品牌的延迟实测图，按「宽带节点实测图」出现的先后顺序排列 */
export function latencyFigures(slug: string): ImageMetadata[] {
  const out: ImageMetadata[] = [];
  const first = byName.get(`${slug}-node-latency-test`);
  if (first) out.push(first);
  for (let i = 2; byName.has(`${slug}-node-latency-test-${i}`); i++) out.push(byName.get(`${slug}-node-latency-test-${i}`)!);
  return out;
}

export interface ExtraFigure {
  image: ImageMetadata;
  /** 小标题里的类型，沿用资料库的叫法 */
  label: string;
  /** 小标题里的时间 / 条件说明 */
  when: string;
  source: string;
  alt: string;
  caption: string;
  /** 从图中转录的数据，方便读者和搜索引擎直接读取 */
  table?: { head: string[]; rows: string[][] };
  notes: string[];
}

interface ExtraDef extends Omit<ExtraFigure, 'image'> {
  file: string;
}

const EXTRA_FIGURES: Record<string, ExtraDef[]> = {
  lingdongyun: [
    {
      file: 'lingdongyun-cloudflare-speed-test',
      label: '站长实测',
      when: 'Cloudflare Speed Test，01:08–01:15（图中未注明测试日期）',
      source: '来源：站长提供的测速汇总图',
      alt: '灵动云新加坡、日本、美国、香港四个节点的 Cloudflare Speed Test 测速汇总图：下载 57.5–104 Mbps，上传 43.4–50.9 Mbps，延迟 23.2–203 ms',
      caption: '灵动云四个节点的 Cloudflare Speed Test 测速汇总图，测试时段 01:08–01:15（凌晨），IPv4。',
      table: {
        head: ['节点', '测速服务器', '下载', '上传', '延迟', '抖动', '丢包率'],
        rows: [
          ['新加坡', 'Singapore', '104 Mbps', '50.9 Mbps', '23.2 ms', '3.84 ms', '0%'],
          ['香港', 'Hong Kong', '94.7 Mbps', '50.4 Mbps', '54.8 ms', '6.58 ms', '未测出'],
          ['日本', 'Tokyo', '81.4 Mbps', '43.4 Mbps', '96 ms', '11.8 ms', '0%'],
          ['美国', 'Salt Lake City', '57.5 Mbps', '47.5 Mbps', '203 ms', '8.94 ms', '0%'],
        ],
      },
      notes: [
        '下载与上传为 Cloudflare Speed Test 给出的第 90 百分位读数，表中数值转录自上图。',
        '这是一次凌晨时段的测速，图中没有注明测试日期、所在省市与运营商，不代表晚高峰表现，也不代表所有地区的长期结果。',
        '图中的流媒体、游戏、视频通话星级来自测速图本身，不是本站给出的评分。',
      ],
    },
  ],
};

/** 某品牌的补充测速图（资料库正文之外的图片） */
export function extraFigures(slug: string): ExtraFigure[] {
  return (EXTRA_FIGURES[slug] ?? [])
    .map((d) => {
      const image = byName.get(d.file);
      return image ? { ...d, image } : null;
    })
    .filter((f): f is ExtraFigure => f !== null);
}

/** 已登记但找不到图片文件的条目，供自检使用 */
export function missingExtraFiles(): string[] {
  return Object.values(EXTRA_FIGURES)
    .flat()
    .filter((d) => !byName.has(d.file))
    .map((d) => d.file);
}
