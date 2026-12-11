// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import fs from 'node:fs';

// 正式域名。换域名时只改这里（以及 src/config.ts 里的 SITE.url）。
const SITE_URL = 'https://mofanet.blog';

// 资料库更新日期：工具类页面的 lastmod 用它，其余页面用构建日期
const dbText = fs.readFileSync(new URL('./src/data/airport-database.md', import.meta.url), 'utf8');
const dbUpdated = dbText.match(/更新日期：(\d{4}-\d{2}-\d{2})/)?.[1];
const buildDate = new Date().toISOString();
const dataDate = dbUpdated ? new Date(`${dbUpdated}T00:00:00+08:00`).toISOString() : buildDate;

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'always',
  compressHTML: true,
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
      serialize(item) {
        const dataDriven = /\/(tools|category|compare|coupons|speedtest)\//.test(item.url);
        item.lastmod = dataDriven ? dataDate : buildDate;
        return item;
      },
    }),
  ],
});
