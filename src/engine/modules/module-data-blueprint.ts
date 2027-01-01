/* GENERATED — 由 scripts/port-engine.mjs 从 legacy/js/data/blueprint.js 机械转换。
 * 函数体逐字保留（几何 / 时间轴 / 动画取值零改写）；仅 IIFE 包装换成 ESM install(RF)。
 * 不要手改本文件，改 legacy 后重跑生成器。 */
// @ts-nocheck
/* ============================================================
   ОРБИТА-77 / 轨道-77 号工程
   blueprint.js — 调色板、坐标系、平面构成语汇
   二维与三维共享同一份几何与色彩，切换只是"投影方式"的改变
   ============================================================ */
export function install(RF: any) {
  'use strict';

  // —— 唯一调色板：2D 纯色填充 / 3D 面明暗，色相严格一致 ——
  var C = {
    paper:    '#e9e3d4', // 纸 / 混凝土骨白
    paper2:   '#ded7c4',
    ink:      '#141310', // 炭黑
    ink2:     '#2b2823',
    concrete: '#cfc7b3',
    grey:     '#8f8879',
    line:     '#b6ae99',
    red:      '#cf2b1d', // 构成主义红
    red2:     '#a82015',
    gold:     '#c8a23c', // 麦穗金
    white:    '#f4efe1'
  };

  var BLUEPRINT = {
    code: 'ОРБИТА-77',
    title: 'ПРОЕКТ «ОРБИТА-77»',
    subtitle: 'ГОРОД-МОНУМЕНТ · ГЕНПЛАН №07 · 1977',
    slogan: 'БУДУЩЕЕ УЖЕ ЗДЕСЬ',
    sloganZh: '未来已在此 · 城市即纪念碑',
    extent: 112,          // 蓝图坐标半幅
    gridStep: 14,
    rings: [26, 34, 42],  // 中央同心广场
    orbit: 88,            // 高架轨道环
    wedge: [              // 利西茨基式红色楔形（平面坐标）
      [-112, -74], [-30, -20], [-30, 6], [-112, -22]
    ],
    slab: [               // 斜置黑色构成条
      [56, -96], [104, -96], [80, -58], [32, -58]
    ]
  };

  // 统一的色相明暗缩放（3D 只改明度，不改色相）
  function shade(hex, k) {
    var n = parseInt(hex.slice(1), 16);
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    // 转到 HSL 的近似明度缩放，再回到 RGB
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    var d = mx - mn, s = d === 0 ? 0 : d / (255 - Math.abs(2 * l - 255));
    var h = 0;
    if (d !== 0) {
      if (mx === r) h = ((g - b) / d) % 6;
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60; if (h < 0) h += 360;
    }
    var ll = Math.max(0, Math.min(1, (l / 255) * k));
    function hue2rgb(p, q, t) {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    var q = ll < 0.5 ? ll * (1 + s) : ll + s - ll * s;
    var p = 2 * ll - q;
    var hr = ((h % 360) + 360) % 360 / 360;
    var rr = Math.round(hue2rgb(p, q, hr + 1 / 3) * 255);
    var gg = Math.round(hue2rgb(p, q, hr) * 255);
    var bb = Math.round(hue2rgb(p, q, hr - 1 / 3) * 255);
    return 'rgb(' + rr + ',' + gg + ',' + bb + ')';
  }

  function rgba(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  RF.C = C;
  RF.BLUEPRINT = BLUEPRINT;
  RF.shade = shade;
  RF.rgba = rgba;

  // 物件清单由各分组文件 push 进来，保持"一个场景、多个素材文件"
  RF.ITEMS = [];
  RF.register = function (cat, arr) {
    arr.forEach(function (it) {
      it.cat = cat;
      it.w = it.w || 8; it.d = it.d || 8; it.h = it.h || 8;
      it.rot = it.rot || 0;
      it.color = it.color || C.concrete;
      it.layer = it.layer || 2;      // 施工阶段
      it.index = RF.ITEMS.length + 1;
      RF.ITEMS.push(it);
    });
  };

  RF.byId = function (id) {
    for (var i = 0; i < RF.ITEMS.length; i++) if (RF.ITEMS[i].id === id) return RF.ITEMS[i];
    return null;
  };

  RF.CATS = {
    monument:     { ru: 'МОНУМЕНТ',    zh: '纪念性构筑', mark: 'I' },
    architecture: { ru: 'АРХИТЕКТУРА', zh: '粗野主义建筑', mark: 'II' },
    infra:        { ru: 'ИНФРАСТРУКТУРА', zh: '工业基础设施', mark: 'III' },
    propaganda:   { ru: 'АГИТАЦИЯ',   zh: '宣传与标识', mark: 'IV' },
    motion:       { ru: 'ДВИЖЕНИЕ',   zh: '运行中的机械', mark: 'V' }
  };
}
