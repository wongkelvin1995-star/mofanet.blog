/**
 * 站点级配置：名称、域名、导航、分类定义都集中在这里。
 */
export const SITE = {
  name: '魔法上网',
  /** 首页 <title> */
  title: '魔法上网 - 魔法上网工具知识百科与上网工具研究门户',
  tagline: '魔法上网工具知识百科与网络服务研究综合门户',
  description:
    '魔法上网是一个第三方编辑视角的魔法上网工具知识百科：收录并核对 34 家上网工具的套餐价格、线路节点、优惠码与实测数据，提供线路、协议、客户端等基础知识，并如实披露推广关系。',
  url: 'https://mofanet.blog',
  lang: 'zh-CN',
  locale: 'zh_CN',
  author: '魔法上网编辑部',
  ogImage: '/og-default.png',
  /** Bing 网站管理员工具的验证码（msvalidate.01），拿到后填在这里 */
  bingVerification: '',
  /** IndexNow 密钥：public/ 下必须有同名 .txt 文件（内容就是密钥本身） */
  indexNowKey: 'f638883df29290e9dc45200555726d1e',
  /** 对外联系邮箱；留空则页面上不显示 */
  contactEmail: '',
} as const;

export const NAV = [
  { href: '/', label: '首页' },
  { href: '/tools/', label: '上网工具目录' },
  { href: '/compare/', label: '价格对比' },
  { href: '/coupons/', label: '优惠码' },
  { href: '/speedtest/', label: '实测数据' },
  { href: '/wiki/', label: '知识百科' },
  { href: '/about/', label: '关于本站' },
] as const;

export interface CategoryDef {
  slug: string;
  key: string;
  name: string;
  /** 页面 H1 */
  heading: string;
  /** <title> 与卡片用的短标题 */
  short: string;
  description: string;
  /** 分类页正文导语（可含多段） */
  intro: string[];
  /** 相关百科文章 slug */
  guides: string[];
}

