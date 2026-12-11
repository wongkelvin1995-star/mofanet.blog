/**
 * 测评页常见问题：全部由资料库字段拼出，资料库没有的信息就不生成对应问题，
 * 不凭空补充。问答同时输出为 FAQPage 结构化数据。
 */
import type { Airport } from './airports.ts';
import type { Faq } from './seo.ts';
import { cnDate, yuan } from './format.ts';

/** 保证一句话以句号结尾，方便把资料库的字段拼成通顺的回答 */
function end(s: string): string {
  const t = s.trim();
  return /[。！？]$/.test(t) ? t : `${t}。`;
}

export function toolFaqs(a: Airport): Faq[] {
  const n = a.shortName;
  const faqs: Faq[] = [];

  if (a.entryPlan && a.priceFrom !== null) {
    const top = a.plans
      .filter((p) => p.prices['月付'] !== undefined && p.trafficGB !== null)
      .sort((x, y) => (y.trafficGB ?? 0) - (x.trafficGB ?? 0))[0];
    let ans = `按资料库 ${cnDate(a.updated)}核对的价格，${n}周期套餐的最低月付是 ${yuan(a.priceFrom)}（${a.entryPlan.name}${a.entryPlan.traffic ? `，${a.entryPlan.traffic}` : ''}）`;
    if (top && top !== a.entryPlan) ans += `，流量最高的一档是${top.name}（${top.traffic}，月付 ${yuan(top.prices['月付'])}）`;
    ans += '。';
    if (a.annualSmall) ans += `另有年付小包「${a.annualSmall.name}」${yuan(a.annualSmall.price)}/年${a.annualSmall.traffic ? `（${a.annualSmall.traffic}）` : ''}。`;
    ans += '以上为未使用优惠码的原价，实付金额以官网结算页为准。';
    faqs.push({ q: `${n}多少钱一个月？`, a: ans });
  }

  if (a.coupon.code) {
    let ans = `${n}的优惠码是 ${a.coupon.code}`;
    ans += a.coupon.discount ? `，折扣为 ${end(a.coupon.discount)}` : '。';
    if (a.coupon.applies) ans += `适用：${end(a.coupon.applies)}`;
    if (a.coupon.excludes) ans += `不适用：${end(a.coupon.excludes)}`;
    if (a.coupon.limit) ans += `使用限制：${end(a.coupon.limit)}`;
    ans += '在结算页的优惠码栏填写，折扣是否生效、实付多少都以结算页显示为准。';
    faqs.push({ q: `${n}优惠码是多少？怎么用？`, a: ans });
  }

  if (a.regionsText || a.lineType) {
    let ans = '';
    if (a.regionsText) ans += `节点地区：${end(a.regionsText)}`;
    if (a.lineType) ans += `线路类型：${end(a.lineType)}`;
    if (a.protocols.length) ans += `协议：${a.protocols.join('、')}。`;
    if (a.multiplier) ans += `倍率：${end(a.multiplier)}`;
    ans += '以上来自品牌公开资料与站长核实数据。';
    faqs.push({ q: `${n}有哪些节点？用的是什么线路？`, a: ans });
  }

  if (a.clash) {
    let ans = `可导入 Clash：${end(a.clash)}`;
    if (a.subscription) ans += `订阅链接获取方式：${end(a.subscription)}`;
    if (a.os) ans += `支持系统：${end(a.os)}`;
    faqs.push({ q: `${n}支持 Clash 等第三方客户端吗？`, a: ans });
  }

  if (a.trial || a.refund) {
    let ans = '';
    if (a.trial) ans += `试用：${end(a.trial)}`;
    if (a.refund) ans += `退款：${end(a.refund)}`;
    if (a.payment) ans += `付款方式：${end(a.payment)}`;
    faqs.push({ q: `${n}有免费试用吗？可以退款吗？`, a: ans });
  }

  if (a.latency.length) {
    const t = a.latency[0];
    faqs.push({
      q: `${n}的节点延迟实测结果如何？`,
      a: `${end(t.conclusion)}这是一次站长提供的延迟实测（${t.when}），读数为客户端显示的节点延迟，不等于下载速度，也不代表所有运营商和地区的长期表现。`,
    });
  } else if (a.hasOwnerTest) {
    faqs.push({
      q: `${n}有实测数据吗？`,
      a: `有。资料库收录了${n}的站长测速记录，具体数值与测试条件见本页「节点测速与实测」一节。单次测速只代表当时的网络和节点，不代表长期表现。`,
    });
  } else if (a.hasBrandTest) {
    faqs.push({
      q: `${n}有实测数据吗？`,
      a: `目前只有品牌方提供的测速数据，本站已在页面上标明来源，尚未取得站长实测。品牌方数据通常在高带宽测试线路上取得，反映的是节点带宽上限，不代表日常使用速度。`,
    });
  } else {
    faqs.push({
      q: `${n}有实测数据吗？`,
      a: `暂时没有。${n}在资料库中的状态是「待观察实测中」，本站目前不对它的速度和稳定性下结论，建议先买最短周期自己试用。`,
    });
  }

  return faqs;
}
