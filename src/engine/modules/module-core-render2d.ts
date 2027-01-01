/* GENERATED — 由 scripts/port-engine.mjs 从 legacy/js/core/render2d.js 机械转换。
 * 函数体逐字保留（几何 / 时间轴 / 动画取值零改写）；仅 IIFE 包装换成 ESM install(RF)。
 * 不要手改本文件，改 legacy 后重跑生成器。 */
// @ts-nocheck
/* ============================================================
   render2d.js — 完整的二维平面构造
   网格、红楔、同心圆、轨道、排版、24 件物件的扁平符号，
   全部由世界坐标经同一投影绘制：t=0 纯扁平，t>0 平面被折起并让位给体积。
   ============================================================ */
export function install(RF: any) {
  'use strict';
  var C = RF.C, B = RF.BLUEPRINT, P = RF.project, poly = RF.poly, fillPoly = RF.fillPoly;
  // 线上张力字体搭配；{S} 为字号占位，中文统一回落到汇文港黑
  var FONT = '900 {S}px "Unbounded","Huiwen-HKHei",sans-serif';
  var COND = '700 {S}px "Oswald","Huiwen-HKHei",sans-serif';
  var MONO = '700 {S}px "IBM Plex Mono","Huiwen-HKHei",monospace';

  function ease(x) { return x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x); }
  function fade(t, a, b) { return 1 - ease((t - a) / (b - a)); }

  // 世界平面点列 → 屏幕多边形
  function wp(ctx, pts, fill, stroke, lw, y) {
    var p = poly(pts.map(function (q) { return [q[0], y || 0, q[1]]; }));
    fillPoly(ctx, p, fill, stroke, lw);
    return p;
  }
  function circle(cx, cz, r, n) {
    n = n || 48; var a = [];
    for (var i = 0; i < n; i++) {
      var t = i / n * Math.PI * 2;
      a.push([cx + Math.cos(t) * r, cz + Math.sin(t) * r]);
    }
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
      var rr = i % 2 ? r * 0.44 : r;
      a.push([cx + Math.cos(t) * rr, cz + Math.sin(t) * rr]);
    }
    return a;
  }
  function wline(ctx, a, b, color, lw, dash) {
    RF.pline(ctx, P(a[0], 0, a[1]), P(b[0], 0, b[1]), color, lw, dash);
  }
  function screenText(ctx, txt, x, y, size, color, font, align, spacing) {
    ctx.save();
    ctx.font = (font || FONT).replace('{S}', String(size));
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'middle';
    if (spacing) {
      var chars = txt.split(''), total = 0, i;
      for (i = 0; i < chars.length; i++) total += ctx.measureText(chars[i]).width + spacing;
      var sx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
      ctx.textAlign = 'left';
      for (i = 0; i < chars.length; i++) {
        ctx.fillText(chars[i], sx, y);
        sx += ctx.measureText(chars[i]).width + spacing;
      }
    } else ctx.fillText(txt, x, y);
    ctx.restore();
  }

  // —— 纸张颗粒（只生成一次） ——
  var noise = null;
  function getNoise() {
    if (noise) return noise;
    var c = document.createElement('canvas'); c.width = c.height = 140;
    var g = c.getContext('2d');
    for (var i = 0; i < 2600; i++) {
      g.fillStyle = 'rgba(20,19,16,' + (Math.random() * 0.16) + ')';
      g.fillRect(Math.random() * 140, Math.random() * 140, 1, 1);
    }
    noise = c; return noise;
  }

  // —— 平面网格 ——
  function drawGrid(ctx, rev, timer, alpha) {
    if (rev <= 0) return;
    var S = RF.S, e = B.extent, step = B.gridStep;
    ctx.save();
    ctx.globalAlpha = alpha;
    // 从中心向外展开的施工遮罩
    var r = ease(rev) * e * 1.5;
    ctx.beginPath();
    ctx.rect(S.cx - r * S.unit, S.cy - r * S.unit, r * 2 * S.unit, r * 2 * S.unit);
    ctx.clip();
    for (var g = -e; g <= e; g += step) {
      var major = (Math.round((g + e) / step) % 4 === 0);
      wline(ctx, [g, -e], [g, e], major ? RF.rgba(C.ink, 0.20) : RF.rgba(C.line, 0.55), major ? 1.4 : 0.8);
      wline(ctx, [-e, g], [e, g], major ? RF.rgba(C.ink, 0.20) : RF.rgba(C.line, 0.55), major ? 1.4 : 0.8);
    }
    // 坐标数字
    ctx.globalAlpha = alpha * 0.75;
    for (var k = -e + step; k < e; k += step * 4) {
      var a = P(k, 0, -e + 4), b = P(-e + 4, 0, k);
      screenText(ctx, String(Math.abs(k)).padStart(3, '0'), a.x + 3, a.y + 9, 8, C.ink, MONO);
      screenText(ctx, String(Math.abs(k)).padStart(3, '0'), b.x + 3, b.y - 6, 8, C.ink, MONO);
    }
    ctx.restore();
  }

  // —— 中央同心广场 ——
  function drawRings(ctx, rev, alpha) {
    if (rev <= 0) return;
    ctx.save(); ctx.globalAlpha = alpha;
    B.rings.forEach(function (r, i) {
      var seg = Math.PI * 2 * ease(Math.min(1, Math.max(0, rev * 1.6 - i * 0.22)));
      if (seg < 0.05) return;
      wp(ctx, ringPts(0, 0, r, r + (i === 2 ? 5 : 1.1), 80, -Math.PI / 2, -Math.PI / 2 + seg),
         i === 2 ? C.red : (i === 1 ? C.ink : C.grey));
    });
    var rr = ease(rev);
    for (var i = 0; i < 32; i++) {
      if (i / 32 > rr) break;
      var a = i / 32 * Math.PI * 2;
      var r0 = 43, r1 = i % 4 === 0 ? 50 : 46.5;
      wline(ctx, [Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a) * r1, Math.sin(a) * r1],
            i % 4 === 0 ? C.red : C.ink, i % 4 === 0 ? 2 : 1);
    }
    // 中心十字轴线
    wline(ctx, [-58, 0], [58, 0], RF.rgba(C.ink, 0.45), 1, [7, 5]);
    wline(ctx, [0, -58], [0, 58], RF.rgba(C.ink, 0.45), 1, [7, 5]);
    ctx.restore();
  }

  // —— 红色楔形：全图最强动势 ——
  function drawWedge(ctx, rev, alpha, timer) {
    if (rev <= 0) return;
    var e = ease(rev);
    ctx.save(); ctx.globalAlpha = alpha;
    var w = B.wedge.map(function (p) { return [p[0] + (1 - e) * -120, p[1] + (1 - e) * -80]; });
    wp(ctx, w, C.red);
    // 冲击线束
    if (rev > 0.55) {
      ctx.globalAlpha = alpha * ease((rev - 0.55) / 0.45);
      for (var i = 0; i < 5; i++) {
        wline(ctx, [-112, -30 - i * 8], [-32 - i * 3, -12 + i * 2], C.ink, i === 0 ? 3 : 1.2);
      }
    }
    // 白圆与黑斜条（利西茨基式组接）
    ctx.globalAlpha = alpha * e;
    wp(ctx, circle(-72, -46, 12), C.white);
    wp(ctx, [[-96, -12], [-60, -12], [-52, 4], [-88, 4]], C.ink);
    wp(ctx, star(-72, -46, 6), C.red);
    ctx.globalAlpha = alpha * e;
    var p = P(-72, 0, -46);
    screenText(ctx, 'УДАР', p.x, p.y - 24 * RF.S.unit, 9, C.ink, COND, 'center', 2);
    ctx.restore();
  }

  // —— 斜置黑构成条 ——
  function drawSlab(ctx, rev, alpha) {
    if (rev <= 0) return;
    ctx.save(); ctx.globalAlpha = alpha * ease(rev);
    wp(ctx, B.slab, C.ink);
    for (var i = 0; i < 6; i++) {
      var x0 = 60 + i * 7.2;
      wline(ctx, [x0, -94], [x0 - 22, -60], C.paper, 1.2);
    }
    var s = P(68, 0, -77);
    screenText(ctx, '1977', s.x, s.y, 13, C.paper, FONT, 'center', 3);
    ctx.restore();
  }

  // —— 高架轨道环（平面为虚线圆 + 刻度块） ——
  function drawOrbit(ctx, rev, alpha, timer) {
    if (rev <= 0) return;
    var R = B.orbit, e = ease(rev), n = 96;
    ctx.save(); ctx.globalAlpha = alpha;
    for (var i = 0; i < n; i++) {
      if (i / n > e) break;
      var a0 = i / n * Math.PI * 2, a1 = (i + 0.55) / n * Math.PI * 2;
      wline(ctx, [Math.cos(a0) * R, Math.sin(a0) * R], [Math.cos(a1) * R, Math.sin(a1) * R], C.ink, 2.2);
      wline(ctx, [Math.cos(a0) * (R + 3.2), Math.sin(a0) * (R + 3.2)],
                 [Math.cos(a1) * (R + 3.2), Math.sin(a1) * (R + 3.2)], C.grey, 0.9);
    }
    for (var j = 0; j < 24; j++) {
      if (j / 24 > e) break;
      var a = j / 24 * Math.PI * 2;
      wp(ctx, ringPts(0, 0, R - 3, R + 3, 3, a - 0.012, a + 0.012), j % 6 === 0 ? C.red : C.ink);
    }
    ctx.restore();
  }

  // —— 24 件物件的扁平符号 ——
  function drawSymbol(ctx, it, rev, alpha) {
    if (rev <= 0) return;
    var c = Math.cos(it.rot || 0), s = Math.sin(it.rot || 0);
    function T(dx, dz) { return [it.x + dx * c - dz * s, it.z + dx * s + dz * c]; }
    var hw = it.w / 2, hd = it.d / 2;
    var box = [T(-hw, -hd), T(hw, -hd), T(hw, hd), T(-hw, hd)];
    var C0 = it.color;
    // 施工展开遮罩：沿长轴从左向右"打印"出来
    var p0 = P(it.x - it.w / 2, 0, it.z), p1 = P(it.x - it.w / 2 + it.w * ease(rev), 0, it.z);
    ctx.save();
    ctx.beginPath();
    ctx.rect(Math.min(p0.x, p1.x) - 2, p0.y - it.d * RF.S.unit - 4,
             Math.abs(p1.x - p0.x) + 4, it.d * RF.S.unit * 2 + 8);
    ctx.clip();
    ctx.globalAlpha = alpha;

    switch (it.symbol) {
      case 'spiral':
        wp(ctx, circle(it.x, it.z, hw), C.ink);
        wp(ctx, circle(it.x, it.z, hw * 0.72), C.paper);
        wp(ctx, circle(it.x, it.z, hw * 0.42), C.red);
        wp(ctx, ringPts(it.x, it.z, hw * 0.86, hw * 0.94, 40), C.gold);
        for (var q = 0; q < 4; q++) {
          var aa = q * Math.PI / 2;
          wline(ctx, T(Math.cos(aa) * hw, Math.sin(aa) * hw), T(Math.cos(aa) * hw * 1.35, Math.sin(aa) * hw * 1.35), C.ink, 2);
        }
        break;
      case 'star':
        wp(ctx, box, C0);
        wp(ctx, star(it.x, it.z, hw * 0.78), C.gold);
        wp(ctx, ringPts(it.x, it.z, hw * 0.95, hw, 24), C.ink);
        break;
      case 'gear':
        wp(ctx, ringPts(it.x, it.z, hw * 0.62, hw, 48), C0);
        for (var g = 0; g < 12; g++) {
          var ag = g / 12 * Math.PI * 2;
          wp(ctx, ringPts(it.x, it.z, hw, hw * 1.16, 3, ag - 0.09, ag + 0.09), C0);
        }
        wp(ctx, circle(it.x, it.z, hw * 0.2), C.ink);
        break;
      case 'steps':
        wp(ctx, box, C0, C.ink, 1.4);
        for (var st = 1; st < 6; st++) {
          var zz = -hd + st * it.d / 6;
          wline(ctx, T(-hw, zz), T(hw, zz), C.ink, 1.6);
        }
        wp(ctx, [T(-hw * 0.2, -hd), T(hw * 0.2, -hd), T(hw * 0.2, -hd - 3), T(-hw * 0.2, -hd - 3)], C.red);
        break;
      case 'arch':
        wp(ctx, [T(-hw, -hd), T(-hw + 7, -hd), T(-hw + 7, hd), T(-hw, hd)], C0, C.ink, 1.2);
        wp(ctx, [T(hw - 7, -hd), T(hw, -hd), T(hw, hd), T(hw - 7, hd)], C0, C.ink, 1.2);
        wp(ctx, [T(-hw, -hd + 3), T(hw, -hd + 3), T(hw, -hd + 6), T(-hw, -hd + 6)], C.ink);
        break;
      case 'slab':
        wp(ctx, box, C0, C.ink, 1.3);
        for (var w = -hw + 4; w < hw - 1; w += 6) {
          wline(ctx, T(w, -hd + 2), T(w, hd - 2), RF.rgba(C.ink, 0.5), 1);
        }
        wline(ctx, T(-hw, 0), T(hw, 0), C.ink, 1);
        if (it.id === 'A-03') wp(ctx, [T(hw - 8, -hd), T(hw, -hd), T(hw, hd), T(hw - 8, hd)], C.red);
        break;
      case 'ring':
        wp(ctx, ringPts(it.x, it.z, hw * 0.66, hw, 56), C0, C.ink, 1);
        for (var rg = 0; rg < 16; rg++) {
          var ar = rg / 16 * Math.PI * 2;
          wline(ctx, T(Math.cos(ar) * hw * 0.66, Math.sin(ar) * hw * 0.66),
                     T(Math.cos(ar) * hw, Math.sin(ar) * hw), RF.rgba(C.ink, 0.55), 1);
        }
        break;
      case 'bunker':
        wp(ctx, box, C.ink2);
        wp(ctx, [T(-hw + 4, -hd + 3), T(hw - 4, -hd + 3), T(hw - 4, hd - 3), T(-hw + 4, hd - 3)], C.paper2);
        wline(ctx, T(-hw + 4, 0), T(hw - 4, 0), C.red, 2);
        break;
      case 'pylon':
        wp(ctx, box, null, C.ink, 2);
        wline(ctx, T(-hw, -hd), T(hw, hd), C.ink, 1.4);
        wline(ctx, T(hw, -hd), T(-hw, hd), C.ink, 1.4);
        wp(ctx, ringPts(it.x, it.z, 2, 3.4, 20), C.red);
        wline(ctx, T(-hw * 1.7, 0), T(hw * 1.7, 0), C.ink, 2.2);
        break;
      case 'launchpad':
        wp(ctx, box, C.grey, C.ink, 1.4);
        wp(ctx, ringPts(it.x, it.z, 6, 9, 40), C.ink);
        wline(ctx, T(-hw, 0), T(hw, 0), C.red, 3);
        wline(ctx, T(0, -hd), T(0, hd), C.red, 3);
        [[-10, -10], [10, -10], [10, 10], [-10, 10]].forEach(function (o) { wp(ctx, circle(it.x + o[0], it.z + o[1], 2.4), C.ink); });
        break;
      case 'rocket':
        wp(ctx, circle(it.x, it.z, 3.4), C.white, C.ink, 1.4);
        wp(ctx, star(it.x, it.z, 1.8), C.red);
        break;
      case 'sphere':
        wp(ctx, circle(it.x, it.z, hw), C0, C.ink, 1.2);
        wp(ctx, ringPts(it.x, it.z, hw * 0.7, hw * 0.78, 40), C.ink);
        for (var sp = 0; sp < 8; sp++) {
          var asp = sp / 8 * Math.PI * 2;
          wline(ctx, T(0, 0), T(Math.cos(asp) * hw, Math.sin(asp) * hw), RF.rgba(C.ink, 0.45), 0.8);
        }
        break;
      case 'chimney':
        [[-3.5, -3], [3.5, -3], [0, 4]].forEach(function (o) {
          wp(ctx, circle(it.x + o[0], it.z + o[1], 2.6), C.ink2);
          wp(ctx, circle(it.x + o[0], it.z + o[1], 1.4), C.red);
        });
        break;
      case 'pipeline':
        wp(ctx, box, C.red2);
        for (var pl = -hw + 3; pl < hw; pl += 10) wline(ctx, T(pl, -hd - 1.4), T(pl, hd + 1.4), C.ink, 2.2);
        wline(ctx, T(-hw, -2), T(hw, -2), C.paper, 1);
        wline(ctx, T(-hw, 2), T(hw, 2), C.paper, 1);
        break;
      case 'banner':
        wp(ctx, box, C.red);
        wp(ctx, [T(-hw + 2, -hd + 2), T(hw - 2, -hd + 2), T(hw - 2, hd - 2), T(-hw + 2, hd - 2)], C.ink);
        wp(ctx, [T(-hw + 3, -hd + 3), T(hw - 3, -hd + 3), T(hw - 3, hd - 3), T(-hw + 3, hd - 3)], C.red);
        for (var bb = 0; bb < 5; bb++) wline(ctx, T(-hw + 4 + bb * 5, -hd + 3), T(-hw + 4 + bb * 5, hd - 3), RF.rgba(C.white, 0.55), 0.8);
        break;
      case 'poster':
        wp(ctx, box, C.paper2, C.ink, 1.4);
        for (var po = 0; po < 6; po++) {
          var xx = -hw + po * it.w / 6;
          wline(ctx, T(xx, -hd), T(xx, hd), C.ink, 1.2);
          if (po % 2 === 0) wp(ctx, [T(xx + 1, -hd + 2), T(xx + it.w / 6 - 1, -hd + 2), T(xx + it.w / 6 - 1, 0), T(xx + 1, 0)], C.red);
          else wline(ctx, T(xx + 1, hd - 2), T(xx + it.w / 6 - 1, -hd + 2), C.gold, 2);
        }
        break;
      case 'wheat':
        wp(ctx, box, C.gold, C.ink, 1.2);
        for (var wh = 0; wh < 9; wh++) {
          var wx = -hw + 2 + wh * (it.w - 4) / 8;
          wline(ctx, T(wx, -hd + 1), T(wx + 2, hd - 1), C.ink, 1);
        }
        wp(ctx, circle(it.x, it.z, 3), C.red);
        break;
      case 'emblem':
        wp(ctx, box, C.red);
        wp(ctx, ringPts(it.x, it.z, hw * 0.7, hw * 0.8, 40), C.gold);
        wp(ctx, star(it.x, it.z, hw * 0.55), C.gold);
        break;
      case 'marker':
        wp(ctx, box, C.ink);
        wp(ctx, star(it.x, it.z, hw * 0.65), C.gold);
        break;
      case 'satellite':
        wp(ctx, circle(it.x, it.z, 2.6), C.gold, C.ink, 1);
        wline(ctx, T(-hw / 2, 0), T(hw / 2, 0), C.ink, 2);
        wp(ctx, [T(-hw / 2, -2), T(-1, -2), T(-1, 2), T(-hw / 2, 2)], C.ink2);
        wp(ctx, [T(1, -2), T(hw / 2, -2), T(hw / 2, 2), T(1, 2)], C.ink2);
        break;
      case 'dirigible':
        var ell = [];
        for (var di = 0; di < 32; di++) { var ad = di / 32 * Math.PI * 2; ell.push(T(Math.cos(ad) * hw, Math.sin(ad) * hd)); }
        wp(ctx, ell, C.paper2, C.ink, 1.4);
        wp(ctx, [T(-3, -hd - 1.5), T(3, -hd - 1.5), T(3, -hd + 1), T(-3, -hd + 1)], C.red);
        break;
      case 'beacon':
        wp(ctx, circle(it.x, it.z, hw * 0.6), C.ink);
        wp(ctx, star(it.x, it.z, hw * 0.3), C.red);
        break;
      case 'train':
        for (var tr = 0; tr < 3; tr++) {
          var off = -hw + tr * (it.w / 3);
          wp(ctx, [T(off, -hd), T(off + it.w / 3 - 0.8, -hd), T(off + it.w / 3 - 0.8, hd), T(off, hd)], C.red, C.ink, 1);
        }
        break;
      default:
        wp(ctx, box, C0, C.ink, 1);
    }
    ctx.restore();
    // 展开边缘的施工扫描线
    if (rev > 0.02 && rev < 0.99) {
      ctx.save(); ctx.globalAlpha = alpha * 0.9;
      RF.pline(ctx, p1, P(it.x - it.w / 2 + it.w * ease(rev), 0, it.z + it.d / 2 + 3), C.red, 1.4);
      ctx.restore();
    }
  }

  // —— 排版层：构成主义海报的血肉 ——
  function drawTypography(ctx, rev, alpha, timer, done) {
    if (rev <= 0) return;
    var S = RF.S, e = ease(rev);
    ctx.save(); ctx.globalAlpha = alpha;
    // 左侧超大竖排标语（沿边缘，出血）
    var big = 'БУДУЩЕЕ';
    var fs = Math.max(26, Math.min(86, S.W * 0.062));
    ctx.save();
    ctx.translate(S.W * 0.055, S.H * 0.52);
    ctx.rotate(-Math.PI / 2);
    screenText(ctx, big, 0, 0, fs, C.ink, FONT, 'center', 2);
    ctx.restore();
    // 底部横排副标（窄屏抬到控制台上方）
    var narrow = S.W < 620;
    var by = narrow ? S.H - 150 : S.H - 165;
    screenText(ctx, 'УЖЕ ЗДЕСЬ', S.W * 0.5, by,
               narrow ? 22 : Math.max(18, Math.min(40, S.W * 0.035)), C.red, FONT, 'center', 5);
    // 竖版留白处的刻度带：把纸面补成一张满版海报
    if (narrow) {
      [200, S.H - 190].forEach(function (yy, q) {
        ctx.fillStyle = C.ink; ctx.fillRect(24, yy, S.W - 48, 1.5);
        ctx.fillStyle = C.red; ctx.fillRect(24, yy + 4, (S.W - 48) * 0.36, 4);
        for (var tt = 0; tt < 12; tt++) {
          ctx.fillStyle = tt % 4 === 0 ? C.red : C.ink;
          ctx.fillRect(24 + tt * (S.W - 48) / 12, yy - 6, tt % 4 === 0 ? 2 : 1, tt % 4 === 0 ? 10 : 5);
        }
        screenText(ctx, q ? 'ПЛАН №07 · ЛИСТ 01/01' : 'ОРБИТА-77 · 1977',
                   S.W - 24, yy + 17, 8, C.ink, MONO, 'right', 1);
      });
    }
    // 右上编号章
    var stamp = { x: S.W - Math.max(90, S.W * 0.105), y: Math.max(96, S.H * 0.16) };
    ctx.save(); ctx.translate(stamp.x, stamp.y); ctx.rotate(-0.18);
    ctx.strokeStyle = C.red; ctx.lineWidth = 3;
    ctx.strokeRect(-42, -42, 84, 84);
    ctx.strokeRect(-36, -36, 72, 72);
    screenText(ctx, '07', 0, -4, 38, C.red, FONT, 'center');
    screenText(ctx, 'ГОСПЛАН', 0, 25, 9, C.red, COND, 'center', 1);
    ctx.restore();
    // 比例尺
    var bx = S.W * 0.5 - 60, by = 42;
    for (var i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? C.paper : C.ink;
      ctx.fillRect(bx + i * 20, by, 20, 6);
    }
    screenText(ctx, '0', bx, by + 18, 9, C.ink, MONO);
    screenText(ctx, '100 М', bx + 120, by + 18, 9, C.ink, MONO, 'right');
    screenText(ctx, 'МАСШТАБ 1:2000', bx + 60, by - 12, 9, C.ink, COND, 'center', 1);
    // 角标与图签
    screenText(ctx, 'ЛИСТ 01 / 01', 20, S.H - 22, 10, C.ink, MONO, 'left', 1);
    screenText(ctx, 'УТВЕРЖДЕНО · 1977', S.W - 20, S.H - 22, 10, C.ink, MONO, 'right', 1);
    // 打字光标
    if (done && Math.floor(timer * 2) % 2 === 0) {
      ctx.fillStyle = C.red; ctx.fillRect(S.W * 0.5 + (narrow ? 62 : 118), by - 10, 7, 18);
    }
    ctx.restore();
  }

  // —— 环境微动：静止时依然在呼吸 ——
  function drawAmbient(ctx, alpha, timer) {
    var S = RF.S;
    ctx.save(); ctx.globalAlpha = alpha;
    // 缓慢扫描线
    var sy = ((timer * 26) % (S.H + 200)) - 100;
    ctx.fillStyle = RF.rgba(C.red, 0.055);
    ctx.fillRect(0, sy, S.W, 2);
    ctx.fillStyle = RF.rgba(C.ink, 0.035);
    ctx.fillRect(0, sy + 3, S.W, 1);
    // 探照灯平面光束
    var a = timer * 0.26;
    var bx = -90, bz = -12, L = 120;
    var beam = [[bx, bz],
                [bx + Math.cos(a - 0.045) * L, bz + Math.sin(a - 0.045) * L],
                [bx + Math.cos(a + 0.045) * L, bz + Math.sin(a + 0.045) * L]];
    wp(ctx, beam, RF.rgba(C.red, 0.09));
    wline(ctx, beam[0], beam[1], RF.rgba(C.red, 0.35), 1);
    wline(ctx, beam[0], beam[2], RF.rgba(C.red, 0.35), 1);
    // 中心红星脉冲
    var pr = 3 + Math.sin(timer * 1.9) * 0.7;
    wp(ctx, star(0, 0, pr), RF.rgba(C.gold, 0.85));
    ctx.restore();
  }

  // 主入口
  function draw(ctx, build, timer) {
    var t = RF.S.t;
    var flat = fade(t, 0.02, 0.62);       // 平面构图逐渐"折起"并让位
    var typeA = fade(t, 0.0, 0.28) * build.type;
    ctx.save();
    // 纸底
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, RF.S.W, RF.S.H);
    var pt = ctx.createPattern(getNoise(), 'repeat');
    ctx.globalAlpha = 0.5; ctx.fillStyle = pt; ctx.fillRect(0, 0, RF.S.W, RF.S.H);
    ctx.globalAlpha = 1;

    drawGrid(ctx, build.grid, timer, flat);
    drawRings(ctx, build.rings, flat);
    drawOrbit(ctx, build.orbit, flat, timer);
    drawWedge(ctx, build.wedge, flat, timer);
    drawSlab(ctx, build.wedge, flat);
    if (build.orbit > 0.2) drawAmbient(ctx, flat * ease(build.orbit), timer);

    var alpha = flat;
    RF.ITEMS.slice().sort(function (a, b) { return a.layer - b.layer; }).forEach(function (it) {
      var rev = build.itemReveal[it.id] || 0;
      drawSymbol(ctx, it, rev, alpha);
    });
    drawTypography(ctx, 1, typeA, timer, build.done);
    ctx.restore();
    return flat;
  }

  RF.render2d = { draw: draw, wp: wp, circle: circle, ringPts: ringPts, star: star,
                  wline: wline, screenText: screenText, FONT: FONT, COND: COND, MONO: MONO, ease: ease };
}