export const CATEGORIES: CategoryDef[] = [
  {
    slug: 'iepl',
    key: 'iepl',
    name: 'IEPL 专线',
    short: 'IEPL 专线上网工具',
    heading: 'IEPL 专线魔法上网工具一览',
    description: '汇总资料库中标注使用 IEPL 专线的魔法上网工具，对比最低月付、入门流量、节点数量与优惠码，并说明 IEPL 专线的含义与局限。',
    intro: [
      'IEPL（International Ethernet Private Line，国际以太网专线）是运营商提供的点对点跨境专线。跨境这一段不走公共互联网出口，因此晚高峰时延迟和丢包受拥堵的影响相对小，这也是很多上网工具把「IEPL 专线」写进卖点的原因。',
      '下表列出资料库里线路说明或品牌定位中出现 IEPL 的工具。需要注意：线路类型来自品牌方公开资料与站长核实数据，本站没有条件逐条线路做独立验证；同一品牌的不同套餐档位也可能使用不同线路，购买前请以对应测评页里的「线路与节点」一节为准。',
    ],
    guides: ['iepl-iplc-bgp', 'read-speed-test', 'how-to-choose'],
  },
  {
    slug: 'iplc',
    key: 'iplc',
    name: 'IPLC 专线',
    short: 'IPLC 专线上网工具',
    heading: 'IPLC 专线魔法上网工具一览',
    description: '汇总资料库中标注使用 IPLC 专线的魔法上网工具，对比最低月付、入门流量、节点数量与优惠码，并解释 IPLC 与 IEPL 的差别。',
    intro: [
      'IPLC（International Private Leased Circuit，国际专用租赁线路）与 IEPL 同属跨境专线，区别主要在承载方式：IPLC 基于传统的 SDH/TDM 电路，IEPL 基于以太网接口。对普通用户来说，两者的使用感受接近，都比走公网出口的直连线路更不容易受晚高峰影响。',
      '下表列出资料库里线路说明或品牌定位中出现 IPLC 的工具，其中一部分只在年付小包等特定套餐上使用 IPLC。线路类型来自品牌方公开资料与站长核实数据，未经本站逐条独立验证。',
    ],
    guides: ['iepl-iplc-bgp', 'traffic-multiplier-devices', 'how-to-choose'],
  },
  {
    slug: 'budget',
    key: 'budget',
    name: '月付 ¥20 以内',
    short: '月付 ¥20 以内的上网工具',
    heading: '月付 ¥20 以内的魔法上网工具',
    description: '筛选资料库中最低月付不超过 ¥20 的魔法上网工具，列出对应档位的流量、每 GB 单价与优惠码，适合预算有限或想先小额试用的用户。',
    intro: [
      '预算有限，或者只是想先花一点钱试试效果，可以从这一页看起。这里筛出的是资料库中「最低月付 ≤ ¥20」的工具，价格按不使用优惠码的原价统计。',
      '低价档位通常意味着更少的月流量，个别品牌的最低价是单月试用包或小流量包，续费和优惠规则与常规套餐不同。表里同时给出了该档位的流量和按原价折算的每 GB 单价，方便把「便宜」和「划算」分开看。',
    ],
    guides: ['payment-cycle', 'traffic-multiplier-devices', 'anti-fraud'],
  },
  {
    slug: 'big-traffic',
    key: 'big-traffic',
    name: '大流量套餐',
    short: '大流量上网工具',
    heading: '每月 1000 GB 以上的大流量魔法上网工具',
    description: '筛选资料库中周期套餐最高档达到每月 1000 GB 及以上的魔法上网工具，适合多设备家庭、4K 视频和下载需求较大的用户参考。',
    intro: [
      '经常看 4K 视频、多人多设备共用，或者有大文件下载需求时，月流量比单价更值得先看。这一页筛出的是周期套餐最高档达到每月 1000 GB（约 1 TB）及以上的工具。',
      '大流量不等于高带宽：流量是每月能用多少，带宽决定某一刻能跑多快。带宽情况请结合各测评页的实测一节判断；没有实测数据的品牌，本站标注为「待观察实测中」。',
    ],
    guides: ['traffic-multiplier-devices', 'read-speed-test', 'payment-cycle'],
  },
  {
    slug: 'traffic-pack',
    key: 'traffic-pack',
    name: '不限时流量包',
    short: '不限时流量包',
    heading: '提供不限时流量包的魔法上网工具',
    description: '汇总资料库中提供「不限时流量包」（流量不过期、用完为止）的魔法上网工具，适合使用频率低、不想按月续费的用户。',
    intro: [
      '不限时流量包是一次性购买一份流量，没有到期时间，用完为止。它适合出差时偶尔用、或者把它当作主力工具之外的备用线路的人：不用担心这个月没怎么用就白白过期。',
      '相应的代价是单价通常高于同品牌的周期套餐，而且多数优惠码不适用于流量包。下表列出提供这类流量包的工具，具体容量与价格见各自测评页的「套餐与价格」一节。',
    ],
    guides: ['payment-cycle', 'traffic-multiplier-devices', 'how-to-choose'],
  },
  {
    slug: 'tested',
    key: 'tested',
    name: '有站长实测',
    short: '有站长实测数据的上网工具',
    heading: '有站长实测数据的魔法上网工具',
    description: '汇总资料库中附有站长实测数据（节点延迟实测图或带宽测速记录）的魔法上网工具，并说明每类实测数据的来源与适用范围。',
    intro: [
      '资料库里的实测数据分两种来源：一种是站长自己测的（节点延迟实测图、IPCheck 带宽测速），另一种是品牌方提供的测速结果。这一页只收录前一种，也就是至少有一组站长实测数据的工具。',
      '每一组数据都只代表当次测试的时间、网络和节点，不能当作长期表现的保证；不同品牌的测试时段也不同，不宜直接横向比较。完整的数据与说明见「实测数据」汇总页以及各测评页的实测一节。',
    ],
    guides: ['read-speed-test', 'iepl-iplc-bgp', 'troubleshooting'],
  },
];

export const getCategory = (key: string) => CATEGORIES.find((c) => c.key === key);
