#!/usr/bin/env node
/** 静态自检：legacy 真源 / CSS / 字体 / drop-in 母版 / 生成件闭环 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const R = process.cwd();
const fails = [];
const ck = (n, ok, d = '') => { console.log((ok ? '  ✅ ' : '  ❌ ') + n + (d ? '  ' + d : '')); if (!ok) fails.push(n); };
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');

// 1) legacy JS 与生成模块逐字对应
const order = fs.readFileSync(path.join(R, 'src/engine/modules/install-order.ts'), 'utf8');
const sources = [...order.matchAll(/^  "([^"]+)",?$/gm)].map(m => m[1]);
ck('安装顺序 18 项', sources.length === 18, String(sources.length));
let bodyOk = true;
for (const rel of sources) {
  const legacy = fs.readFileSync(path.join(R, 'legacy/js', rel), 'utf8');
  const mod = 'module-' + rel.replace(/[/.]/g, '-').replace(/-js$/, '') + '.ts';
  const gen = fs.readFileSync(path.join(R, 'src/engine/modules', mod), 'utf8');
  const hi = legacy.indexOf('(function (RF) {'), ti = legacy.lastIndexOf('})(window.RF = window.RF || {});');
  if (hi < 0 || ti < 0 || !gen.includes(legacy.slice(hi + 16, ti))) bodyOk = false;
}
ck('18 个模块函数体与 legacy 逐字一致', bodyOk);

// 2) 4 份蓝图 CSS：public → dist 逐字一致
for (const f of ['base', 'fonts', 'hud', 'type']) {
  const a = path.join(R, 'public/css', f + '.css'), b = path.join(R, 'dist/css', f + '.css');
  ck(`css/${f}.css 进入产物且逐字一致`, fs.existsSync(b) && sha(a) === sha(b));
}
const faces = (fs.readFileSync(path.join(R, 'public/css/fonts.css'), 'utf8').match(/@font-face/g) || []).length;
ck('59 个 @font-face', faces === 59, String(faces));
const fonts = fs.readdirSync(path.join(R, 'public/fonts'), { recursive: true }).filter(x => String(x).endsWith('.woff2'));
ck('61 个字体分片', fonts.length === 61, String(fonts.length));
ck('产物字体齐全', fs.readdirSync(path.join(R, 'dist/fonts'), { recursive: true }).filter(x => String(x).endsWith('.woff2')).length === 61);

// 3) 实验田 drop-in 44 文件逐位一致（与母版基线 sha256 清单比对）
const manifest = path.join(R, 'docs/BASELINE-SHA256.txt');
if (fs.existsSync(manifest)) {
  let bad = 0, n = 0;
  for (const line of fs.readFileSync(manifest, 'utf8').trim().split('\n')) {
    const [h, rel] = line.split('  ');
    n++;
    const f = path.join(R, 'src/drop-in', rel);
    if (!fs.existsSync(f) || sha(f) !== h) bad++;
  }
  ck('drop-in 与母版 44/44 逐位一致', n === 44 && bad === 0, `${n} 项 / ${bad} 漂移`);
}

// 4) 产物入口与 bundle
const html = fs.readFileSync(path.join(R, 'dist/index.html'), 'utf8');
ck('产物零 legacy <script src>', !/<script src="js\//.test(html));
ck('Vite 入口产物存在', /assets\/index-[\w-]+\.js/.test(html) && /assets\/index-[\w-]+\.css/.test(html));
ck('产物含 React 挂载点', html.includes('id="root"'));

if (fails.length) { console.error(`\n自检失败 ${fails.length} 项`); process.exit(1); }
console.log('\n资产自检全绿 ✅');
