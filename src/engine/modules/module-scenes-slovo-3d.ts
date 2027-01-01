/* GENERATED — 由 scripts/port-engine.mjs 从 legacy/js/scenes/slovo-3d.js 机械转换。
 * 函数体逐字保留（几何 / 时间轴 / 动画取值零改写）；仅 IIFE 包装换成 ESM install(RF)。
 * 不要手改本文件，改 legacy 后重跑生成器。 */
// @ts-nocheck
/* ============================================================
   slovo-3d.js — «В БУДУЩЕЕ» 的体积视角
   同一组笔画构件在三维里长成真正的建筑群：
   竖笔→高塔、横笔→连廊板、斜笔→斜撑桁架；
   从高空仍可读出俄文，从低角度是一整排粗野主义楼群。
   ============================================================ */
export function install(RF: any) {
  'use strict';
  var C = RF.C, P = RF.project, poly = RF.poly, fillPoly = RF.fillPoly;
  var R2 = null, FONT = '"Unbounded","Huiwen-HKHei",sans-serif';
  var faces = [];

  function add(world, color, stroke, lw, bias, alpha) {
    var p = poly(world), d = 0;
    for (var i = 0; i < p.length; i++) d += p[i].depth;
    d = d / p.length + (bias || 0);
    faces.push({ p: p, d: d, color: color, stroke: stroke, lw: lw || .8,
                 a: alpha === undefined ? 1 : alpha, kind: 'poly' });
    return p;
  }
  function ln(a, b, color, lw, alpha, dash) {
    var pa = P(a[0], a[1], a[2]), pb = P(b[0], b[1], b[2]);
    faces.push({ p: [pa, pb], d: (pa.depth + pb.depth) / 2 - .8,
                 color: color, lw: lw || 1, a: alpha === undefined ? 1 : alpha,
                 kind: 'line', dash: dash });
  }
  function lerp3(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function quadPoint(q, u, v) { return lerp3(lerp3(q[0], q[1], u), lerp3(q[3], q[2], u), v); }
  function wpoly(pts, y, color, stroke, lw, bias, alpha) {
    return add(pts.map(function (p) { return [p[0], y, p[1]]; }), color, stroke, lw, bias, alpha);
  }
  function prism(cx, cz, w, d, y0, y1, rot, top, front, side, stroke) {
    var c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    function T(dx, dz) { return [cx + dx * c - dz * s, cz + dx * s + dz * c]; }
    var hw = w / 2, hd = d / 2;
    var q = [T(-hw, -hd), T(hw, -hd), T(hw, hd), T(-hw, hd)];
    var bot = q.map(function (p) { return [p[0], y0, p[1]]; });
    var tp = q.map(function (p) { return [p[0], y1, p[1]]; });
    for (var i = 0; i < 4; i++) {
      var j = (i + 1) % 4;
      add([bot[i], bot[j], tp[j], tp[i]], (i === 0 || i === 3) ? side : front, stroke, .8, -.15);
    }
    add(tp, top, stroke, .8, -.6);
    return { bot: bot, top: tp, q: q };
  }
  function cylinder(cx, cz, r0, y0, y1, color, n, topColor, r1) {
    n = n || 12; r1 = r1 === undefined ? r0 : r1;
    for (var i = 0; i < n; i++) {
      var a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
      add([[cx + Math.cos(a0) * r0, y0, cz + Math.sin(a0) * r0],
           [cx + Math.cos(a1) * r0, y0, cz + Math.sin(a1) * r0],
           [cx + Math.cos(a1) * r1, y1, cz + Math.sin(a1) * r1],
           [cx + Math.cos(a0) * r1, y1, cz + Math.sin(a0) * r1]],
          RF.shade(color, .66 + .32 * (.5 + .5 * Math.cos((a0 + a1) / 2 - .9))),
          RF.rgba(C.ink, .22), .6, -.1);
    }
    var tp = [];
    for (var j = 0; j < n; j++) { var a = j / n * Math.PI * 2; tp.push([cx + Math.cos(a) * r1, y1, cz + Math.sin(a) * r1]); }
    add(tp, topColor || RF.shade(color, 1.08), RF.rgba(C.ink, .3), .8, -.5);
  }
  function ring(cx, cz, r1, r2, y0, y1, color, n, from, to) {
    n = n || 40; from = from || 0; to = to === undefined ? Math.PI * 2 : to;
    for (var i = 0; i < n; i++) {
      var a0 = from + (to - from) * i / n, a1 = from + (to - from) * (i + 1) / n;
      add([[cx + Math.cos(a0) * r1, y0, cz + Math.sin(a0) * r1],
           [cx + Math.cos(a1) * r1, y0, cz + Math.sin(a1) * r1],
           [cx + Math.cos(a1) * r2, y0, cz + Math.sin(a1) * r2],
           [cx + Math.cos(a0) * r2, y0, cz + Math.sin(a0) * r2]], color, null, 0, -.2);
      if (y1 - y0 > 2.6) add([
        [cx + Math.cos(a0) * r2, y0, cz + Math.sin(a0) * r2],
        [cx + Math.cos(a1) * r2, y0, cz + Math.sin(a1) * r2],
        [cx + Math.cos(a1) * r2, y1, cz + Math.sin(a1) * r2],
        [cx + Math.cos(a0) * r2, y1, cz + Math.sin(a0) * r2]
      ], RF.shade(C.concrete, .74), null, .6, -.1);
    }
  }
  function starPrism(cx, cz, r, y0, y1, color) {
    var pts = R2.star(cx, cz, r);
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length];
      add([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]],
          RF.shade(color, .7), RF.rgba(C.ink, .3), .6);
    }
    add(pts.map(function (p) { return [p[0], y1, p[1]]; }), RF.shade(color, 1.12), RF.rgba(C.ink, .3), .8);
  }

  // —— 地面：与平面构图严格同位同色 ——
  function ground(timer) {
    var e = 116, step = 14.5;
    add([[-e * 1.42, 0, -e * 1.42], [e * 1.42, 0, -e * 1.42],
         [e * 1.42, 0, e * 1.42], [-e * 1.42, 0, e * 1.42]], C.paper, null, 0, 40);
    for (var g = -e; g <= e; g += step) {
      var major = Math.round((g + e) / step) % 4 === 0;
      ln([g, .02, -e], [g, .02, e], major ? RF.rgba(C.ink, .2) : RF.rgba(C.line, .75), major ? 1.4 : .8);
      ln([-e, .02, g], [e, .02, g], major ? RF.rgba(C.ink, .2) : RF.rgba(C.line, .75), major ? 1.4 : .8);
    }
    // 边缘矮墙
    var ee = e * 1.42;
    [[0, -ee, ee * 2, 3], [0, ee, ee * 2, 3], [-ee, 0, 3, ee * 2], [ee, 0, 3, ee * 2]].forEach(function (o) {
      prism(o[0], o[1], o[2], o[3], 0, 3.5, 0, RF.shade(C.concrete, 1.02),
            RF.shade(C.concrete, .8), RF.shade(C.concrete, .6), RF.rgba(C.ink, .3));
    });
    // 36 道放射线 → 地面嵌条
    for (var i = 0; i < 36; i++) {
      var a = i / 36 * Math.PI * 2, r1 = 30, r2 = i % 3 === 0 ? 112 : (i % 2 ? 72 : 90);
      ln([Math.cos(a) * r1, .06, Math.sin(a) * r1], [Math.cos(a) * r2, .06, Math.sin(a) * r2],
         i % 6 === 0 ? C.red : (i % 2 ? RF.rgba(C.ink, .2) : RF.rgba(C.gold, .65)), i % 6 === 0 ? 2.2 : .9);
    }
    [52, 62, 72].forEach(function (rr, k) {
      ring(0, 0, rr, rr + (k === 2 ? 2.4 : 1), 0, k === 2 ? 3.4 : 1.8,
           k === 2 ? C.red : (k === 1 ? C.ink : C.gold), 40);
    });
    starPrism(0, 0, 3.4, 3.4, 4, C.gold);

    // 红楔斜墙
    var W = R2.WEDGE;
    function wy(p) { return 4 + (116 - p[0]) / 116 * 8; }
    var top = W.map(function (p) { return [p[0], wy(p), p[1]]; });
    for (var s = 0; s < W.length; s++) {
      add([[W[s][0], 0, W[s][1]], [W[(s + 1) % 4][0], 0, W[(s + 1) % 4][1]],
           top[(s + 1) % 4], top[s]], RF.shade(C.red, s % 2 ? .78 : .66), RF.rgba(C.ink, .3), .9, .4);
    }
    add(top, RF.shade(C.red, .94), RF.rgba(C.ink, .35), 1, -.5);
    for (var rib = 1; rib < 14; rib++) {
      var u = rib / 14;
      function ip(a, b) { return [a[0] + (b[0] - a[0]) * u, wy(a) + (wy(b) - wy(a)) * u + .08, a[1] + (b[1] - a[1]) * u]; }
      ln(ip(W[0], W[1]), ip(W[3], W[2]), rib % 4 === 0 ? RF.shade(C.red, 1.16) : RF.rgba(C.ink, .3), rib % 4 === 0 ? 2.4 : 1);
    }
    var cy = wy(W[0]) + 1;
    cylinder(-84, 72, 10, cy, cy + .5, C.white, 20, C.white);
    starPrism(-84, 72, 5, cy + .5, cy + 1.3, C.red);

    // 斜置黑构成面
    var SL = R2.SLAB;
    for (var m = 0; m < SL.length; m++) {
      var b0 = SL[m], b1 = SL[(m + 1) % SL.length];
      add([[b0[0], 0, b0[1]], [b1[0], 0, b1[1]], [b1[0], 9, b1[1]], [b0[0], 13, b0[1]]],
          RF.shade(C.ink, m % 2 ? .9 : 1.1), RF.rgba(C.paper, .22), .8, -.3);
    }
    add(SL.map(function (p, i) { return [p[0], i < 2 ? 9 : 13, p[1]]; }), RF.shade(C.ink, 1.16), null, 0, -.5);
    for (var w2 = 0; w2 < 7; w2++) {
      var xx = 50 + w2 * 8;
      ln([xx, 9.1, -98], [xx - 22, 13.1, -78], RF.rgba(C.paper, .4), 1.2);
    }

    // 轨道高架梁
    var R = 104, N = 48;
    ring(0, 0, R - 3, R + 3, 9, 11.2, C.concrete, N);
    for (var j = 0; j < N; j++) {
      var aj = j / N * Math.PI * 2;
      var col = j % 5 === 0 ? C.red : C.grey;
      prism(Math.cos(aj) * R, Math.sin(aj) * R, 2.2, 2.2, 0, 9, aj,
            RF.shade(col, 1.04), RF.shade(col, .8), RF.shade(col, .6), RF.rgba(C.ink, .25));
    }
    // 底部红色基座带
    prism(0, 48, 196, 15, 0, 5, 0, RF.shade(C.red, 1.06), RF.shade(C.red, .8), RF.shade(C.red, .6), RF.rgba(C.ink, .3));
    for (var sg = 0; sg < 24; sg++) {
      var sx = -98 + sg * 196 / 24;
      ln([sx, 5.06, 40.5], [sx, 5.06, 55.5], RF.rgba(C.ink, .3), sg % 4 === 0 ? 1.8 : .8);
    }
    // 检阅台
    for (var st = 0; st < 6; st++) {
      prism(-46, 96 + st * .9, 58 - st * 3, 14 - st * 1.4, 0, (st + 1) * 1.5, 0,
            RF.shade(C.concrete, 1.02 + st * .01), RF.shade(C.concrete, .8), RF.shade(C.concrete, .62), RF.rgba(C.ink, .3));
    }
    // 星柱
    prism(0, 78, 13, 13, 0, 6, 0, C.gold, RF.shade(C.gold, .8), RF.shade(C.gold, .6), RF.rgba(C.ink, .3));
    cylinder(0, 78, 5.4, 6, 38, C.red, 10, RF.shade(C.red, 1.06), 3.4);
    for (var bd = 0; bd < 4; bd++) cylinder(0, 78, 4.6, 10 + bd * 7, 11.4 + bd * 7, C.gold, 10);
    starPrism(0, 78, 4.6, 38, 41, C.gold);
    // 齿环徽章
    for (var gg = 0; gg < 12; gg++) {
      var ag = gg / 12 * Math.PI * 2 + timer * .02;
      prism(88 + Math.cos(ag) * 16, 66 + Math.sin(ag) * 16, 3.6, 3.6, 0, 7, ag,
            RF.shade(C.gold, 1.06), RF.shade(C.gold, .8), RF.shade(C.gold, .6), RF.rgba(C.ink, .3));
    }
    ring(88, 66, 10, 14, 0, 7, C.gold, 28);
    cylinder(88, 66, 9.5, 7, 8, C.red, 20);
    starPrism(88, 66, 5, 8, 9, C.gold);
  }

  // —— 笔画 → 建筑体块 ——
  function strokeHeight(st, g) {
    if (g.accent === 'outline') return st.role === 'v' ? 26 : 12;
    if (g.accent === 'red') return st.role === 'v' ? 44 : (st.role === 'x' ? 30 : 19);
    if (g.accent === 'gold') return st.role === 'v' ? 36 : 17;
    return st.role === 'v' ? 34 : (st.role === 'x' ? 26 : 16);
  }
  function strokeColor(g) {
    return { ink: C.ink2, crown: C.ink2, red: C.red, gold: C.gold, outline: C.paper2 }[g.accent];
  }
  function windowsOn(b, h, cols, rows, color) {
    for (var side = 0; side < 4; side++) {
      var q = [b.bot[side], b.bot[(side + 1) % 4], b.top[(side + 1) % 4], b.top[side]];
      for (var rr = 0; rr < rows; rr++) for (var cc = 0; cc < cols; cc++) {
        var u0 = (cc + .22) / cols, u1 = (cc + .78) / cols;
        var v0 = (rr + .3) / rows, v1 = (rr + .72) / rows;
        add([quadPoint(q, u0, v0), quadPoint(q, u1, v0), quadPoint(q, u1, v1), quadPoint(q, u0, v1)],
            color || RF.shade(C.ink2, .9 + (cc % 3) * .06), null, 0, -1.2);
      }
      for (var fx = 1; fx < 4; fx++) ln(quadPoint(q, 0, fx / 4), quadPoint(q, 1, fx / 4), RF.rgba(C.ink, .26), .8);
    }
  }
  function glyphBuildings(timer) {
    var lay = RF.SLOVO.layout(), sel = RF.selected;
    lay.main.letters.forEach(function (g, gi) {
      var col = strokeColor(g), on = sel === 'L-0' + (gi + 1);
      var stroke = on ? C.gold : RF.rgba(C.ink, .3), slw = on ? 2 : .8;
      g.strokes.forEach(function (st, si) {
        var h = strokeHeight(st, g), pts = RF.SLOVO.strokeWorld(st);
        var b;
        if (st.type === 'r') {
          var q = st.rect;
          var x0 = g.gx + q[0] * g.gw, z0 = g.gz + q[1] * g.gh;
          var w = q[2] * g.gw, d = q[3] * g.gh;
          b = prism(x0 + w / 2, z0 + d / 2, w, d, 0, h, 0,
                    RF.shade(col, 1.08), RF.shade(col, .8), RF.shade(col, .6), stroke);
          // 竖笔：窗格阵列 + 红色竖向交通核 + 顶箍
          if (st.role === 'v') {
            windowsOn(b, h, Math.max(1, Math.round(w / 3)), Math.max(3, Math.round(h / 5)));
            var q0 = b.bot[0], q1 = b.bot[1], t1 = b.top[1], t0 = b.top[0];
            add([lerp3(q0, q1, .38), lerp3(q0, q1, .52), lerp3(t0, t1, .52), lerp3(t0, t1, .38)],
                RF.shade(C.red, .9), null, 0, -1.3);
            ln([x0, h + .06, z0], [x0 + w, h + .06, z0], C.gold, 1.4);
          } else if (st.role === 'h') {
            // 横笔：连廊板，顶面金色檐带 + 分缝
            var tp = b.top;
            for (var f = 1; f < 5; f++) ln(quadPoint([tp[0], tp[1], tp[2], tp[3]], f / 5, 0),
                                            quadPoint([tp[0], tp[1], tp[2], tp[3]], f / 5, 1),
                                            RF.rgba(C.ink, .3), .8);
            ln([g.gx + st.rect[0] * g.gw, h + .08, g.gz + st.rect[1] * g.gh],
               [g.gx + (st.rect[0] + st.rect[2]) * g.gw, h + .08, g.gz + st.rect[1] * g.gh],
               C.gold, 1.2);
          }
        } else {
          // 斜笔：斜撑桁架塔（底面多边形 + 四个侧面 + 顶面）
          var top = pts.map(function (p) { return [p[0], h, p[1]]; });
          var bot = pts.map(function (p) { return [p[0], 0, p[1]]; });
          for (var k = 0; k < pts.length; k++) {
            var j = (k + 1) % pts.length;
            add([bot[k], bot[j], top[j], top[k]], RF.shade(col, k % 2 ? .68 : .86), stroke, slw, -.2);
          }
          add(top, RF.shade(col, 1.12), stroke, slw, -.5);
          // 交叉斜撑
          ln([pts[0][0], h * .15, pts[0][1]], [pts[2][0], h * .85, pts[2][1]], C.red, 1.4);
          ln([pts[1][0], h * .15, pts[1][1]], [pts[3][0], h * .85, pts[3][1]], RF.rgba(C.gold, .8), 1.2);
        }
      });

      // 字母专属屋顶构造
      var cx = g.gx + g.gw / 2, cz = g.gz + g.gh / 2;
      var hh = strokeHeight({ role: 'v', type: 'r' }, g);
      if (g.accent === 'crown') {
        prism(cx, g.gz + 2, g.gw, 3, hh, hh + 2, 0, C.gold, RF.shade(C.gold, .8), RF.shade(C.gold, .6), stroke);
        starPrism(cx, g.gz + 2, 2.8, hh + 2, hh + 4, C.red);
      }
      if (g.accent === 'gold') {
        for (var k2 = 0; k2 < 7; k2++) {
          var xx = g.gx + k2 * g.gw / 7;
          prism(xx + g.gw / 14, g.gz - 1.4, g.gw / 9, 2.6, hh, hh + 3.2, 0,
                C.gold, RF.shade(C.gold, .8), RF.shade(C.gold, .6), stroke);
        }
      }
      if (g.accent === 'red') {
        prism(cx, cz, g.gw * .8, 2.4, hh, hh + 1.6, 0, C.gold, RF.shade(C.gold, .8), RF.shade(C.gold, .6), stroke);
        starPrism(cx, cz, 3, hh + 1.6, hh + 3.4, C.white);
      }
      if (g.accent === 'outline') {
        ring(cx, cz, g.gw * .2, g.gw * .3, hh, hh + 1.4, C.gold, 12);
      }
      // 编号碑（每字母一只，平面上是编号小方块）
      prism(g.gx + g.gw / 2, g.gz - 7, 5, 3, 0, 6, 0,
            on ? C.gold : C.ink, RF.shade(C.ink, .8), RF.shade(C.ink, .6), stroke);

      // 相邻字母之间的连廊
      if (gi < lay.main.letters.length - 1) {
        var nx = lay.main.letters[gi + 1];
        var gapX = nx.gx - (g.gx + g.gw);
        if (gapX > 1) {
          var bx = g.gx + g.gw + gapX / 2;
          prism(bx, cz, gapX + 1.2, 2.2, 14, 16, 0,
                gi % 2 ? C.gold : C.red, RF.shade(C.ink2, .8), RF.shade(C.ink2, .6), RF.rgba(C.ink, .3));
          ln([bx, 16.1, cz - 1], [bx, 16.1, cz + 1], C.paper, 1);
        }
      }
      // 选中：地面高亮框
      if (on) {
        var cor = [[g.gx, 0, g.gz], [g.gx + g.gw, 0, g.gz], [g.gx + g.gw, 0, g.gz + g.gh], [g.gx, 0, g.gz + g.gh]];
        for (var ci = 0; ci < 4; ci++) ln(cor[ci], cor[(ci + 1) % 4], C.gold, 2.2);
      }
    });

    // 副行：低矮展亭（横向拉伸的宽扁字）
    [lay.sub, lay.sub2].forEach(function (line) {
      line.letters.forEach(function (g) {
        g.strokes.forEach(function (st) {
          var col = g.accent === 'red' ? C.red : (g.accent === 'gold' ? C.gold : C.ink2);
          if (st.type === 'r') {
            var q = st.rect, x0 = g.gx + q[0] * g.gw, z0 = g.gz + q[1] * g.gh;
            var w = q[2] * g.gw, d = q[3] * g.gh;
            prism(x0 + w / 2, z0 + d / 2, w, d, 0, st.role === 'v' ? 9 : 6, 0,
                  RF.shade(col, 1.08), RF.shade(col, .8), RF.shade(col, .6), RF.rgba(C.ink, .3));
          } else {
            var pts = RF.SLOVO.strokeWorld(st), top = pts.map(function (p) { return [p[0], 8, p[1]]; });
            for (var k = 0; k < pts.length; k++) {
              var j = (k + 1) % pts.length;
              add([[pts[k][0], 0, pts[k][1]], [pts[j][0], 0, pts[j][1]], top[j], top[k]],
                  RF.shade(col, .8), RF.rgba(C.ink, .3), .8);
            }
            add(top, RF.shade(col, 1.1));
          }
        });
      });
    });
    // 副行金色连续檐带
    ln([-100, 9.2, -70], [116, 9.2, -70], C.gold, 2.4);
  }

  // —— 标语塔：牌面立起并贴图文字 ——
  function bannerTower() {
    var x = -46, z = 96, y0 = 20, y1 = 44;
    add([[x - 18, y0, z - 1], [x + 18, y0, z - 1], [x + 18, y1, z - 1], [x - 18, y1, z - 1]],
        C.red, RF.rgba(C.ink, .35), 1.2, -.6);
    var inner = [[x - 16, y0 + 2, z - 1.06], [x + 16, y0 + 2, z - 1.06],
                 [x + 16, y1 - 2, z - 1.06], [x - 16, y1 - 2, z - 1.06]];
    for (var e = 0; e < 4; e++) ln(inner[e], inner[(e + 1) % 4], C.ink, 1.6);
    RF.faceTexts.push({ quad: inner, text: 'ВПЕРЁД', color: C.white, size: 4.6 });
    for (var k = 0; k < 5; k++) {
      var xx = x - 16 + k * 8;
      ln([xx, y0, z + 1], [xx + 4, y0, z + 8], C.ink, 1.4);
      ln([xx + 4, y0, z + 8], [xx + 8, y0, z + 1], C.ink, 1.4);
    }
    prism(x - 14, z + 1, 4, 6, 0, y0, 0, C.ink2, RF.shade(C.ink2, .8), RF.shade(C.ink2, .6), null);
    prism(x + 14, z + 1, 4, 6, 0, y0, 0, C.ink2, RF.shade(C.ink2, .8), RF.shade(C.ink2, .6), null);
    for (var bd = 0; bd < 4; bd++) ln([x - 14, 4 + bd * 4, z + 4], [x + 14, 4 + bd * 4, z + 4], RF.rgba(C.gold, .8), 1.2);
  }

  // —— 运行机械 ——
  function motion(timer) {
    RF.ITEMS.forEach(function (it) {
      if (it.cat !== 'motion') return;
      var x = it.x, z = it.z;
      switch (it.kind) {
        case 'satellite': {
          var yy = it.h;
          cylinder(x, z, 2.6, yy, yy + 3.2, C.gold, 10);
          for (var wg = 0; wg < 2; wg++) {
            var sg = wg ? 1 : -1;
            prism(x + sg * 4.4, z, 4.8, .5, yy + 1, yy + 2.6, it.rot, C.ink2,
                  RF.shade(C.ink2, .8), RF.shade(C.ink2, .6), RF.rgba(C.ink, .3));
          }
          ln([x, yy + 3.2, z], [x, yy + 5.4, z], C.ink, 1.2);
          wpoly(R2.circle(x, z, 2.6), .08, RF.rgba(C.ink, .18));
          break;
        }
        case 'dirigible': {
          var y = it.h, N = 10, hd = it.d / 2;
          for (var i = 0; i < N; i++) {
            var u0 = i / N, u1 = (i + 1) / N;
            var r0 = Math.sin(u0 * Math.PI) * hd, r1 = Math.sin(u1 * Math.PI) * hd;
            var xa = x + (u0 - .5) * it.w, xb = x + (u1 - .5) * it.w;
            add([[xa, y - r0, z - r0], [xb, y - r1, z - r1], [xb, y + r1, z - r1], [xa, y + r0, z - r0]],
                RF.shade(C.paper2, .72), RF.rgba(C.ink, .18), .5, -.2);
            add([[xa, y + r0, z - r0], [xb, y + r1, z - r1], [xb, y + r1, z + r1], [xa, y + r0, z + r0]],
                RF.shade(C.paper2, 1.08), RF.rgba(C.ink, .18), .5, -.3);
          }
          prism(x, z, 5, 3, y - hd - 3, y - hd - .6, 0, C.ink2,
                RF.shade(C.ink2, .8), RF.shade(C.ink2, .6), null);
          wpoly(R2.circle(x, z, hd * 1.3), .08, RF.rgba(C.ink, .12));
          break;
        }
        case 'beacon': {
          cylinder(x, z, 5.5, 0, it.h, C.ink, 10);
          cylinder(x, z, 4, it.h, it.h + 2.4, C.gold, 10);
          var a = timer * .26;
          for (var beam = 0; beam < 2; beam++) {
            var aa = a + beam * Math.PI + .06, L = 120;
            add([[x, it.h + 2, z], [x + Math.cos(aa - .05) * L, 1, z + Math.sin(aa - .05) * L],
                 [x + Math.cos(aa + .05) * L, 1, z + Math.sin(aa + .05) * L], [x, it.h + 2.6, z]],
                RF.rgba(C.red, .10), RF.rgba(C.red, .25), .8, -3, .8);
          }
          break;
        }
        case 'train': {
          for (var tr = 0; tr < 3; tr++) {
            var off = -it.w / 2 + (tr + .5) * it.w / 3;
            var cx = x + Math.cos(it.rot) * off, cz = z + Math.sin(it.rot) * off;
            prism(cx, cz, it.w / 3 - .6, it.d, 11.3, 16.7, it.rot,
                  C.red, RF.shade(C.red, .8), RF.shade(C.red, .6), RF.rgba(C.ink, .3));
            prism(cx, cz, it.w / 3 - 1.8, .6, 16.7, 17.5, it.rot, C.gold, C.gold, C.gold, null);
          }
          break;
        }
      }
    });
  }

  function drawFaceText(ctx, f) {
    if (!f.quad) return;
    // 沿牌面上边方向摆放，文字始终自左向右正立可读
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
  }

  function draw(ctx, timer, alpha) {
    R2 = RF.SLOVO_R2D;
    faces = []; RF.faceTexts = [];
    ctx.save(); ctx.globalAlpha = alpha;
    ground(timer);
    glyphBuildings(timer);
    bannerTower();
    motion(timer);
    // 视口剔除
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
      var f = faces[i], na = alpha * f.a;
      if (Math.abs(na - lastA) > .002) { ctx.globalAlpha = na; lastA = na; }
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
    RF.SLOVO_R3D.faces = faces.length;
  }

  RF.SLOVO_R3D = { draw: draw };
}
