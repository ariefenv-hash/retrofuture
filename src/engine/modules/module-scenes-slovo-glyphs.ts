/* GENERATED — 由 scripts/port-engine.mjs 从 legacy/js/scenes/slovo-glyphs.js 机械转换。
 * 函数体逐字保留（几何 / 时间轴 / 动画取值零改写）；仅 IIFE 包装换成 ESM install(RF)。
 * 不要手改本文件，改 legacy 后重跑生成器。 */
// @ts-nocheck
/* ============================================================
   slovo-glyphs.js — «В БУДУЩЕЕ» 艺术字体构件库
   每个西里尔字母不是字体轮廓，而是一组可独立施工的几何笔画。
   同一组笔画在二维是纯色块，在三维是混凝土体块；
   布局里对字符施加纵向 / 横向拉伸，是构成主义展示字的视觉增强。
   ============================================================ */
export function install(RF: any) {
  'use strict';
  var C = RF.C;
  var T = 0.19; // 标准笔厚

  // r = 矩形笔画 [x,y,w,h]；p = 斜切多边形
  function r(x, y, w, h, role) { return { r: [x, y, w, h], role: role || 'h' }; }
  function p(pts, role) { return { p: pts, role: role || 'x' }; }

  var G = {
    'В': [r(0, 0, T, 1, 'v'), r(0, 0, 1, T), r(0, .405, 1, T), r(0, .81, 1, T),
          r(.81, 0, T, .595, 'v'), r(.81, .405, T, .595, 'v')],
    'Б': [r(0, 0, T, 1, 'v'), r(0, 0, 1, T), r(0, .405, .86, T),
          r(.81, 0, T, .595, 'v'), r(0, .81, 1, T), r(.81, .595, T, .215, 'v')],
    'У': [p([[0, 0], [T, 0], [.47, 1], [.24, 1]], 'x'),
          p([[.81, 0], [1, 0], [.76, 1], [.53, 1]], 'x'),
          r(.24, .60, .52, T), r(.53, .81, .28, T)],
    'Д': [r(0, 0, 1, T), r(0, 0, T, .81, 'v'), r(.81, 0, T, .81, 'v'),
          r(0, .70, 1, T), r(0, .70, T, .30, 'v'), r(.81, .70, T, .30, 'v'),
          r(.19, .60, .62, .10)],
    'Щ': [r(0, 0, T, 1, 'v'), r(.405, 0, T, .81, 'v'), r(.81, 0, T, 1, 'v'),
          r(0, .81, 1, T), r(.81, .81, .22, T)],
    'Е': [r(0, 0, T, 1, 'v'), r(0, 0, 1, T), r(0, .405, .86, T), r(0, .81, 1, T)],
    'П': [r(0, 0, T, 1, 'v'), r(.81, 0, T, 1, 'v'), r(0, 0, 1, T)],
    'Р': [r(0, 0, T, 1, 'v'), r(0, 0, .86, T), r(0, .405, .86, T), r(.81, 0, T, .595, 'v')],
    'Ё': [r(0, 0, T, 1, 'v'), r(0, 0, 1, T), r(0, .405, .86, T), r(0, .81, 1, T),
          r(.28, -.14, .20, .10, 'dot'), r(.62, -.14, .20, .10, 'dot')],
    'К': [r(0, 0, T, 1, 'v'),
          p([[.81, 0], [1, 0], [.19, .50], [.19, .31]], 'x'),
          p([[.81, .50], [1, .50], [.19, 1], [.19, .81]], 'x')],
    'З': [r(0, 0, 1, T), r(.81, 0, T, .405, 'v'), r(0, .405, 1, T),
          r(.81, .595, T, .405, 'v'), r(0, .81, 1, T)],
    'О': [r(0, 0, T, 1, 'v'), r(.81, 0, T, 1, 'v'), r(0, 0, 1, T), r(0, .81, 1, T)],
    'И': [r(0, 0, T, 1, 'v'), r(.81, 0, T, 1, 'v'),
          p([[.19, .19], [.38, .19], [.81, .81], [.62, .81]], 'x')],
    'Т': [r(0, 0, 1, T), r(.405, 0, T, 1, 'v')],
    'А': [r(0, 0, T, 1, 'v'), r(.81, 0, T, 1, 'v'), r(0, 0, 1, T), r(0, .405, 1, T)],
    'М': [r(0, 0, T, 1, 'v'), r(.81, 0, T, 1, 'v'), r(0, 0, 1, T),
          p([[.19, .19], [.38, .19], [.5, .56], [.38, .19]], 'x'),
          p([[.62, .19], [.81, .19], [.5, .56], [.5, .38]], 'x')]
  };

  // —— 排版布局：主行纵向拉伸（窄高塔体）/ 次行横向拉伸（宽扁基座） ——
  function line(str, opts) {
    var out = [], x = opts.x0, i;
    for (i = 0; i < str.length; i++) {
      var ch = str[i];
      if (ch === ' ') { x += opts.space; continue; }
      var g = G[ch];
      if (!g) { x += opts.gw * .5; continue; }
      var strokes = g.map(function (s, si) {
        return {
          type: s.p ? 'p' : 'r',
          rect: s.r, pts: s.p,
          role: s.role || 'h',
          gi: out.length, si: si,
          gx: x, gz: opts.z0, gw: opts.gw, gh: opts.gh
        };
      });
      out.push({
        ch: ch, gx: x, gz: opts.z0, gw: opts.gw, gh: opts.gh,
        strokes: strokes, index: out.length,
        accent: (opts.accents || {})[out.length] || 'ink',
        band: opts.band || 'main'
      });
      x += opts.gw + opts.gap;
    }
    return { letters: out, endX: x };
  }

  function layout() {
    var main = line('В БУДУЩЕЕ', {
      x0: -96.6, z0: -23, gw: 20.5, gh: 46, gap: 2.6, space: 11,
      band: 'main', accents: { 0: 'crown', 3: 'red', 5: 'gold', 7: 'outline' }
    });
    var sub = line('ВПЕРЁД', {
      x0: -96, z0: -70, gw: 13, gh: 9.5, gap: 1.4, space: 6,
      band: 'sub', accents: { 4: 'red' }
    });
    var sub2 = line('К ЗВЁЗДАМ', {
      x0: 18, z0: -70, gw: 9, gh: 9.5, gap: 1.3, space: 4,
      band: 'sub', accents: { 1: 'red', 6: 'gold' }
    });
    return { main: main, sub: sub, sub2: sub2, G: G };
  }

  // 归一化笔画 → 世界平面点列（可施加拉伸/滑移的增强变换）
  function strokeWorld(st, opt) {
    opt = opt || {};
    var sx = opt.sx === undefined ? 1 : opt.sx;
    var sy = opt.sy === undefined ? 1 : opt.sy;
    var ox = opt.ox || 0, oz = opt.oz || 0;
    // 以字母中心为锚做拉伸，视觉上像"字被拉起"
    var ax = st.gx + st.gw / 2, az = st.gz + st.gh / 2;
    function M(u, v) {
      return [ax + (st.gx + u * st.gw - ax) * sx + ox,
              az + (st.gz + v * st.gh - az) * sy + oz];
    }
    if (st.type === 'r') {
      var q = st.rect;
      return [M(q[0], q[1]), M(q[0] + q[2], q[1]), M(q[0] + q[2], q[1] + q[3]), M(q[0], q[1] + q[3])];
    }
    return st.pts.map(function (q) { return M(q[0], q[1]); });
  }

  RF.SLOVO = { G: G, layout: layout, strokeWorld: strokeWorld, T: T };
}
