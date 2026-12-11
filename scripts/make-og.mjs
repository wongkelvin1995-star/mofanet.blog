// 生成站点图片素材：分享图 og-default.png（1200×630）、logo.png（512）、favicon.png（48）、apple-touch-icon.png（180）
// 用法：npm run og   （改了站名或口号后重新运行一次即可）
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const out = (name) => path.join(process.cwd(), 'public', name);
const FONT = "'Microsoft YaHei','PingFang SC','Noto Sans CJK SC','Source Han Sans SC',sans-serif";

const mark = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 40 40">
  <rect width="40" height="40" rx="6" fill="#12406f"/>
  <path d="M8 27V13h4l8 9 8-9h4v14h-4.4v-7.6L20 27l-7.6-7.6V27z" fill="#fff"/>
  <circle cx="31" cy="9" r="3" fill="#f2b34b"/>
</svg>`;

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#ffffff"/>
  <rect width="1200" height="14" fill="#12406f"/>
  <rect y="616" width="1200" height="14" fill="#12406f"/>
  <g transform="translate(90,150) scale(3.2)">
    <rect width="40" height="40" rx="6" fill="#12406f"/>
    <path d="M8 27V13h4l8 9 8-9h4v14h-4.4v-7.6L20 27l-7.6-7.6V27z" fill="#fff"/>
    <circle cx="31" cy="9" r="3" fill="#f2b34b"/>
  </g>
  <text x="250" y="245" font-family="${FONT}" font-size="104" font-weight="700" fill="#12406f">魔法上网</text>
  <text x="92" y="368" font-family="${FONT}" font-size="44" font-weight="700" fill="#1c2530">魔法上网工具知识百科与网络服务研究门户</text>
  <text x="92" y="438" font-family="${FONT}" font-size="32" fill="#5b6876">套餐价格对比 · 线路节点资料 · 优惠码 · 实测数据 · 基础知识</text>
  <rect x="92" y="490" width="150" height="4" fill="#f2b34b"/>
  <text x="92" y="548" font-family="${FONT}" font-size="30" fill="#5b6876">mofanet.blog · 第三方编辑视角 · 如实披露推广关系</text>
</svg>`;

await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile(out('og-default.png'));
await sharp(Buffer.from(mark(512))).png().toFile(out('logo.png'));
await sharp(Buffer.from(mark(180))).png().toFile(out('apple-touch-icon.png'));
await sharp(Buffer.from(mark(48))).png().toFile(out('favicon.png'));

for (const f of ['og-default.png', 'logo.png', 'apple-touch-icon.png', 'favicon.png']) {
  console.log(f, `${(fs.statSync(out(f)).size / 1024).toFixed(1)} KB`);
}
