// IndexNow 主动推送：把站点地图里的全部网址提交给 Bing（以及其他支持 IndexNow 的搜索引擎）。
// 用法：网站部署上线之后执行  npm run indexnow
//   - 先构建：npm run build（脚本读取 dist/ 里的 sitemap）
//   - 密钥文件 public/<key>.txt 必须已经随网站一起部署，Bing 会回访它来验证域名归属
//   - 加 --dry 只打印将要提交的网址，不真正发送
import fs from 'node:fs';
import path from 'node:path';

const dist = path.join(process.cwd(), 'dist');
const config = fs.readFileSync(path.join(process.cwd(), 'src', 'config.ts'), 'utf8');
const site = config.match(/url:\s*'([^']+)'/)?.[1];
const key = config.match(/indexNowKey:\s*'([^']+)'/)?.[1];
if (!site || !key) {
  console.error('未能从 src/config.ts 读取 url 或 indexNowKey');
  process.exit(1);
}
if (!fs.existsSync(dist)) {
  console.error('没有找到 dist/，请先运行 npm run build');
  process.exit(1);
}

const urls = fs
  .readdirSync(dist)
  .filter((f) => /^sitemap-\d+\.xml$/.test(f))
  .flatMap((f) => [...fs.readFileSync(path.join(dist, f), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));

console.log(`站点：${site}｜共 ${urls.length} 个网址`);
if (process.argv.includes('--dry')) {
  console.log(urls.join('\n'));
  process.exit(0);
}

const host = new URL(site).host;
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation: `${site}/${key}.txt`, urlList: urls }),
});
console.log(`IndexNow 响应：${res.status} ${res.statusText}`);
console.log(res.status === 200 || res.status === 202 ? '提交成功。' : '提交未成功：请确认网站已上线，且密钥文件可以通过浏览器访问。');
