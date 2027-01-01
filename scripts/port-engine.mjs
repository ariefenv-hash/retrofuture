#!/usr/bin/env node
/**
 * port-engine.mjs — 把 legacy/js/ 下的 19 个 IIFE 全局模块机械转换为
 * src/engine/modules/ 下的 ESM install(RF) 模块，并生成 install-order.ts。
 *
 * 转换是纯文本的：只替换 IIFE 包装首尾，函数体逐字不动（含全部几何/动画取值）。
 * 这样 legacy/ 保持"真源"、generated 保持"可构建"，二者可用 `npm run verify:engine` 逐字复核。
 *
 * 用法：node scripts/port-engine.mjs [--check]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LEGACY = path.join(ROOT, 'legacy/js');
const OUT = path.join(ROOT, 'src/engine/modules');
const CHECK = process.argv.includes('--check');

// 与原始 index.html 里 <script> 的顺序逐字一致（顺序敏感：RF.C / RF.S 先定义）
const ORDER = [
  'data/blueprint.js',
  'data/items-monument.js',
  'data/items-architecture.js',
  'data/items-infra.js',
  'data/items-propaganda.js',
  'data/items-motion.js',
  'core/projection.js',
  'core/render2d.js',
  'core/render3d.js',
  'scenes/slovo-glyphs.js',
  'scenes/slovo-items.js',
  'scenes/slovo-motion.js',
  'scenes/slovo-2d.js',
  'scenes/slovo-3d.js',
  'core/build.js',
  'core/audio.js',
  'core/interaction.js',
  'core/scenes.js'
];

const HEAD = '(function (RF) {';
const TAIL = '})(window.RF = window.RF || {});';

function convert(rel) {
  const src = fs.readFileSync(path.join(LEGACY, rel), 'utf8');
  const hi = src.indexOf(HEAD);
  const ti = src.lastIndexOf(TAIL);
  if (hi < 0 || ti < 0 || ti < hi) throw new Error('IIFE 包装不匹配: ' + rel);

  const comment = src.slice(0, hi);
  const body = src.slice(hi + HEAD.length, ti);
  const name = rel.replace(/[/.]/g, '-').replace(/-js$/, '');
  const mod = 'module-' + name + '.ts';

  const out =
    `/* GENERATED — 由 scripts/port-engine.mjs 从 legacy/js/${rel} 机械转换。\n` +
    ` * 函数体逐字保留（几何 / 时间轴 / 动画取值零改写）；仅 IIFE 包装换成 ESM install(RF)。\n` +
    ` * 不要手改本文件，改 legacy 后重跑生成器。 */\n` +
    `// @ts-nocheck\n` +
    comment +
    `export function install(RF: any) {` +
    body +
    `}\n`;

  return { mod, out, body, rel };
}

const items = ORDER.map(convert);
const fileNames = items.map(i => i.mod);

if (CHECK) {
  let bad = 0;
  for (const it of items) {
    const p = path.join(OUT, it.mod);
    if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== it.out) {
      console.error('  ✗ 漂移: ' + it.mod); bad++;
    }
  }
  const orderPath = path.join(OUT, 'install-order.ts');
  const orderExpected = buildOrder(fileNames);
  if (!fs.existsSync(orderPath) || fs.readFileSync(orderPath, 'utf8') !== orderExpected) {
    console.error('  ✗ 漂移: install-order.ts'); bad++;
  }
  if (bad) { console.error(`port-engine --check: ${bad} 处漂移`); process.exit(1); }
  console.log(`port-engine --check: ${items.length} 模块 + install-order.ts 逐字一致 ✅`);
  process.exit(0);
}

fs.mkdirSync(OUT, { recursive: true });
for (const it of items) fs.writeFileSync(path.join(OUT, it.mod), it.out);
fs.writeFileSync(path.join(OUT, 'install-order.ts'), buildOrder(fileNames));
console.log(`生成 ${items.length} 个 ESM 模块 + install-order.ts`);

function buildOrder(names) {
  return (
    '/* GENERATED — 与原始 index.html <script> 顺序一致；不要手改。 */\n' +
    '// @ts-nocheck\n' +
    names.map((n, i) => `import { install as i${i} } from './${n.replace(/\.ts$/, '')}';\n`).join('') +
    '\nexport const INSTALLERS: Array<(RF: any) => void> = [\n' +
    names.map((_, i) => `  i${i},\n`).join('') +
    '];\n' +
    'export const INSTALL_SOURCES = ' + JSON.stringify(ORDER, null, 2) + ';\n'
  );
}
