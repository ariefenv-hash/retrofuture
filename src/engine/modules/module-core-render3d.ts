/* GENERATED — 由 scripts/port-engine.mjs 从 legacy/js/core/render3d.js 机械转换。
 * 函数体逐字保留（几何 / 时间轴 / 动画取值零改写）；仅 IIFE 包装换成 ESM install(RF)。
 * 不要手改本文件，改 legacy 后重跑生成器。 */
// @ts-nocheck
/* ============================================================
   render3d.js — 体积视角
   不是俯视图的拉伸：每一件物品在三维里都有独立的构造细节，
   地面、环、楔、轨道全部重新建模，色彩沿用同一调色板只改明度。
   ============================================================ */
export function install(RF: any) {
  'use strict';
  var C = RF.C, B = RF.BLUEPRINT, P = RF.project, poly = RF.poly, fillPoly = RF.fillPoly;
  var R2 = null;
  var FONT = '"Unbounded","Huiwen-HKHei",sans-serif';

  var faces = [];
  function add(world, color, stroke, lw, bias, alpha) {
    var p = poly(world);
    var d = 0; for (var i = 0; i < p.length; i++) d += p[i].depth;
    d = d / p.length + (bias || 0);
    faces.push({ p: p, d: d, color: color, stroke: stroke, lw: lw || 0.8, a: alpha === undefined ? 1 : alpha, kind: 'poly' });
  }
  function ln(a, b, color, lw, alpha, dash) {
    var pa = P(a[0], a[1], a[2]), pb = P(b[0], b[1], b[2]);
    faces.push({ p: [pa, pb], d: (pa.depth + pb.depth) / 2 - 0.8,
                 color: color, lw: lw || 1, a: alpha === undefined ? 1 : alpha, kind: 'line', dash: dash });
  }
  function lerp3(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  function quadPoint(q, u, v) {
    return lerp3(lerp3(q[0], q[1], u), lerp3(q[3], q[2], u), v);
  }
  function wpoly(pts, y, color, stroke, lw, bias, alpha) {
    add(pts.map(function (p) { return [p[0], y, p[1]]; }), color, stroke, lw, bias, alpha);
  }
  function ring(cx, cz, r1, r2, y0, y1, color, n, from, to, stroke) {
    n = n || 48; from = from || 0; to = to === undefined ? Math.PI * 2 : to;
    for (var i = 0; i < n; i++) {
      var a0 = from + (to - from) * i / n, a1 = from + (to - from) * (i + 1) / n;
      var p = [
        [cx + Math.cos(a0) * r1, y0, cz + Math.sin(a0) * r1],
        [cx + Math.cos(a1) * r1, y0, cz + Math.sin(a1) * r1],
        [cx + Math.cos(a1) * r2, y0, cz + Math.sin(a1) * r2],
        [cx + Math.cos(a0) * r2, y0, cz + Math.sin(a0) * r2]
      ];
      add(p, color, stroke, 0.6, -0.2);
      if (y1 - y0 > 2.6) {
        // 外侧立面（薄环不画立面，省下大量不可见笔触）
        add([
          [cx + Math.cos(a0) * r2, y0, cz + Math.sin(a0) * r2],
          [cx + Math.cos(a1) * r2, y0, cz + Math.sin(a1) * r2],
          [cx + Math.cos(a1) * r2, y1, cz + Math.sin(a1) * r2],
          [cx + Math.cos(a0) * r2, y1, cz + Math.sin(a0) * r2]
        ], RF.shade(C.concrete, 0.74), stroke, 0.6, -0.1);
      }
    }
  }
  function prism(cx, cz, w, d, y0, y1, rot, top, front, side, stroke, topInset) {
    var c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    function T(dx, dz) { return [cx + dx * c - dz * s, cz + dx * s + dz * c]; }
    var hw = w / 2, hd = d / 2;
    var q = [T(-hw, -hd), T(hw, -hd), T(hw, hd), T(-hw, hd)];
    var insets = topInset || 0;
    var qt = [T(-hw + insets, -hd + insets), T(hw - insets, -hd + insets),
              T(hw - insets, hd - insets), T(-hw + insets, hd - insets)];
    var bot = q.map(function (p) { return [p[0], y0, p[1]]; });
    var tp = qt.map(function (p) { return [p[0], y1, p[1]]; });
    for (var i = 0; i < 4; i++) {
      var j = (i + 1) % 4;
      add([bot[i], bot[j], tp[j], tp[i]], (i === 0 || i === 3) ? side : front, stroke, 0.8, -0.15);
    }
    add(tp, top, stroke, 0.8, -0.6);
    return { bot: bot, top: tp, q: q };
  }
  function box(it, y0, y1, k, inset) {
    k = k || 1;
    return prism(it.x, it.z, it.w, it.d, y0, y1, it.rot,
      RF.shade(it.color, 1.06 * k), RF.shade(it.color, 0.80 * k),
      RF.shade(it.color, 0.62 * k), RF.rgba(C.ink, 0.32), inset || 0);
  }
  function cylinder(cx, cz, r, y0, y1, color, n, topColor) {
    n = n || 12;
    for (var i = 0; i < n; i++) {
      var a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
      add([
        [cx + Math.cos(a0) * r, y0, cz + Math.sin(a0) * r],
        [cx + Math.cos(a1) * r, y0, cz + Math.sin(a1) * r],
        [cx + Math.cos(a1) * r, y1, cz + Math.sin(a1) * r],
        [cx + Math.cos(a0) * r, y1, cz + Math.sin(a0) * r]
      ], RF.shade(color, 0.66 + 0.32 * (0.5 + 0.5 * Math.cos((a0 + a1) / 2 - 0.9))), RF.rgba(C.ink, 0.22), 0.6, -0.1);
    }
    var tp = [];
    for (var j = 0; j < n; j++) { var a = j / n * Math.PI * 2; tp.push([cx + Math.cos(a) * r, y1, cz + Math.sin(a) * r]); }
    add(tp, topColor || RF.shade(color, 1.08), RF.rgba(C.ink, 0.3), 0.8, -0.5);
  }
  function starPrism(cx, cz, r, y0, y1, color) {
    var pts = R2.star(cx, cz, r);
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length];
      add([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]],
          RF.shade(color, 0.7), RF.rgba(C.ink, 0.3), 0.6);
    }
    add(pts.map(function (p) { return [p[0], y1, p[1]]; }), RF.shade(color, 1.12), RF.rgba(C.ink, 0.3), 0.8);
  }

  // ——— 地面与地面构图（与平面图严格同位、同色） ———
  function ground(timer) {
    var e = B.extent * 1.42;
    add([[-e, 0, -e], [e, 0, -e], [e, 0, e], [-e, 0, e]], C.paper, null, 0, 40);
    // 地面刻槽网格
    for (var g = -B.extent; g <= B.extent; g += B.gridStep) {
      var major = (Math.round((g + B.extent) / B.gridStep) % 4 === 0);
      ln([g, 0.02, -B.extent], [g, 0.02, B.extent], major ? RF.rgba(C.ink, 0.22) : RF.rgba(C.line, 0.75), major ? 1.4 : 0.8);
      ln([-B.extent, 0.02, g], [B.extent, 0.02, g], major ? RF.rgba(C.ink, 0.22) : RF.rgba(C.line, 0.75), major ? 1.4 : 0.8);
    }
    // 边缘矮墙（把蓝图"托"成一块实体场地）
    var ee = B.extent * 1.42;
    prism(0, -ee, ee * 2, 3, 0, 3.5, 0, RF.shade(C.concrete, 1.02), RF.shade(C.concrete, 0.8), RF.shade(C.concrete, 0.6), RF.rgba(C.ink, 0.3));
    prism(0, ee, ee * 2, 3, 0, 3.5, 0, RF.shade(C.concrete, 1.02), RF.shade(C.concrete, 0.8), RF.shade(C.concrete, 0.6), RF.rgba(C.ink, 0.3));
    prism(-ee, 0, 3, ee * 2, 0, 3.5, 0, RF.shade(C.concrete, 1.02), RF.shade(C.concrete, 0.8), RF.shade(C.concrete, 0.6), RF.rgba(C.ink, 0.3));
    prism(ee, 0, 3, ee * 2, 0, 3.5, 0, RF.shade(C.concrete, 1.02), RF.shade(C.concrete, 0.8), RF.shade(C.concrete, 0.6), RF.rgba(C.ink, 0.3));

    // 同心广场 → 有厚度的台阶环
    B.rings.forEach(function (r, i) {
      ring(0, 0, r, r + (i === 2 ? 5 : 1.2), 0, i === 2 ? 3.2 : 1.6,
           i === 2 ? C.red : (i === 1 ? C.ink : C.grey), 40);
    });
    for (var k = 0; k < 32; k++) {
      var a = k / 32 * Math.PI * 2;
      ln([Math.cos(a) * 43, 0.06, Math.sin(a) * 43],
         [Math.cos(a) * (k % 4 === 0 ? 50 : 46.5), 0.06, Math.sin(a) * (k % 4 === 0 ? 50 : 46.5)],
         k % 4 === 0 ? C.red : C.ink, k % 4 === 0 ? 2.2 : 1);
    }
    starPrism(0, 0, 3.4, 3.3, 3.8, C.gold);

    // 红色楔形 → 由外向内下扎的倾斜红墙：外侧高、尖端低，斜面带肋
    var w = B.wedge;
    function wy(p) { return 2 + Math.abs(p[0]) / 112 * 11; }
    var top = w.map(function (p) { return [p[0], wy(p), p[1]]; });
    for (var s = 0; s < w.length; s++) {
      var a0 = w[s], a1 = w[(s + 1) % w.length];
      add([[a0[0], 0, a0[1]], [a1[0], 0, a1[1]], top[(s + 1) % 4], top[s]],
          RF.shade(C.red, s % 2 ? 0.78 : 0.66), RF.rgba(C.ink, 0.3), 0.9, 0.4);
      // 侧面竖向分缝
      var n = 7;
      for (var q = 1; q < n; q++) {
        var tt = q / n;
        ln([a0[0] + (a1[0] - a0[0]) * tt, 0.1, a0[1] + (a1[1] - a0[1]) * tt],
           [a0[0] + (a1[0] - a0[0]) * tt, wy(a0) + (wy(a1) - wy(a0)) * tt, a0[1] + (a1[1] - a0[1]) * tt],
           RF.rgba(C.ink, 0.32), 1);
      }
    }
    add(top, RF.shade(C.red, 0.94), RF.rgba(C.ink, 0.35), 1, -0.5);
    // 斜面横向肋：把平面楔形的"冲击线"翻译成立体构造
    for (var rib = 1; rib < 14; rib++) {
      var u = rib / 14;
      var pU = [w[0][0] + (w[1][0] - w[0][0]) * u, wy(w[0]) + (wy(w[1]) - wy(w[0])) * u + 0.08, w[0][1] + (w[1][1] - w[0][1]) * u];
      var pD = [w[3][0] + (w[2][0] - w[3][0]) * u, wy(w[3]) + (wy(w[2]) - wy(w[3])) * u + 0.08, w[3][1] + (w[2][1] - w[3][1]) * u];
      ln(pU, pD, rib % 4 === 0 ? RF.shade(C.red, 1.16) : RF.rgba(C.ink, 0.30), rib % 4 === 0 ? 2.6 : 1);
    }
    // 白圆与红星贴合斜面（与平面图同位）
    var cy = wy([-72, -46]);
    cylinder(-72, -46, 10.5, cy, cy + 0.5, C.white, 24, C.white);
    starPrism(-72, -46, 5, cy + 0.5, cy + 1.3, C.red);

    // 斜置黑条 → 倾斜纪念墙
    var sl = B.slab;
    for (var m = 0; m < sl.length; m++) {
      var b0 = sl[m], b1 = sl[(m + 1) % sl.length];
      add([[b0[0], 0, b0[1]], [b1[0], 0, b1[1]], [b1[0], 8, b1[1]], [b0[0], 12, b0[1]]],
          RF.shade(C.ink, m % 2 ? 0.9 : 1.1), RF.rgba(C.paper, 0.22), 0.8, -0.3);
    }
    add(sl.map(function (p, i) { return [p[0], i < 2 ? 8 : 12, p[1]]; }), RF.shade(C.ink, 1.16), null, 0, -0.5);

    // 轨道环 → 高架梁 + 立柱
    var R = B.orbit, N = 48;
    ring(0, 0, R - 3, R + 3, 9, 11.2, C.concrete, N);
    for (var j = 0; j < N; j++) {
      var aj = j / N * Math.PI * 2;
      var col = j % 5 === 0 ? C.red : C.grey;
      prism(Math.cos(aj) * R, Math.sin(aj) * R, 2.2, 2.2, 0, 9, aj,
            RF.shade(col, 1.04), RF.shade(col, 0.8), RF.shade(col, 0.6), RF.rgba(C.ink, 0.25));
      if (j % 5 === 0) {
        add([[Math.cos(aj) * (R - 3), 11.25, Math.sin(aj) * (R - 3)],
             [Math.cos(aj) * (R + 3), 11.25, Math.sin(aj) * (R + 3)],
             [Math.cos(aj + 0.02) * (R + 3), 11.25, Math.sin(aj + 0.02) * (R + 3)],
             [Math.cos(aj + 0.02) * (R - 3), 11.25, Math.sin(aj + 0.02) * (R - 3)]], C.red);
      }
    }
    // 中心十字轴线（嵌条）
    ln([-58, 0.05, 0], [58, 0.05, 0], RF.rgba(C.ink, 0.4), 1, 1, [7, 5]);
    ln([0, 0.05, -58], [0, 0.05, 58], RF.rgba(C.ink, 0.4), 1, 1, [7, 5]);
  }

  // ——— 每件物品独立的三维构造 ———
  function detail(it, timer) {
    var x = it.x, z = it.z, h = it.h, c = Math.cos(it.rot || 0), s = Math.sin(it.rot || 0);
    function T(dx, dz) { return [x + dx * c - dz * s, z + dx * s + dz * c]; }
    var hw = it.w / 2, hd = it.d / 2;
    var sel = RF.selected === it.id;
    var stroke = sel ? C.gold : RF.rgba(C.ink, 0.32);
    var slw = sel ? 2.4 : 0.8;

    switch (it.detail) {
      case 'spiral': {
        cylinder(x, z, 7, 0, 4, C.ink, 16, C.ink2);
        for (var lv = 0; lv < 5; lv++) {
          var y0 = 4 + lv * 9.4, r0 = 7.6 - lv * 0.9;
          cylinder(x, z, r0, y0, y0 + 8.6, C.ink2, 12, RF.shade(C.ink, 1.2));
          ring(x, z, r0 - 1.4, r0, y0 + 8.4, y0 + 9.2, C.gold, 12);
          // 螺旋斜撑
          var a0 = lv * 0.9, a1 = a0 + 2.1;
          ln([x + Math.cos(a0) * r0, y0, z + Math.sin(a0) * r0],
             [x + Math.cos(a1) * (r0 - 1), y0 + 8.6, z + Math.sin(a1) * (r0 - 1)], C.red, 1.8);
          ln([x + Math.cos(a0 + Math.PI) * r0, y0, z + Math.sin(a0 + Math.PI) * r0],
             [x + Math.cos(a1 + Math.PI) * (r0 - 1), y0 + 8.6, z + Math.sin(a1 + Math.PI) * (r0 - 1)], C.red, 1.8);
        }
        // 三只悬挂会议体
        prism(x + 3, z, 3.4, 3.4, 18, 21.5, 0.3, C.white, RF.shade(C.white, 0.8), RF.shade(C.white, 0.6), stroke);
        prism(x - 3.4, z + 1.8, 3, 3, 30, 33.4, -0.4, C.red, RF.shade(C.red, 0.8), RF.shade(C.red, 0.6), stroke);
        cylinder(x, z - 2.6, 1.9, 41, 45, C.gold, 10);
        starPrism(x, z, 3.2, h - 3, h, C.red);
        break;
      }
      case 'obelisk':
        box(it, 0, h * 0.92, 1, 2.2);
        starPrism(x, z, hw * 0.62, h * 0.92, h, C.gold);
        for (var o = 1; o < 5; o++) ln([x - hw * 0.9, o * h * 0.18, z - hd * 0.9], [x + hw * 0.9, o * h * 0.18, z - hd * 0.9], RF.rgba(C.ink, 0.3), 0.8);
        break;
      case 'gear': {
        for (var g = 0; g < 12; g++) {
          var ag = g / 12 * Math.PI * 2 + timer * 0.03;
          prism(x + Math.cos(ag) * 11.4, z + Math.sin(ag) * 11.4, 3.6, 3.6, 0, 9, ag,
                RF.shade(C.gold, 1.06), RF.shade(C.gold, 0.8), RF.shade(C.gold, 0.6), stroke);
        }
        ring(x, z, 7, 10, 0, 9, C.gold, 24);
        ring(x, z, 5.6, 7, 9, 9.8, C.ink, 20);
        cylinder(x, z, 2, 9.8, 11.4, C.red, 10);
        break;
      }
      case 'steps': {
        for (var st = 0; st < 6; st++) {
          var d0 = it.d - st * (it.d / 7);
          prism(x, z + st * 0.9, it.w - st * 3, d0, 0, (st + 1) * h / 6, 0,
                RF.shade(C.concrete, 1.02 + st * 0.012),
                RF.shade(C.concrete, 0.8), RF.shade(C.concrete, 0.62), stroke);
          var zz = z + st * 0.9 - d0 / 2;
          ln([x - (it.w - st * 3) / 2, (st + 1) * h / 6 + 0.05, zz],
             [x + (it.w - st * 3) / 2, (st + 1) * h / 6 + 0.05, zz], C.red, 1.6);
        }
        break;
      }
      case 'arch': {
        prism(x - hw + 4, z, 8, it.d, 0, h - 5, 0, RF.shade(C.concrete, 1.04), RF.shade(C.concrete, 0.8), RF.shade(C.concrete, 0.62), stroke);
        prism(x + hw - 4, z, 8, it.d, 0, h - 5, 0, RF.shade(C.concrete, 1.04), RF.shade(C.concrete, 0.8), RF.shade(C.concrete, 0.62), stroke);
        prism(x, z, it.w, it.d * 0.7, h - 5, h, 0, RF.shade(C.concrete, 1.08), RF.shade(C.concrete, 0.78), RF.shade(C.concrete, 0.6), stroke);
        for (var rb = 0; rb < 7; rb++) {
          var rx = x - hw + 2 + rb * (it.w - 4) / 6;
          ln([rx, h - 5.1, z - it.d * 0.35], [rx, h - 5.1, z + it.d * 0.35], C.ink, 1);
        }
        wpoly(R2.star(x, z, 3), h + 0.05, C.red);
        break;
      }
      case 'windows': {
        var b = box(it, 0, h, 1);
        // 立面窗格阵列：在四个侧面上插值生成
        for (var side = 0; side < 4; side++) {
          var q = [b.bot[side], b.bot[(side + 1) % 4], b.top[(side + 1) % 4], b.top[side]];
          var cols = Math.max(4, Math.floor((side % 2 === 0 ? it.w : it.d) / 6.5));
          var rows = Math.max(2, Math.floor(h / 6));
          for (var rr = 0; rr < rows; rr++) for (var cc = 0; cc < cols; cc++) {
            var u0 = (cc + 0.22) / cols, u1 = (cc + 0.78) / cols;
            var v0 = (rr + 0.3) / rows, v1 = (rr + 0.72) / rows;
            add([quadPoint(q, u0, v0), quadPoint(q, u1, v0), quadPoint(q, u1, v1), quadPoint(q, u0, v1)],
                RF.shade(C.ink2, 0.9 + (cc % 3) * 0.06), null, 0, -1.2);
          }
          // 预制板分缝
          for (var fx = 1; fx < 4; fx++) ln(quadPoint(q, 0, fx / 4), quadPoint(q, 1, fx / 4), RF.rgba(C.ink, 0.28), 0.8);
        }
        // 屋顶设备层 + 阳台带
        prism(x, z, it.w * 0.28, it.d * 0.6, h, h + 2.6, 0, RF.shade(C.grey, 1.05), RF.shade(C.grey, 0.8), RF.shade(C.grey, 0.6), stroke);
        ln([x - hw, h * 0.42, z - hd - 0.1], [x + hw, h * 0.42, z - hd - 0.1], C.red, 1.6);
        if (it.id === 'A-03') prism(x + hw - 4, z, 8, it.d, 0, h + 3, 0, C.red, RF.shade(C.red, 0.8), RF.shade(C.red, 0.6), stroke);
        break;
      }
      case 'ring': {
        var N = 20;
        for (var k = 0; k < N; k++) {
          var a0 = k / N * Math.PI * 2, a1 = (k + 1) / N * Math.PI * 2;
          var r1 = hw * 0.66, r2 = hw;
          var seg = [
            [x + Math.cos(a0) * r1, 0, z + Math.sin(a0) * r1],
            [x + Math.cos(a1) * r1, 0, z + Math.sin(a1) * r1],
            [x + Math.cos(a1) * r2, h, z + Math.sin(a1) * r2],
            [x + Math.cos(a0) * r2, h, z + Math.sin(a0) * r2]
          ];
          add([seg[0], seg[1], seg[2], seg[3]].map(function (p, i) { return [p[0], i < 2 ? 0 : h, p[2]]; }),
              RF.shade(C.concrete, 1.05), stroke, 0.8);
          // 弧形外墙
          add([[x + Math.cos(a0) * r2, 0, z + Math.sin(a0) * r2],
               [x + Math.cos(a1) * r2, 0, z + Math.sin(a1) * r2],
               [x + Math.cos(a1) * r2, h, z + Math.sin(a1) * r2],
               [x + Math.cos(a0) * r2, h, z + Math.sin(a0) * r2]],
              RF.shade(C.concrete, 0.72 + 0.14 * Math.cos(a0)), stroke, 0.7);
          // 径向窗
          var mid = (a0 + a1) / 2;
          ln([x + Math.cos(mid) * r2, 3, z + Math.sin(mid) * r2],
             [x + Math.cos(mid) * r2, h - 2, z + Math.sin(mid) * r2], RF.rgba(C.ink, 0.55), 1.2);
        }
        ring(x, z, r1, r1 + 1.2, h, h + 1.2, C.gold, 28);
        break;
      }
      case 'bunker': {
        box(it, 0, h, 1, 1.5);
        prism(x, z - hd - 1, it.w * 0.4, 4, 0, 1.2, 0, RF.shade(C.ink, 1.1), RF.shade(C.ink, 0.8), RF.shade(C.ink, 0.6), stroke);
        [[-hw + 2, -hd + 2], [hw - 2, -hd + 2], [hw - 2, hd - 2], [-hw + 2, hd - 2]].forEach(function (o) {
          prism(x + o[0], z + o[1], 2.4, 2.4, h, h + 0.8, 0, C.red, RF.shade(C.red, 0.8), RF.shade(C.red, 0.6), stroke);
        });
        ln([x - hw + 3, h + 0.06, z], [x + hw - 3, h + 0.06, z], C.gold, 1.4);
        break;
      }
      case 'pylon': {
        for (var leg = 0; leg < 4; leg++) {
          var q = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]][leg];
          ln([x + q[0], 0, z + q[1]], [x + q[0] * 0.25, h, z + q[1] * 0.25], C.ink, 2.2);
        }
        for (var lv = 0; lv < 6; lv++) {
          var y = lv * h / 6, k = 1 - lv / 7.5, y2 = (lv + 1) * h / 6, k2 = 1 - (lv + 1) / 7.5;
          [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (sg, ii) {
            var nx = [[1, -1], [1, 1], [-1, 1], [-1, -1]][ii];
            ln([x + sg[0] * hw * k, y, z + sg[1] * hd * k], [x + nx[0] * hw * k2, y2, z + nx[1] * hd * k2], RF.rgba(C.ink, 0.75), 1.2);
            ln([x + sg[0] * hw * k, y, z + sg[1] * hd * k], [x + sg[0] * hw * k2, y2, z + sg[1] * hd * k2], C.ink, 1.6);
          });
        }
        prism(x, z, hw * 3.4, 1.6, h - 3, h - 1.6, 0, RF.shade(C.ink, 1.1), RF.shade(C.ink, 0.8), RF.shade(C.ink, 0.6), stroke);
        cylinder(x, z, 1.6, h - 1, h + 1.4, C.red, 8);
        break;
      }
      case 'launchpad': {
        box(it, 0, h, 1);
        // 导流槽十字
        wpoly([[x - hw, z - 2], [x + hw, z - 2], [x + hw, z + 2], [x - hw, z + 2]], h + 0.04, C.ink2);
        wpoly([[x - 2, z - hd], [x + 2, z - hd], [x + 2, z + hd], [x - 2, z + hd]], h + 0.05, C.ink2);
        ring(x, z, 6, 9, h + 0.05, h + 0.9, C.red, 24);
        [[-11, -11], [11, -11], [11, 11], [-11, 11]].forEach(function (o, ii) {
          prism(x + o[0], z + o[1], 2.4, 2.4, h, h + 12 + ii, 0,
                RF.shade(C.grey, 1.05), RF.shade(C.grey, 0.8), RF.shade(C.grey, 0.6), stroke);
          cylinder(x + o[0], z + o[1], 1.4, h + 12 + ii, h + 13.4 + ii, C.gold, 8);
        });
        ring(x, z, 13, 14.4, h + 6, h + 7, C.gold, 28);
        break;
      }
      case 'rocket': {
        var base = 7;
        cylinder(x, z, 3.3, base, base + 42, C.white, 14);
        [base + 6, base + 20, base + 34].forEach(function (y) {
          cylinder(x, z, 3.45, y, y + 1.8, C.red, 14);
        });
        // 锥头
        add([[x - 3.3, base + 42, z], [x + 3.3, base + 42, z], [x, base + 50, z]], RF.shade(C.white, 1.06));
        cylinder(x, z, 3.6, base, base + 2, C.grey, 14);
        for (var fi = 0; fi < 4; fi++) {
          var af = fi / 4 * Math.PI * 2;
          add([[x + Math.cos(af) * 3.2, base, z + Math.sin(af) * 3.2],
               [x + Math.cos(af) * 6.6, base, z + Math.sin(af) * 6.6],
               [x + Math.cos(af) * 5.2, base + 7, z + Math.sin(af) * 5.2],
               [x + Math.cos(af) * 3.2, base + 7, z + Math.sin(af) * 3.2]], C.red, stroke, 0.8);
        }
        starPrism(x, z, 1.5, base + 50, base + 51, C.red);
        break;
      }
      case 'sphere': {
        var NL = 12, NB = 6, r = hw;
        for (var bi = 0; bi < NB; bi++) {
          var t0 = bi / NB * Math.PI, t1 = (bi + 1) / NB * Math.PI;
          for (var li = 0; li < NL; li++) {
            var a0 = li / NL * Math.PI * 2, a1 = (li + 1) / NL * Math.PI * 2;
            function sp(t, a) { return [x + Math.sin(t) * Math.cos(a) * r, h / 2 + Math.cos(t) * r * 0.94 + 1.2, z + Math.sin(t) * Math.sin(a) * r]; }
            add([sp(t0, a0), sp(t0, a1), sp(t1, a1), sp(t1, a0)],
                RF.shade(C.gold, 0.72 + 0.42 * Math.sin(t0) * (0.6 + 0.4 * Math.cos(a0 - 0.9))),
                RF.rgba(C.ink, 0.22), 0.6, -0.2);
          }
        }
        cylinder(x, z, r * 0.94, 0, 1.2, C.ink, 12);
        ring(x, z, r * 0.94, r, h / 2 + 1.0, h / 2 + 2.2, C.red, 24);
        break;
      }
      case 'chimney': {
        [[-3.5, -3], [3.5, -3], [0, 4]].forEach(function (o, ii) {
          var xx = x + o[0], zz = z + o[1];
          cylinder(xx, zz, 2.4, 0, h - ii * 3, C.ink2, 10);
          for (var bnd = 0; bnd < 4; bnd++) {
            var y = 5 + bnd * 6;
            cylinder(xx, zz, 2.5, y, y + 1.6, bnd % 2 ? C.white : C.red, 10);
          }
          // 几何烟粒
          for (var sm = 0; sm < 4; sm++) {
            var yy = h - ii * 3 + ((timer * 5 + sm * 4 + ii * 2) % 20);
            var ox = Math.sin(timer * 0.7 + sm) * (sm * 0.6);
            prism(xx + ox, zz, 1.5 + sm * 0.3, 1.5 + sm * 0.3, yy, yy + 1.3, 0,
                  RF.rgba(C.grey, 0.6), RF.rgba(C.grey, 0.5), RF.rgba(C.grey, 0.4), null);
          }
        });
        break;
      }
      case 'pipeline': {
        for (var p = 0; p < 2; p++) {
          var zz = z + (p ? 2 : -2);
          for (var seg = 0; seg < 16; seg++) {
            var x0 = x - hw + seg * it.w / 16, x1 = x - hw + (seg + 1) * it.w / 16;
            add([[x0, 4, zz - 1], [x1, 4, zz - 1], [x1, 6, zz - 1], [x0, 6, zz - 1]],
                RF.shade(C.red2, 0.8), null, 0, -0.2);
            add([[x0, 6, zz - 1], [x1, 6, zz - 1], [x1, 6, zz + 1], [x0, 6, zz + 1]],
                RF.shade(C.red2, 1.08), null, 0, -0.3);
          }
        }
        for (var sup = -hw + 3; sup < hw; sup += 10) {
          prism(x + sup, z, 1.4, it.d + 4, 0, 4, 0, RF.shade(C.ink, 1.1), RF.shade(C.ink, 0.8), RF.shade(C.ink, 0.6), stroke);
        }
        break;
      }
      case 'banner': {
        // 竖直牌面（x 方向宽，y 方向高）
        var y0 = 3, y1 = h;
        var qv = [
          [x - hw, y0, z], [x + hw, y0, z], [x + hw, y1, z], [x - hw, y1, z]
        ];
        add(qv, C.red, stroke, slw, -0.6);
        add([[x - hw, y0, z + 2], [x + hw, y0, z + 2], [x + hw, y1, z + 2], [x - hw, y1, z + 2]], RF.shade(C.red, 0.68), stroke, 0.8);
        // 牌面内框 + 文字条
        var inner = [
          [x - hw + 1.6, y0 + 2, z - 0.05], [x + hw - 1.6, y0 + 2, z - 0.05],
          [x + hw - 1.6, y1 - 2, z - 0.05], [x - hw + 1.6, y1 - 2, z - 0.05]
        ];
        for (var e = 0; e < 4; e++) ln(inner[e], inner[(e + 1) % 4], C.ink, 1.6);
        RF.faceTexts.push({ quad: inner, text: 'БУДУЩЕЕ', color: C.white, size: 4.6, align: 'center' });
        // 背部三角桁架
        for (var br = 0; br < 5; br++) {
          var bx = x - hw + br * it.w / 4;
          ln([bx, y0, z + 2], [bx + it.w / 8, y0, z + 9], C.ink, 1.4);
          ln([bx + it.w / 8, y0, z + 9], [bx + it.w / 4, y0, z + 2], C.ink, 1.4);
          ln([bx, y0, z + 2], [bx, y1 * 0.8, z + 2], RF.rgba(C.ink, 0.6), 1.4);
        }
        // 支座与检修梯
        prism(x - hw + 4, z + 1, 3, 5, 0, y0, 0, C.ink2, RF.shade(C.ink2, 0.8), RF.shade(C.ink2, 0.6), stroke);
        prism(x + hw - 4, z + 1, 3, 5, 0, y0, 0, C.ink2, RF.shade(C.ink2, 0.8), RF.shade(C.ink2, 0.6), stroke);
        for (var lad = 0; lad < 14; lad++) ln([x + hw - 1, lad * h / 14, z - 0.1], [x + hw - 1 + 1.6, lad * h / 14, z - 0.1], C.gold, 1);
        cylinder(x - hw + 3, z - 2, 1.4, h + 1, h + 2.6, C.gold, 8);
        cylinder(x + hw - 3, z - 2, 1.4, h + 1, h + 2.6, C.gold, 8);
        break;
      }
      case 'poster': {
        for (var po = 0; po < 6; po++) {
          var px = x - hw + (po + 0.5) * it.w / 6;
          var y0 = 1.5, y1 = h;
          add([[px - it.w / 12, y0, z], [px + it.w / 12, y0, z], [px + it.w / 12, y1, z], [px - it.w / 12, y1, z]],
              C.paper2, stroke, 0.8, -0.5);
          if (po % 2 === 0) {
            add([[px - it.w / 12 + 0.6, y1 - 6, z - 0.05], [px + it.w / 12 - 0.6, y1 - 6, z - 0.05],
                 [px + it.w / 12 - 0.6, y1 - 0.6, z - 0.05], [px - it.w / 12 + 0.6, y1 - 0.6, z - 0.05]], C.red);
          } else {
            ln([px - it.w / 12 + 0.6, y0 + 1, z - 0.05], [px + it.w / 12 - 0.6, y1 - 1, z - 0.05], C.gold, 2.4);
            ln([px + it.w / 12 - 0.6, y0 + 1, z - 0.05], [px - it.w / 12 + 0.6, y1 - 1, z - 0.05], C.ink, 1.2);
          }
          prism(px, z, it.w / 6 - 0.4, it.d, 0, y0, 0, C.grey, RF.shade(C.grey, 0.8), RF.shade(C.grey, 0.6), stroke);
        }
        break;
      }
      case 'wheat': {
        box(it, 0, 2, 1);
        add([[x - hw, 2, z], [x + hw, 2, z], [x + hw, h, z], [x - hw, h, z]], C.gold, stroke, slw, -0.6);
        for (var wh = 0; wh < 9; wh++) {
          var wx = x - hw + 2 + wh * (it.w - 4) / 8;
          for (var gr = 0; gr < 5; gr++) {
            var yy = 3 + gr * 2;
            ln([wx, yy, z - 0.1], [wx + 1.4, yy + 1.2, z - 0.1], C.ink, 1.1);
            ln([wx + 1.4, yy, z - 0.1], [wx, yy + 1.2, z - 0.1], RF.rgba(C.ink, 0.6), 0.8);
          }
        }
        starPrism(x, z, 3, h, h + 1.2, C.red);
        break;
      }
      case 'emblem': {
        box(it, 0, 2, 1);
        ring(x, z, hw * 0.7, hw * 0.8, 2, 2.4, C.gold, 24);
        starPrism(x, z, hw * 0.55, 2, 2.5, C.gold);
        break;
      }
      case 'marker': {
        box(it, 0, h, 1, 0.8);
        prism(x, z, it.w + 1.2, it.d + 1.2, h, h + 1.4, 0, C.gold, RF.shade(C.gold, 0.8), RF.shade(C.gold, 0.6), stroke);
        RF.faceTexts.push({ point: [x, h * 0.55, z - hd - 0.1], text: '07', color: C.gold, size: 6 });
        break;
      }
      case 'satellite': {
        var yy = h;
        cylinder(x, z, 2.4, yy, yy + 3.2, C.gold, 10);
        for (var wg = 0; wg < 2; wg++) {
          var sg = wg ? 1 : -1;
          prism(x + sg * 4.2, z, 4.6, 0.4, yy + 1, yy + 2.6, it.rot, C.ink2, RF.shade(C.ink2, 0.8), RF.shade(C.ink2, 0.6), stroke);
          ln([x + sg * 1.6, yy + 1.8, z], [x + sg * 6.6, yy + 1.8, z], C.ink, 1.2);
        }
        ln([x, yy + 3.2, z], [x, yy + 5.4, z], C.ink, 1.2);
        // 地面影子（保持扁平）
        wpoly(R2.circle(x, z, 2.4), 0.08, RF.rgba(C.ink, 0.18));
        break;
      }
      case 'dirigible': {
        var y = h, N = 12;
        for (var i = 0; i < N; i++) {
          var u0 = i / N, u1 = (i + 1) / N;
          var r0 = Math.sin(u0 * Math.PI) * hd, r1 = Math.sin(u1 * Math.PI) * hd;
          var xa = x + (u0 - 0.5) * it.w, xb = x + (u1 - 0.5) * it.w;
          add([[xa, y - r0, z - r0], [xb, y - r1, z - r1], [xb, y + r1, z - r1], [xa, y + r0, z - r0]],
              RF.shade(C.paper2, 0.72), RF.rgba(C.ink, 0.18), 0.5, -0.2);
          add([[xa, y + r0, z - r0], [xb, y + r1, z - r1], [xb, y + r1, z + r1], [xa, y + r0, z + r0]],
              RF.shade(C.paper2, 1.08), RF.rgba(C.ink, 0.18), 0.5, -0.3);
          if (i === 5) add([[xa, y - r0, z - r0], [xb, y - r1, z - r1], [xb, y + r1, z - r1], [xa, y + r0, z - r0]], C.red);
        }
        prism(x, z, 5, 3, y - hd - 3, y - hd - 0.6, 0, C.ink2, RF.shade(C.ink2, 0.8), RF.shade(C.ink2, 0.6), stroke);
        prism(x - it.w / 2 - 1.4, z, 3, 6, y - 2, y + 2, 0, C.red, RF.shade(C.red, 0.8), RF.shade(C.red, 0.6), stroke);
        wpoly(R2.circle(x, z, hd * 1.4), 0.08, RF.rgba(C.ink, 0.12));
        break;
      }
      case 'beacon': {
        cylinder(x, z, hw * 0.6, 0, h, C.ink, 10);
        cylinder(x, z, hw * 0.45, h, h + 2.4, C.gold, 10);
        var a = timer * 0.26;
        for (var beam = 0; beam < 2; beam++) {
          var aa = a + beam * Math.PI + 0.06;
          var L = 105;
          add([[x, h + 2, z],
               [x + Math.cos(aa - 0.05) * L, 1, z + Math.sin(aa - 0.05) * L],
               [x + Math.cos(aa + 0.05) * L, 1, z + Math.sin(aa + 0.05) * L],
               [x, h + 2.6, z]], RF.rgba(C.red, 0.10), RF.rgba(C.red, 0.25), 0.8, -3, 0.8);
        }
        break;
      }
      case 'train': {
        var yb = 11.3;
        for (var tr = 0; tr < 3; tr++) {
          var off = -hw + (tr + 0.5) * it.w / 3;
          var cx = x + Math.cos(it.rot) * off, cz = z + Math.sin(it.rot) * off;
          prism(cx, cz, it.w / 3 - 0.6, it.d, yb, yb + 5.4, it.rot,
                C.red, RF.shade(C.red, 0.8), RF.shade(C.red, 0.6), stroke);
          prism(cx, cz, it.w / 3 - 1.8, 0.6, yb + 5.4, yb + 6.2, it.rot, C.gold, C.gold, C.gold, stroke);
        }
        break;
      }
      default: box(it, 0, h, 1);
    }
    // 选中物：地面高亮框
    if (sel) {
      var cor = RF.corners(it, 0.1);
      for (var ci = 0; ci < 4; ci++) ln(cor[ci], cor[(ci + 1) % 4], C.gold, 2.2);
    }
  }

  // 牌面文字：仿射贴合投影四边形
  function drawFaceText(ctx, f) {
    if (f.quad) {
      var q = poly(f.quad), a = q[3], b = q[2], d = q[0];
      var ux = b.x - a.x, uy = b.y - a.y;
      var vx = d.x - a.x, vy = d.y - a.y;
      var len = Math.sqrt(ux * ux + uy * uy), hgt = Math.sqrt(vx * vx + vy * vy);
      if (len < 4 || hgt < 4) return;
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(Math.atan2(uy, ux));
      ctx.font = '900 ' + Math.max(10, hgt * .58) + 'px ' + FONT;
      ctx.fillStyle = f.color;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(f.text, len / 2, hgt / 2);
      ctx.restore();
    } else {
      var p = P(f.point[0], f.point[1], f.point[2]);
      ctx.save();
      ctx.font = '900 ' + Math.max(9, f.size * RF.S.unit) + 'px ' + FONT;
      ctx.fillStyle = f.color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(f.text, p.x, p.y);
      ctx.restore();
    }
  }

  function draw(ctx, timer, alpha) {
    R2 = RF.render2d;
    faces = [];
    RF.faceTexts = [];
    ctx.save();
    ctx.globalAlpha = alpha;
    ground(timer);
    // 远→近
    var sorted = RF.ITEMS.slice().sort(function (a, b) {
      return P(b.x, 0, b.z).depth - P(a.x, 0, a.z).depth;
    });
    sorted.forEach(function (it) { detail(it, timer); });
    // 剔除完全落在视口外的笔触
    var vis = [], W = RF.S.W + 40, H = RF.S.H + 40;
    for (var v = 0; v < faces.length; v++) {
      var f0 = faces[v], x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (var q = 0; q < f0.p.length; q++) {
        var pp = f0.p[q];
        x0 = Math.min(x0, pp.x); x1 = Math.max(x1, pp.x);
        y0 = Math.min(y0, pp.y); y1 = Math.max(y1, pp.y);
      }
      if (x1 < -40 || x0 > W || y1 < -40 || y0 > H) continue;
      vis.push(f0);
    }
    faces = vis;
    faces.sort(function (a, b) { return b.d - a.d; });
    var lastA = -1;
    for (var i = 0; i < faces.length; i++) {
      var f = faces[i];
      var na = alpha * f.a;
      if (Math.abs(na - lastA) > 0.002) { ctx.globalAlpha = na; lastA = na; }
      if (f.kind === 'line') {
        ctx.beginPath(); ctx.moveTo(f.p[0].x, f.p[0].y); ctx.lineTo(f.p[1].x, f.p[1].y);
        ctx.strokeStyle = f.color; ctx.lineWidth = f.lw;
        if (f.dash) ctx.setLineDash(f.dash); else ctx.setLineDash([]);
        ctx.stroke(); ctx.setLineDash([]);
      } else fillPoly(ctx, f.p, f.color, f.stroke, f.lw);
    }
    ctx.globalAlpha = alpha;
    RF.faceTexts.forEach(function (f) { drawFaceText(ctx, f); });
    ctx.restore();
    RF.render3d.faces = faces.length;
  }

  RF.render3d = { draw: draw };
}
