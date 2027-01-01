/* GENERATED — 由 scripts/port-engine.mjs 从 legacy/js/core/projection.js 机械转换。
 * 函数体逐字保留（几何 / 时间轴 / 动画取值零改写）；仅 IIFE 包装换成 ESM install(RF)。
 * 不要手改本文件，改 legacy 后重跑生成器。 */
// @ts-nocheck
/* ============================================================
   projection.js — 唯一的几何真理
   同一个 (x, y, z) 在 t=0 时落在扁平俯视图的坐标上，
   在 t=1 时落在透视体积的坐标上；中间连续插值，无滤镜、无跳变。
   ============================================================ */
export function install(RF: any) {
  'use strict';
  var PI = Math.PI;

  var S = {
    t: 0,             // 0 = 完整二维平面 / 1 = 三维体积
    yaw: -0.42,       // 方位角（仅体积视角生效）
    pitch3: 0.80,     // 目标俯仰，π/2 为正俯视
    dist: 430,
    focal: 430,
    zoom: 1,
    panX: 0, panY: 0,
    W: 0, H: 0, cx: 0, cy: 0, unit: 1,
    time: 0
  };

  function resize(w, h, dpr) {
    S.W = w; S.H = h; S.cx = w / 2; S.cy = h / 2;
    var k = (w < 620 && w < h) ? 1.08 : 0.94;   // 竖屏轻微出血
    S.unit = Math.min(w, h) / (2 * RF.BLUEPRINT.extent) * k * S.zoom;
  }

  // 核心：世界坐标 → 屏幕坐标
  function project(x, y, z) {
    var t = S.t;
    var yaw = S.yaw * t;
    var cy = Math.cos(yaw), sy = Math.sin(yaw);
    var X = x * cy - z * sy;
    var Z = x * sy + z * cy;
    var pitch = PI / 2 + (S.pitch3 - PI / 2) * t;
    var sp = Math.sin(pitch), cp = Math.cos(pitch);
    var depth = S.dist - sp * y - cp * Z;
    var f = 1 + (S.focal / Math.max(80, depth) - 1) * t;

    var px2 = X, py2 = Z;                    // 正交俯视（高度不参与）
    var px3 = X * f, py3 = (sp * Z - cp * y) * f;
    var u = px2 + (px3 - px2) * t;
    var v = py2 + (py3 - py2) * t;
    return {
      x: S.cx + u * S.unit + S.panX,
      y: S.cy + v * S.unit + S.panY,
      depth: depth, f: f, pitch: pitch, sp: sp, cp: cp, t: t,
      ux: u, uy: v
    };
  }

  // 多边形（顶点为世界坐标数组）
  function poly(pts) {
    return pts.map(function (p) { return project(p[0], p[1], p[2]); });
  }

  // 物件的占地四角（含旋转）
  function corners(it, y) {
    var c = Math.cos(it.rot || 0), s = Math.sin(it.rot || 0);
    var hw = it.w / 2, hd = it.d / 2, yy = y || 0;
    var q = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]];
    return q.map(function (p) {
      return [it.x + p[0] * c - p[1] * s, yy, it.z + p[0] * s + p[1] * c];
    });
  }

  function shade(k, hex) { return RF.shade(hex, k); }
  function fillPoly(ctx, pts, color, stroke, lw) {
    if (pts.length < 3) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    if (color) { ctx.fillStyle = color; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); }
  }
  function line(ctx, a, b, color, lw, dash) {
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = color; ctx.lineWidth = lw || 1;
    if (dash) ctx.setLineDash(dash); else ctx.setLineDash([]);
    ctx.stroke(); ctx.setLineDash([]);
  }

  RF.S = S;
  RF.project = project;
  RF.poly = poly;
  RF.corners = corners;
  RF.resizeProjection = resize;
  RF.fillPoly = fillPoly;
  RF.pline = line;
}
