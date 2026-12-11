# 魔法上网（mofanet.blog）

魔法上网工具知识百科与网络服务研究综合门户。Astro + TypeScript，纯静态输出（SSG）。

## 常用命令

| 命令 | 作用 |
|---|---|
| `npm run dev` | 本地开发预览 |
| `npm run build` | 构建到 `dist/` |
| `npm run preview` | 预览构建结果 |
| `npm run check:data` | 资料库解析自检（更新资料后先跑这个） |
| `npm run check:site` | 构建产物 SEO 自检（死链、H1、标题描述、结构化数据、推广链接标注、sitemap） |
| `npm run og` | 重新生成分享图、logo 和图标 |
| `npm run indexnow` | 上线后把全部网址推送给 Bing（IndexNow），加 `-- --dry` 只预览 |

## 更新资料库

全站的工具数据只有一个来源：`src/data/airport-database.md`。

1. 用新的资料库文件覆盖 `src/data/airport-database.md`（保持原有的排版格式）。
2. `npm run check:data`，确认每家的价格、优惠码、章节数都解析正常。
3. `npm run build`，再 `npm run check:site`。
4. 部署 `dist/`，然后 `npm run indexnow`。

新增品牌时，在 `src/lib/airports.ts` 的 `SLUGS` 里为它加一个网址别名；没加的话会使用 `tool-序号` 兜底，自检会提示。已上线的别名不要改，否则旧网址会失效。

## 添加测速图

图片放进 `src/assets/speedtest/`，构建时会自动压缩并生成多种尺寸。

- **延迟实测图**：命名为 `<品牌别名>-node-latency-test.webp`（例如 `lingdongyun-node-latency-test.webp`），不用改代码。它会显示在该品牌测评页「宽带节点实测图」的图片说明位置，以及实测汇总页；替代文字和图注取资料库里的「图片说明：……」原文。
- **其他测速图**（资料库里没有对应文字的）：在 `src/lib/testImages.ts` 的 `EXTRA_FIGURES` 里登记，并写上说明和转录的数据。

加完跑一次 `npm run check:data`，会提示哪些图没有匹配上。

## 目录

```
src/
  config.ts            站点名称、域名、导航、分类定义、Bing 验证码、IndexNow 密钥
  content.config.ts    知识百科内容集合定义
  content/guides/      知识百科文章（Markdown）
  data/                资料库原文
  lib/airports.ts      资料库解析器
  lib/seo.ts           结构化数据（JSON-LD）
  lib/faq.ts           测评页常见问题生成
  layouts/Base.astro   全站布局与 <head>
  components/          表格、卡片、内容块等组件
  pages/               页面与 robots.txt、rss.xml
public/                图标、分享图、IndexNow 密钥文件
scripts/               自检与工具脚本
```

## 上线前要填的三项

- **域名**：`astro.config.mjs` 的 `SITE_URL` 和 `src/config.ts` 的 `SITE.url`（默认 `https://mofanet.blog`）。
- **Bing 验证**：在 Bing 网站管理员工具添加站点后，把 `msvalidate.01` 的值填进 `src/config.ts` 的 `bingVerification`，然后提交 `https://域名/sitemap-index.xml`。
- **联系邮箱**（可选）：`src/config.ts` 的 `contactEmail`，留空则不显示。

## 写百科文章

在 `src/content/guides/` 新建 `.md` 文件，文件名就是网址（`/wiki/文件名/`）。开头的字段参照已有文章：`title`、`short`、`description`、`pubDate`、`order`、`topic`，可选 `updatedDate` 和 `faqs`。
