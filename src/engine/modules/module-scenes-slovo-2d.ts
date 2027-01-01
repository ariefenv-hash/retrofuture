/* GENERATED — 由 scripts/port-engine.mjs 从 legacy/js/scenes/slovo-2d.js 机械转换。
 * 函数体逐字保留（几何 / 时间轴 / 动画取值零改写）；仅 IIFE 包装换成 ESM install(RF)。
 * 不要手改本文件，改 legacy 后重跑生成器。 */
// @ts-nocheck
/* ============================================================
   slovo-2d.js — 场景 02 的完整二维平面构造
   «В БУДУЩЕЕ»：艺术字不是 fillText，而是一组组可独立施工的笔画构件。
   施工时对字符施加纵向拉伸 / 横向压缩 / 滑入错位，并层层叠印装饰。
   ============================================================ */
export function install(RF: any) {
  'use strict';
  var C = RF.C, P = RF.project, fillPoly = RF.fillPoly, SW = null;
  var FONT = '900 {S}px "Unbounded","Huiwen-HKHei",sans-serif';
  var COND = '700 {S}px "Oswald","Huiwen-HKHei",sans-serif';
  var MONO = '700 {S}px "IBM Plex Mono","Huiwen-HKHei",monospace';
  var B = { extent: 116, gridStep: 14.5, orbit: 104, mainZ: -23, mainH: 46 };

  function ease(x) { return x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x); }
  function fade(t, a, b) { return 1 - ease((t - a) / (b - a)); }
  function pad(n) { return String(n).padStart(2, '0'); }

  function wp(ctx, pts, fill, stroke, lw, y) {
    var p = RF.poly(pts.map(function (q) { return [q[0], y || 0, q[1]]; }));
    fillPoly(ctx, p, fill, stroke, lw);
    return p;
  }
  function wline(ctx, a, b, color, lw, dash) {
    RF.pline(ctx, P(a[0], 0, a[1]), P(b[0], 0, b[1]), color, lw, dash);
  }
  function circle(cx, cz, r, n) {
    n = n || 48; var a = [];
    for (var i = 0; i < n; i++) { var t = i / n * Math.PI * 2; a.push([cx + Math.cos(t) * r, cz + Math.sin(t) * r]); }
    return a;
  }
  function ringPts(cx, cz, r1, r2, n, from, to) {
    n = n || 64; from = from || 0; to = to === undefined ? Math.PI * 2 : to;
    var o = [], i, t;
    for (i = 0; i <= n; i++) { t = from + (to - from) * i / n; o.push([cx + Math.cos(t) * r1, cz + Math.sin(t) * r1]); }
    for (i = n; i >= 0; i--) { t = from + (to - from) * i / n; o.push([cx + Math.cos(t) * r2, cz + Math.sin(t) * r2]); }
    return o;
  }
  function star(cx, cz, r, n) {
    n = n || 5; var a = [];
    for (var i = 0; i < n * 2; i++) {
      var t = -Math.PI / 2 + i * Math.PI / n;
      var rr = i % 2 ? r * .44 : r;
      a.push([cx + Math.cos(t) * rr, cz + Math.sin(t) * rr]);
    }
    return a;
  }
  function screenText(ctx, txt, x, y, size, color, font, align, spacing) {
    ctx.save();
    ctx.font = (font || FONT).replace('{S}', String(size));
    ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
    if (spacing) {
      var ch = txt.split(''), total = 0, i;
      for (i = 0; i < ch.length; i++) total += ctx.measureText(ch[i]).width + spacing;
      var sx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
      ctx.textAlign = 'left';
      for (i = 0; i < ch.length; i++) { ctx.fillText(ch[i], sx, y); sx += ctx.measureText(ch[i]).width + spacing; }
    } else ctx.fillText(txt, x, y);
    ctx.restore();
  }

  var noise = null;
  function getNoise() {
    if (noise) return noise;
    var c = document.createElement('canvas'); c.width = c.height = 140;
    var g = c.getContext('2d');
    for (var i = 0; i < 2600; i++) {
      g.fillStyle = 'rgba(20,19,16,' + (Math.random() * .16) + ')';
      g.fillRect(Math.random() * 140, Math.random() * 140, 1, 1);
    }
    noise = c; return noise;
  }

  // —— 基底：网格 / 放射线 / 瞄准环 ——
  function drawGrid(ctx, rev, alpha) {
    if (rev <= 0) return;
    var S = RF.S, e = B.extent, step = B.gridStep;
    ctx.save(); ctx.globalAlpha = alpha;
    var r = ease(rev) * e * 1.55;
    ctx.beginPath(); ctx.rect(S.cx - r * S.unit, S.cy - r * S.unit, r * 2 * S.unit, r * 2 * S.unit); ctx.clip();
    for (var g = -e; g <= e; g += step) {
      var major = Math.round((g + e) / step) % 4 === 0;
      wline(ctx, [g, -e], [g, e], major ? RF.rgba(C.ink, .18) : RF.rgba(C.line, .55), major ? 1.4 : .8);
      wline(ctx, [-e, g], [e, g], major ? RF.rgba(C.ink, .18) : RF.rgba(C.line, .55), major ? 1.4 : .8);
    }
    ctx.globalAlpha = alpha * .7;
    for (var k = -e + step; k < e; k += step * 4) {
      var a = P(k, 0, -e + 4), b = P(-e + 4, 0, k);
      screenText(ctx, pad(Math.abs(k)), a.x + 3, a.y + 9, 8, C.ink, MONO);
      screenText(ctx, pad(Math.abs(k)), b.x + 3, b.y - 6, 8, C.ink, MONO);
    }
    ctx.restore();
  }

  function drawRays(ctx, rev, alpha) {
    if (rev <= 0) return;
    var e = ease(rev);
    ctx.save(); ctx.globalAlpha = alpha;
    for (var i = 0; i < 36; i++) {
      if (i / 36 > e) break;
      var a = i / 36 * Math.PI * 2;
      var r1 = 30, r2 = i % 3 === 0 ? 112 : (i % 2 ? 72 : 90);
      wline(ctx, [Math.cos(a) * r1, Math.sin(a) * r1], [Math.cos(a) * r2, Math.sin(a) * r2],
            i % 6 === 0 ? RF.rgba(C.red, .32) : (i % 2 ? RF.rgba(C.ink, .10) : RF.rgba(C.gold, .28)),
            i % 6 === 0 ? 1.5 : .8);
    }
    [52, 62, 72].forEach(function (rr, k) {
      var seg = Math.PI * 2 * ease(Math.max(0, Math.min(1, rev * 1.7 - k * .2)));
      if (seg < .05) return;
      wp(ctx, ringPts(0, 0, rr, rr + (k === 2 ? 1.8 : .8), 72, -Math.PI / 2, -Math.PI / 2 + seg),
         k === 2 ? RF.rgba(C.red, .30) : (k === 1 ? RF.rgba(C.ink, .20) : RF.rgba(C.gold, .26)));
    });
    wline(ctx, [-116, 0], [116, 0], RF.rgba(C.ink, .35), 1, [7, 5]);
    wline(ctx, [0, -116], [0, 116], RF.rgba(C.ink, .35), 1, [7, 5]);
    ctx.restore();
  }

  function drawOrbit(ctx, rev, alpha) {
    if (rev <= 0) return;
    var R = B.orbit, e = ease(rev), n = 96;
    ctx.save(); ctx.globalAlpha = alpha;
    for (var i = 0; i < n; i++) {
      if (i / n > e) break;
      var a0 = i / n * Math.PI * 2, a1 = (i + .55) / n * Math.PI * 2;
      wline(ctx, [Math.cos(a0) * R, Math.sin(a0) * R], [Math.cos(a1) * R, Math.sin(a1) * R], C.ink, 2.2);
      wline(ctx, [Math.cos(a0) * (R + 3.2), Math.sin(a0) * (R + 3.2)],
                 [Math.cos(a1) * (R + 3.2), Math.sin(a1) * (R + 3.2)], C.grey, .9);
    }
    for (var j = 0; j < 24; j++) {
      if (j / 24 > e) break;
      var a = j / 24 * Math.PI * 2;
      wp(ctx, ringPts(0, 0, R - 3, R + 3, 3, a - .012, a + .012), j % 6 === 0 ? C.red : C.ink);
    }
    ctx.restore();
  }

  // —— 红楔与黑斜构成面 ——
  var WEDGE = [[-116, 56], [-116, 90], [-52, 76], [-6, 40]];
  var SLAB = [[46, -100], [108, -100], [84, -76], [22, -76]];
  function drawWedge(ctx, rev, alpha) {
    if (rev <= 0) return;
    var e = ease(rev);
    ctx.save(); ctx.globalAlpha = alpha;
    var w = WEDGE.map(function (p) { return [p[0] + (1 - e) * -110, p[1] + (1 - e) * 60]; });
    wp(ctx, w, C.red);
    if (rev > .5) {
      ctx.globalAlpha = alpha * ease((rev - .5) / .5);
      for (var i = 0; i < 6; i++) wline(ctx, [-116, 62 + i * 5], [-8 - i * 2, 42 + i * 2], C.ink, i === 0 ? 3 : 1.2);
    }
    ctx.globalAlpha = alpha * e;
    wp(ctx, circle(-84, 72, 10), C.white);
    wp(ctx, star(-84, 72, 5), C.red);
    wp(ctx, [[-110, 92], [-62, 92], [-58, 98], [-106, 98]], C.ink);
    ctx.restore();
  }
  function drawSlab(ctx, rev, alpha) {
    if (rev <= 0) return;
    ctx.save(); ctx.globalAlpha = alpha * ease(rev);
    wp(ctx, SLAB, C.ink);
    for (var i = 0; i < 7; i++) wline(ctx, [50 + i * 8, -98], [28 + i * 8, -78], C.paper, 1.2);
    var s = P(66, 0, -88);
    screenText(ctx, '02', s.x, s.y, 15, C.paper, FONT, 'center', 2);
    ctx.restore();
  }

  // —— 主行艺术字：逐笔构建 + 拉伸增强 + 叠印错位 ——
  function letterColor(g, layer) {
    if (layer === 'shadow') {
      return {
        ink: RF.rgba(C.gold, .34), crown: RF.rgba(C.gold, .40),
        red: RF.rgba(C.ink, .24), gold: RF.rgba(C.red2, .26),
        outline: RF.rgba(C.grey, .30)
      }[g.accent];
    }
    return { ink: C.ink, crown: C.ink, red: C.red, gold: C.gold, outline: C.paper2 }[g.accent];
  }
  function strokeRev(rev, si, n) {
    return ease(Math.max(0, Math.min(1, (rev - si * (0.42 / Math.max(1, n))) / 0.58)));
  }
  function drawLetter(ctx, g, rev, alpha) {
    if (rev <= 0) return;
    var S = RF.S, n = g.strokes.length;
    var e = ease(rev);
    // 动态拉伸：纵向从底边拉起，横向由 1.30 压回 1.00，并自左滑入
    var sy = .05 + .95 * e, sx = 1.30 - .30 * e, ox = -(1 - e) * 7;
    var opt = { sx: sx, sy: sy, ox: ox, oz: (1 - sy) * g.gh / 2 };
    var shadowOn = e > .55 ? ease((e - .55) / .45) : 0;

    ctx.save();
    // 施工展开遮罩
    var p0 = P(g.gx - 3, 0, g.gz - 6), p1 = P(g.gx - 3 + (g.gw + 6) * e, 0, g.gz - 6);
    ctx.beginPath();
    ctx.rect(Math.min(p0.x, p1.x), p0.y, Math.abs(p1.x - p0.x) + 2, (g.gh + 12) * S.unit);
    ctx.clip();
    ctx.globalAlpha = alpha;

    g.strokes.forEach(function (st, si) {
      var sr = strokeRev(rev, si, n);
      if (sr <= 0) return;
      var sopt = { sx: sx, sy: sy * (.1 + .9 * sr), ox: ox, oz: (1 - sy * (.1 + .9 * sr)) * g.gh / 2 };
      var pts = RF.SLOVO.strokeWorld(st, sopt);
      // 套印影子（延迟一拍出现，构成主义错位印刷）
      if (shadowOn > 0) {
        ctx.globalAlpha = alpha * shadowOn;
        wp(ctx, pts.map(function (q) { return [q[0] + 1.6, q[1] + 1.8]; }), letterColor(g, 'shadow'));
      }
      ctx.globalAlpha = alpha;
      var col = letterColor(g, 'main');
      if (g.accent === 'outline') wp(ctx, pts, col, C.ink, 2.2);
      else if (g.accent === 'gold') wp(ctx, pts, col, C.ink, 1.1);
      else if (st.role === 'v' && g.accent === 'red') wp(ctx, pts, col, C.red2, 1);
      else wp(ctx, pts, col);
      // 竖笔内部的白色刻线（把笔画变成"有构造"的字）
      if (st.role === 'v' && sr > .8) {
        var a = pts[0], b = pts[3];
        wline(ctx, [(a[0] + b[0]) / 2, a[1] + 1], [(a[0] + b[0]) / 2, b[1] - 1], RF.rgba(C.paper, .28), .9);
      }
    });
    ctx.restore();

    // 字母专属装饰：顶冠 / 齿状女儿墙 / 金箍
    ctx.save(); ctx.globalAlpha = alpha * e;
    var gx = g.gx + ox, gz = g.gz, gw = g.gw * sx, gh = g.gh * sy;
    var cx = gx + gw / 2;
    if (g.accent === 'crown') {
      wp(ctx, [[gx, gz - 3], [gx + gw, gz - 3], [gx + gw, gz - 1], [gx, gz - 1]], C.gold);
      wp(ctx, star(cx, gz - 5.5, 2.6), C.red);
    }
    if (g.accent === 'gold') {
      for (var k = 0; k < 7; k++) {
        var xx = gx + k * gw / 7;
        wp(ctx, [[xx, gz - 3], [xx + gw / 8, gz - 3], [xx + gw / 8, gz - .4], [xx, gz - .4]], C.gold);
      }
      wp(ctx, [[gx, gz - .6], [gx + gw, gz - .6], [gx + gw, gz + .6], [gx, gz + .6]], C.ink);
    }
    if (g.accent === 'red') {
      wp(ctx, [[gx, gz + gh - 2], [gx + gw, gz + gh - 2], [gx + gw, gz + gh + 2], [gx, gz + gh + 2]], C.gold);
      wp(ctx, star(cx, gz + gh * .5, 2.4), C.white);
    }
    if (g.accent === 'outline') {
      wp(ctx, [[gx, gz + gh / 2 - .8], [gx + gw, gz + gh / 2 - .8], [gx + gw, gz + gh / 2 + .8], [gx, gz + gh / 2 + .8]], C.gold);
    }
    // 施工扫描线
    if (rev > .02 && rev < .99) {
      ctx.globalAlpha = alpha * .95;
      var qa = P(gx + gw * e, 0, gz), qb = P(gx + gw * e, 0, gz + gh);
      RF.pline(ctx, qa, qb, C.red, 1.6);
      screenText(ctx, pad(g.index + 1), qa.x + 4, qa.y - 8, 9, C.red, MONO);
    }
    ctx.restore();
  }

  // —— 主行排版装饰：编号带、基线、套印斜切条 ——
  function drawTypeBands(ctx, rev, alpha) {
    if (rev <= 0) return;
    var S = RF.S, e = ease(rev);
    ctx.save(); ctx.globalAlpha = alpha * e;
    var L = SW.layout().main.letters;
    wline(ctx, [-100, -30], [100, -30], C.gold, 1.6);
    for (var i = 0; i < L.length; i++) {
      var g = L[i], cx = g.gx + g.gw / 2;
      wp(ctx, [[cx - 3, -32.4], [cx + 3, -32.4], [cx + 3, -28], [cx - 3, -28]], i === 3 ? C.red : C.ink);
      var a = P(cx, 0, -30.6);
      screenText(ctx, pad(i + 1), a.x, a.y, 6.5, C.paper, MONO, 'center');
      wline(ctx, [cx, -30], [cx, -27], C.ink, 1);
    }
    // 底部红基线 + 白色三角
    wline(ctx, [-100, 28], [100, 28], C.red, 3);
    L.forEach(function (g) {
      var cx = g.gx + g.gw / 2;
      wp(ctx, [[cx - 2, 28], [cx + 2, 28], [cx, 32]], C.white);
    });
    // 细白斜切线：套印切割感，不割裂字形
    ctx.globalAlpha = alpha * e * .9;
    wp(ctx, [[-116, 19.4], [116, -18.6], [116, -17.2], [-116, 20.8]], C.white);
    wp(ctx, [[-116, 21.6], [116, -16.4], [116, -16.0], [-116, 22.0]], RF.rgba(C.gold, .75));
    // 右侧竖向标尺
    wline(ctx, [104, -23], [104, 23], C.ink, 2);
    for (var j = 0; j < 10; j++) wline(ctx, [104, -23 + j * 4.6], [j % 2 ? 108 : 110, -23 + j * 4.6], C.ink, 1.2);
    ctx.restore();
  }

  // —— 副行宽扁字（横向拉伸） ——
  function drawSubLines(ctx, rev, alpha) {
    if (rev <= 0) return;
    var e = ease(rev), lay = SW.layout();
    ctx.save(); ctx.globalAlpha = alpha * e;
    // 条带底衬
    wp(ctx, [[-100, -75], [116, -75], [116, -57], [-100, -57]], C.paper2);
    wline(ctx, [-100, -75], [116, -75], C.ink, 2);
    wline(ctx, [-100, -57], [116, -57], C.red, 3);
    [lay.sub, lay.sub2].forEach(function (ln, group) {
      ln.letters.forEach(function (g, i) {
        var r = ease(Math.max(0, Math.min(1, (rev * 1.35 - i * .08 - group * .22))));
        if (r <= 0) return;
        g.strokes.forEach(function (st, si) {
          var sopt = { sx: .1 + .9 * r, sy: 1, ox: -(1 - r) * 2 };
          var pts = RF.SLOVO.strokeWorld(st, sopt);
          var col = g.accent === 'red' ? C.red : (g.accent === 'gold' ? C.gold : C.ink);
          wp(ctx, pts, col);
        });
      });
    });
    // 中间留白的红星与刻度
    wp(ctx, star(2, -66, 4.5), C.red);
    wp(ctx, ringPts(2, -66, 6, 6.8, 24), C.ink);
    for (var k = 0; k < 8; k++) wline(ctx, [-2 + k * 1.4, -73], [-2 + k * 1.4, -71], C.ink, 1);
    ctx.restore();
  }

  // —— 非字母物件的扁平符号 ——
  function drawDeco(ctx, it, rev, alpha) {
    if (rev <= 0) return;
    var e = ease(rev), hw = it.w / 2, hd = it.d / 2, x = it.x, z = it.z;
    ctx.save(); ctx.globalAlpha = alpha * e;
    var box = [[x - hw, z - hd], [x + hw, z - hd], [x + hw, z + hd], [x - hw, z + hd]];
    switch (it.id) {
      case 'T-03':
        wp(ctx, box, C.red);
        for (var i = 0; i < 24; i++) wline(ctx, [x - hw + i * it.w / 24, z - hd], [x - hw + i * it.w / 24, z + hd], RF.rgba(C.ink, .35), i % 4 === 0 ? 2 : .8);
        wp(ctx, [box[0], box[1], [x + hw, z - hd + 2], [x - hw, z - hd + 2]], C.ink);
        break;
      case 'M-01':
        wp(ctx, ringPts(0, 0, 62, 64.5, 64), RF.rgba(C.gold, .8));
        break;
      case 'M-02':
        wp(ctx, box, C.gold); wp(ctx, star(0, 78, 5), C.red); break;
      case 'M-03':
        wp(ctx, circle(88, 66, 15), C.gold);
        for (var g = 0; g < 12; g++) { var a = g / 12 * Math.PI * 2; wp(ctx, ringPts(88, 66, 15, 17.5, 3, a - .09, a + .09), C.gold); }
        wp(ctx, circle(88, 66, 11), C.paper); wp(ctx, ringPts(88, 66, 10, 11, 30), C.red);
        break;
      case 'M-04':
        wp(ctx, box, C.concrete, C.ink, 1.4);
        for (var s = 1; s < 6; s++) wline(ctx, [x - hw, z - hd + s * it.d / 6], [x + hw, z - hd + s * it.d / 6], C.ink, 1.6);
        wp(ctx, [[x - 6, z - hd], [x + 6, z - hd], [x + 6, z - hd - 3], [x - 6, z - hd - 3]], C.red);
        break;
      case 'V-01':
        wp(ctx, circle(x, z, 2.8), C.gold, C.ink, 1);
        wline(ctx, [x - 4, z], [x + 4, z], C.ink, 2);
        wp(ctx, [[x - 4, z - 2], [x - 1, z - 2], [x - 1, z + 2], [x - 4, z + 2]], C.ink2);
        wp(ctx, [[x + 1, z - 2], [x + 4, z - 2], [x + 4, z + 2], [x + 1, z + 2]], C.ink2);
        break;
      case 'V-02': {
        var ell = [];
        for (var d = 0; d < 32; d++) { var ad = d / 32 * Math.PI * 2; ell.push([x + Math.cos(ad) * hw, z + Math.sin(ad) * hd]); }
        wp(ctx, ell, C.paper2, C.ink, 1.4);
        wp(ctx, [[x - 3, z - hd - 1.5], [x + 3, z - hd - 1.5], [x + 3, z - hd + 1], [x - 3, z - hd + 1]], C.red);
        break;
      }
      case 'V-03':
        wp(ctx, circle(x, z, 5.5), C.ink); wp(ctx, star(x, z, 2.6), C.red); break;
      case 'V-04':
        for (var tr = 0; tr < 3; tr++) {
          var off = -hw + tr * it.w / 3;
          wp(ctx, [[x + off, z - hd], [x + off + it.w / 3 - .8, z - hd], [x + off + it.w / 3 - .8, z + hd], [x + off, z + hd]], C.red, C.ink, 1);
        }
        break;
      default: break;
    }
    ctx.restore();
  }

  // —— 排版层：标题、编号章、比例尺、图签 ——
  function drawTypography(ctx, rev, alpha, timer, done) {
    if (rev <= 0) return;
    var S = RF.S, e = ease(rev), narrow = S.W < 620;
    ctx.save(); ctx.globalAlpha = alpha * e;
    // 左侧超大竖排 «СЛОВО»
    ctx.save();
    ctx.translate(S.W * (narrow ? .035 : .055), S.H * .52);
    ctx.rotate(-Math.PI / 2);
    screenText(ctx, 'СЛОВО', 0, 0, Math.max(26, Math.min(84, S.W * .06)), C.ink, FONT, 'center', 3);
    ctx.restore();
    // 右上 «02» 章
    var st = narrow
      ? { x: S.W - 76, y: Math.max(160, S.H * .24) }
      : { x: S.W - Math.max(280, S.W * .22), y: Math.max(140, S.H * .17) };
    ctx.save(); ctx.translate(st.x, st.y); ctx.rotate(-.16);
    ctx.strokeStyle = C.red; ctx.lineWidth = 3;
    ctx.strokeRect(-38, -38, 76, 76); ctx.strokeRect(-32, -32, 64, 64);
    screenText(ctx, '02', 0, -4, 34, C.red, FONT, 'center');
    screenText(ctx, 'ЛИСТ', 0, 22, 9, C.red, COND, 'center', 1);
    ctx.restore();
    // 底部 «1977»（与红基座同位）
    var p1977 = P(-72, 0, 48);
    screenText(ctx, '1977', p1977.x, p1977.y, Math.max(24, Math.min(58, S.W * .045)), C.ink, FONT, 'center', 4);
    var ps = P(-30, 0, 48); wp(ctx, star(-30, 48, 5), C.gold);
    // 比例尺
    var bx = S.W * .5 - 60, by = 42;
    for (var i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? C.paper : C.ink; ctx.fillRect(bx + i * 20, by, 20, 6); }
    screenText(ctx, '0', bx, by + 18, 9, C.ink, MONO);
    screenText(ctx, '200 М', bx + 120, by + 18, 9, C.ink, MONO, 'right');
    screenText(ctx, 'МАСШТАБ 1:1000', bx + 60, by - 12, 9, C.ink, COND, 'center', 1);
    // 角标与图签
    screenText(ctx, 'ЛИСТ 02 / 02 · ТИПО-АРХИТЕКТУРА', 20, S.H - 22, 10, C.ink, MONO, 'left', 1);
    screenText(ctx, 'УТВЕРЖДЕНО · 1977', S.W - 20, S.H - 22, 10, C.ink, MONO, 'right', 1);
    // 副标横排
    var by2 = narrow ? S.H - 150 : S.H - 165;
    screenText(ctx, 'В БУДУЩЕЕ', S.W * .5, by2, narrow ? 20 : Math.max(18, Math.min(38, S.W * .033)), C.red, FONT, 'center', 5);
    if (narrow) {
      [210, S.H - 196].forEach(function (yy, q) {
        ctx.fillStyle = C.ink; ctx.fillRect(24, yy, S.W - 48, 1.5);
        ctx.fillStyle = C.red; ctx.fillRect(24, yy + 4, (S.W - 48) * .36, 4);
        for (var tt = 0; tt < 12; tt++) {
          ctx.fillStyle = tt % 4 === 0 ? C.red : C.ink;
          ctx.fillRect(24 + tt * (S.W - 48) / 12, yy - 6, tt % 4 === 0 ? 2 : 1, tt % 4 === 0 ? 10 : 5);
        }
        screenText(ctx, q ? 'СЛОВО → ЗДАНИЕ · ЛИСТ 02' : 'ВПЕРЁД · 1977 · ОРБИТА',
                   S.W - 24, yy + 17, 8, C.ink, MONO, 'right', 1);
      });
    }
    if (done && Math.floor(timer * 2) % 2 === 0) {
      ctx.fillStyle = C.red; ctx.fillRect(S.W * .5 + (narrow ? 62 : 116), by2 - 10, 7, 18);
    }
    ctx.restore();
  }

  // —— 环境微动 ——
  function drawAmbient(ctx, alpha, timer) {
    var S = RF.S;
    ctx.save(); ctx.globalAlpha = alpha;
    var sy = ((timer * 26) % (S.H + 200)) - 100;
    ctx.fillStyle = RF.rgba(C.red, .055); ctx.fillRect(0, sy, S.W, 2);
    ctx.fillStyle = RF.rgba(C.ink, .035); ctx.fillRect(0, sy + 3, S.W, 1);
    var a = timer * .26, bx = -104, bz = -30, L = 130;
    var beam = [[bx, bz], [bx + Math.cos(a - .045) * L, bz + Math.sin(a - .045) * L],
                [bx + Math.cos(a + .045) * L, bz + Math.sin(a + .045) * L]];
    wp(ctx, beam, RF.rgba(C.red, .09));
    wline(ctx, beam[0], beam[1], RF.rgba(C.red, .35), 1);
    wline(ctx, beam[0], beam[2], RF.rgba(C.red, .35), 1);
    var pr = 3 + Math.sin(timer * 1.9) * .7;
    wp(ctx, star(0, 0, pr), RF.rgba(C.gold, .9));
    ctx.restore();
  }

  function draw(ctx, build, timer) {
    SW = RF.SLOVO;
    var t = RF.S.t, flat = fade(t, .02, .62), typeA = fade(t, 0, .28) * build.type;
    ctx.save();
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, RF.S.W, RF.S.H);
    var pt = ctx.createPattern(getNoise(), 'repeat');
    ctx.globalAlpha = .5; ctx.fillStyle = pt; ctx.fillRect(0, 0, RF.S.W, RF.S.H);
    ctx.globalAlpha = 1;

    drawGrid(ctx, build.grid, flat);
    drawRays(ctx, build.rings, flat);
    drawOrbit(ctx, build.orbit, flat);
    drawWedge(ctx, build.wedge, flat);
    drawSlab(ctx, build.wedge, flat);
    if (build.orbit > .2) drawAmbient(ctx, flat * ease(build.orbit), timer);

    drawSubLines(ctx, build.orbit, flat);
    var lay = SW.layout();
    lay.main.letters.forEach(function (g) {
      drawLetter(ctx, g, build.itemReveal['L-0' + (g.index + 1)] || 0, flat);
    });
    drawTypeBands(ctx, build.type, flat);
    RF.ITEMS.forEach(function (it) {
      if (it.cat === 'letters') return;
      drawDeco(ctx, it, build.itemReveal[it.id] || 0, flat);
    });
    drawTypography(ctx, 1, typeA, timer, build.done);
    ctx.restore();
    return flat;
  }

  RF.SLOVO_R2D = {
    draw: draw, wp: wp, wline: wline, circle: circle, ringPts: ringPts,
    star: star, screenText: screenText, ease: ease,
    FONT: FONT, COND: COND, MONO: MONO, B: B, WEDGE: WEDGE, SLAB: SLAB
  };
}
