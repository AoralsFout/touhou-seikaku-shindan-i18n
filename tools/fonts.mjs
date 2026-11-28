// Google Fonts の書体をサイトから配信できるように取り込む(文字範囲ごとの分割 woff2 と、ローカルパスに書き換えた CSS)
// 使い方: node tools/fonts.mjs            … 下の FAMILIES を全部
//        node tools/fonts.mjs noto-sans-kr … 1 つだけ
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'docs/fonts');
// id: CSS ファイル名とファイル名の接頭辞、family: Google Fonts の名前、weights
const FAMILIES = {
  'noto-sans-kr': { family: 'Noto Sans KR', prefix: 'nskr', weights: '400;700' },
  'noto-sans-sc': { family: 'Noto Sans SC', prefix: 'nssc', weights: '400;700' },
  'noto-sans-tc': { family: 'Noto Sans TC', prefix: 'nstc', weights: '400;700' },
};
// woff2 と unicode-range を返してもらうための UA(新しい Chrome)
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

async function take(id) {
  const f = FAMILIES[id];
  if (!f) throw new Error('unknown family ' + id);
  const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(f.family).replace(/%20/g, '+')}:wght@${f.weights}&display=swap`;
  const css = await (await fetch(url, { headers: { 'User-Agent': UA } })).text();
  const blocks = css.match(/@font-face\s*\{[^}]*\}/g) || [];
  if (!blocks.length) throw new Error(id + ': @font-face が取れない');
  fs.mkdirSync(outDir, { recursive: true });
  let n = 0, bytes = 0;
  const jobs = [];
  const out = [];
  for (const b of blocks) {
    const src = b.match(/url\((https:[^)]+\.woff2)\)/);
    const weight = (b.match(/font-weight:\s*(\d+)/) || [])[1] || '400';
    if (!src) continue;
    const name = `${f.prefix}-${weight}-${String(n).padStart(3, '0')}.woff2`;
    n++;
    jobs.push((async () => {
      const dst = path.join(outDir, name);
      if (!fs.existsSync(dst)) {
        const r = await fetch(src[1]);
        if (!r.ok) throw new Error(`${name}: HTTP ${r.status}`);
        fs.writeFileSync(dst, Buffer.from(await r.arrayBuffer()));
      }
      bytes += fs.statSync(dst).size;
    })());
    out.push(b.replace(src[1], name));
    if (jobs.length % 8 === 0) await Promise.all(jobs.splice(0));
  }
  await Promise.all(jobs);
  const header = `/* ${f.family}(SIL Open Font License 1.1)。Google Fonts の分割 woff2 をこのサイトから配信。tools/fonts.mjs が生成 */\n`;
  fs.writeFileSync(path.join(outDir, `${id}.css`), header + out.join('\n') + '\n');
  console.log(`${id}: ${n} files, ${(bytes / 1048576).toFixed(1)} MB → docs/fonts/${id}.css`);
}

const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(FAMILIES);
for (const id of ids) await take(id);
