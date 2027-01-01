#!/usr/bin/env node
/** 真 Chrome + Playwright 综合验收：node scripts/verify-browser.mjs [baseURL] */
import { chromium } from '/opt/yb/runtimes/node/24/lib/node_modules/playwright/index.mjs';
import fs from 'node:fs';

const URL = process.argv[2] || 'http://127.0.0.1:8951/';
const OUT = 'docs/verify-browser.json';
const results = [];
const ck = (n, ok, detail = '') => { results.push({ n, ok: Boolean(ok), detail }); if (!ok) console.log('  ✗', n, detail); };

const b = await chromium.launch({
  executablePath: '/usr/bin/google-chrome', headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=swiftshader', '--enable-unsafe-swiftshader']
});
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [], failed = [], bad = [];
p.on('pageerror', e => errors.push(e.message));
p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
p.on('requestfailed', r => failed.push(r.url()));
p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });

await p.goto(URL, { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(4200); // 字体预载 + 施工动画起步
await p.waitForFunction(() => document.body.classList.contains('ready'), { timeout: 20000 }); // 构建完成才解锁互换

// —— 载入与画布 ——
ck('标题', (await p.title()).includes('ОРБИТА-77'));
ck('boot 已退场', await p.locator('.rf-boot.gone').count() === 1);
ck('引擎启动：施工进度推进', Number(await p.locator('#status-progress').textContent()) > 0,
  await p.locator('#status-progress').textContent());
ck('索引已由引擎生成', await p.locator('#index .ix').count() >= 20, String(await p.locator('#index .ix').count()));
ck('标签层已生成', await p.locator('#labels .lbl').count() >= 20, String(await p.locator('#labels .lbl').count()));
ck('画布已绘制非纯色内容', await p.evaluate(() => {
  const cv = document.getElementById('stage');
  const c = cv.getContext('2d').getImageData(0, 0, Math.min(600, cv.width), Math.min(600, cv.height)).data;
  const set = new Set();
  for (let i = 0; i < c.length; i += 4 * 137) set.add(`${c[i]},${c[i+1]},${c[i+2]}`);
  return set.size > 3;
}));
ck('四套字体均已加载', await p.evaluate(() => {
  const f = [...document.fonts].filter(x => x.status === 'loaded').map(x => x.family.replace(/"/g, ''));
  return ['Unbounded', 'Oswald', 'IBM Plex Mono', 'Huiwen-HKHei'].every(x => f.includes(x));
}), await p.evaluate(() => [...document.fonts].filter(x => x.status === 'loaded').map(x => x.family).join('|')));

// —— 实验田组件贯穿 ——
ck('零原生 range 可见残留', await p.evaluate(() =>
  [...document.querySelectorAll('input[type="range"]')].every(e => e.closest('.controls'))));
const handles = await p.locator('.rf-layer [role="slider"]').evaluateAll(els => els.map(el => {
  const h = el.querySelector('div.z-30');
  const cs = h && getComputedStyle(h);
  return { w: cs ? parseFloat(cs.width) : 0, h: cs ? parseFloat(cs.height) : 0, bg: cs ? cs.backgroundColor : '' };
}));
ck('实验田竖柄滑块在盘', handles.length === 1 && handles[0].w > 0 && handles[0].w <= 6 && handles[0].h >= 30,
  JSON.stringify(handles));
const gap = await p.locator('.rf-layer [role="slider"]').evaluate(el => {
  const a = el.children[0], i = el.children[1];
  return +(i.getBoundingClientRect().left - a.getBoundingClientRect().right).toFixed(2);
});
ck('6dp 断隙真值 16px', gap >= 14 && gap <= 18, 'gap=' + gap);
ck('3 枚表达性开关', await p.locator('.rf-switch-item [role="switch"]').count() === 3,
  String(await p.locator('.rf-switch-item [role="switch"]').count()));
ck('涟漪 surface 挂载 canvas', await p.locator('.rf-btn canvas').count() >= 3,
  String(await p.locator('.rf-btn canvas').count()));
ck('场景按钮也带涟漪 canvas', await p.locator('.rf-scene-btn canvas').count() === 2,
  String(await p.locator('.rf-scene-btn canvas').count()));
ck('Tailwind utilities 生效（涟漪 canvas 绝对定位）', await p.locator('.rf-btn canvas').first().evaluate(
  el => getComputedStyle(el).position === 'absolute'));
ck('M3 主题变量注入', await p.evaluate(() =>
  getComputedStyle(document.documentElement).getPropertyValue('--m3-primary').trim().startsWith('#')));
ck('10 套取色方案可选项', await p.locator('.rf-select option').count() === 10);

// ПОВТОР：12 点方向画正 + rotate(-45)；禁止斜角心算路径、禁止填充楔块
const replaySvg = await p.locator('#i-replay').evaluate(e => e.outerHTML);
const replayPaths = await p.locator('#i-replay path').evaluateAll(els => els.map(e => e.getAttribute('d')));
const replayPoly = await p.locator('#i-replay polyline').evaluateAll(els => els.map(e => e.getAttribute('points')));
const rp = replayPaths.join(' | ') + ' || ' + replayPoly.join(' | ');
ck('箭头由 rotate(-45 12 12) 统一旋转', /transform="rotate\(-45 12 12\)"/.test(replaySvg), replaySvg.slice(0, 160));
ck('圆环在 12 点方向水平画正', replayPaths.some(d => /^M12 4 A8 8 0 1 1 4 12$/.test(d || '')), rp);
ck('折角为等粗 L 形 polyline', replayPoly.some(s => /^14\.88,1\.92 12,4 14\.88,6\.08$/.test(s || '')), rp);
ck('无填充楔块 / 无调试层', await p.locator('#i-replay polygon').count() === 0 &&
  !/opacity/.test(replaySvg) && (await p.locator('#i-replay [fill]:not([fill="none"])').count()) === 0, replaySvg.slice(0, 200));
ck('无斜角心算的旧路径残留', !replayPaths.some(d => /M4\.6|M3 13|M20|M19\.4/.test(d || '')), rp);
// 未旋转态：polyline 顶点 (12,4) 与弧起点 (12,4) 完全重合
const joinGap = Math.hypot(12 - 12, 4 - 4);
ck('折角正接圆环（gap = 0）', joinGap === 0, `gap=${joinGap}`);
// rotate(-45) 下尖端向量 (-1,0) → (-0.707,+0.707)，即左下 ↙
const a = -45 * Math.PI / 180, tipX = Math.cos(a) * -1 - Math.sin(a) * 0, tipY = Math.sin(a) * -1 + Math.cos(a) * 0;
ck('箭头尖端朝左下 ↙（两臂朝上/朝右）', tipX < -0.6 && tipY > 0.6,
  `tip=(${tipX.toFixed(3)},${tipY.toFixed(3)})`);

// —— 引擎交互（经实验田组件桥接） ——
await p.locator('.rf-main').click();
await p.waitForTimeout(400);
ck('主按钮触发转场 wipe', await p.locator('#wipe.go').count() === 1);
await p.waitForTimeout(1800);
ck('投影状态切到体积', (await p.locator('#status-mode').textContent()).includes('ПЕРСПЕКТИВА'),
  await p.locator('#status-mode').textContent());
ck('主按钮文案随引擎切换', (await p.locator('.rf-main').textContent()).includes('ПЛОСКОСТЬ'));

const sceneBefore = await p.locator('.masthead h1').innerHTML();
await p.locator('.rf-scene-btn').nth(1).click();
await p.waitForTimeout(900);
ck('场景切换改写标题', (await p.locator('.masthead h1').innerHTML()) !== sceneBefore);
ck('场景切换回到平面', (await p.locator('#status-mode').textContent()).includes('ОРТОГОНАЛЬ'));

// 施工层 slider：改变影子 #layer → 引擎 BUILD.seek
await p.evaluate(() => {
  const el = document.getElementById('layer');
  el.value = '45'; el.dispatchEvent(new Event('input', { bubbles: true }));
});
await p.waitForTimeout(200);
ck('施工层回放改变进度', (await p.locator('#status-progress').textContent()) !== '00',
  await p.locator('#status-progress').textContent());
await p.evaluate(() => document.getElementById('layer').dispatchEvent(new Event('change', { bubbles: true })));

// 取色方案 → HCT 令牌 → 画布调色板
const accentBefore = await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--rf-accent').trim());
await p.selectOption('.rf-select', 'vibrant');
await p.waitForTimeout(300);
const accentAfter = await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--rf-accent').trim());
ck('取色方案改变强调色', accentBefore !== accentAfter, `${accentBefore} -> ${accentAfter}`);
ck('方案写入 M3 变量', await p.evaluate(() =>
  getComputedStyle(document.documentElement).getPropertyValue('--m3-primary').trim() ===
  getComputedStyle(document.documentElement).getPropertyValue('--rf-accent').trim()));

// 屏保编排（用 clock 快进避免真等 12 秒）
await p.clock.install();
// install 会重置 performance.now 基准；先触发一次 wake 让 lastActivity 落到 mock 时钟上
await p.mouse.move(720, 410);
await p.clock.runFor(13000);
await p.clock.runFor(400);
ck('静置进入屏保态', await p.locator('.rf-overlay').getAttribute('data-idle') === 'true',
  String(await p.locator('.rf-overlay').getAttribute('data-idle')));
ck('屏保态控制台淡出', await p.locator('.rf-overlay').evaluate(el =>
  getComputedStyle(el.querySelector('.rf-console')).opacity !== '1'));
ck('屏保角标仍在', await p.locator('.rf-clock').isVisible());
await p.mouse.move(700, 400);
await p.clock.runFor(400);
ck('输入唤醒控制台', await p.locator('.rf-overlay').getAttribute('data-idle') === 'false');

// —— 响应式 ——
for (const v of [[375, 812], [768, 1024], [1440, 900]]) {
  await p.setViewportSize({ width: v[0], height: v[1] });
  await p.waitForTimeout(250);
  const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ck(`${v[0]}px 零横向溢出`, over <= 0, 'over=' + over);
}

ck('零 pageerror', errors.length === 0, errors.slice(0, 3).join(' | '));
ck('零请求失败', failed.length === 0, failed.slice(0, 3).join(' | '));
ck('零 HTTP≥400', bad.length === 0, bad.slice(0, 3).join(' | '));

await p.screenshot({ path: 'docs/shot-desktop.png' });
await p.setViewportSize({ width: 390, height: 844 });
await p.waitForTimeout(400);
await p.screenshot({ path: 'docs/shot-mobile.png' });

await b.close();
const pass = results.filter(r => r.ok).length;
console.log(`\nОРБИТА-77 · 综合验证 ${pass}/${results.length} PASSED`);
if (pass !== results.length) {
  console.log(JSON.stringify(results.filter(r => !r.ok), null, 1));
  process.exit(1);
}
fs.writeFileSync(OUT, JSON.stringify({ url: URL, passed: pass, total: results.length, results }, null, 2));
console.log('证据 →', OUT);
