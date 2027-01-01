/* GENERATED — 由 scripts/port-engine.mjs 从 legacy/js/core/scenes.js 机械转换。
 * 函数体逐字保留（几何 / 时间轴 / 动画取值零改写）；仅 IIFE 包装换成 ESM install(RF)。
 * 不要手改本文件，改 legacy 后重跑生成器。 */
// @ts-nocheck
/* ============================================================
   scenes.js — 两个场景共享同一套投影、构建逻辑与交互外壳
   切换时只替换：物件清单、二维构造、三维构造、施工时间轴、排版文案
   ============================================================ */
export function install(RF: any) {
  'use strict';

  var ORBITA_PHASES = [
    { at: 0.00, ru: 'ПОДГОТОВКА ОСНОВЫ', zh: '基底放线' },
    { at: 0.65, ru: 'РАЗМЕТКА КОЛЕЦ', zh: '环形放样' },
    { at: 1.70, ru: 'КРАСНЫЙ КЛИН', zh: '红楔打入' },
    { at: 2.70, ru: 'ВОЗВЕДЕНИЕ ОБЪЕКТОВ', zh: '构筑物起建' },
    { at: 4.35, ru: 'ТИПОГРАФИЯ И ШРИФТ', zh: '排版印刷' },
    { at: 5.60, ru: 'ПРИЁМКА ГЕНПЛАНА', zh: '总图验收' },
    { at: 6.30, ru: 'ПЛАН УТВЕРЖДЁН', zh: '总图已批准' }
  ];

  var SLOVO_PHASES = [
    { at: 0.00, ru: 'РАЗМЕТКА ОСНОВЫ', zh: '基底放线' },
    { at: 0.60, ru: 'ЛУЧИ И ПРИЦЕЛ', zh: '放射与瞄准' },
    { at: 1.50, ru: 'КЛИН И ПЛОСКОСТЬ', zh: '楔面与构成' },
    { at: 2.50, ru: 'ВОЗВЕДЕНИЕ ЛИТЕР', zh: '字干起建' },
    { at: 4.40, ru: 'РАСТЯЖЕНИЕ И СОВМЕЩЕНИЕ', zh: '拉伸与叠印' },
    { at: 5.20, ru: 'ТИПОГРАФИЯ', zh: '排版印刷' },
    { at: 6.50, ru: 'ПРИЁМКА ЛИСТА', zh: '图页验收' },
    { at: 7.10, ru: 'ЛИСТ УТВЕРЖДЁН', zh: '图页已批准' }
  ];

  function slovoCompute(t, st, ramp) {
    st.grid = ramp(t, 0.0, 0.90);
    st.rings = ramp(t, 0.60, 1.90);
    st.wedge = ramp(t, 1.50, 2.50);
    st.orbit = ramp(t, 2.30, 3.35);
    st.type = ramp(t, 5.20, 6.60);
    RF.ITEMS.forEach(function (it, i) {
      var s;
      if (it.cat === 'letters') s = 2.55 + it.glyph * 0.26;
      else if (it.cat === 'motion') s = 4.85 + (i - 17) * 0.14;
      else s = 3.55 + (i - 8) * 0.15;
      st.itemReveal[it.id] = ramp(t, s, s + (it.cat === 'letters' ? .52 : .4));
    });
  }

  function slovoBlueprint() {
    return {
      code: 'СЛОВО-02',
      title: 'СЛОВО — ЗДАНИЕ',
      subtitle: '«В БУДУЩЕЕ» · ТИПО-АРХИТЕКТУРА · ЛИСТ 02',
      slogan: 'В БУДУЩЕЕ',
      sloganZh: '向未来进发 · 字即建筑',
      extent: 116, gridStep: 14.5, orbit: 104
    };
  }

  RF.SCENES = {
    orbita: {
      id: 'orbita', no: '01',
      blueprint: RF.BLUEPRINT,
      cats: RF.CATS,
      items: RF.ITEMS.slice(),
      r2: RF.render2d, r3: RF.render3d,
      motion: RF.updateMotion,
      phases: ORBITA_PHASES, dur: 6.6, compute: null,
      view: { yaw: -0.42, pitch: 0.80 },
      hud: {
        title: 'ПРОЕКТ «ОРБИТА-77» · 轨道-77 号工程总图',
        kicker: 'ГОСПЛАН СССР · 1977 · ЛИСТ 01/01',
        h1: 'ПРОЕКТ<br><span>«ОРБИТА-77»</span>',
        mastZh: '轨道-77 号工程 · 城市即纪念碑',
        vertL: 'БУДУЩЕЕ УЖЕ ЗДЕСЬ · КРАСНЫЙ КЛИН · 1977',
        vertR: 'СТАЛЬ · БЕТОН · ОРБИТА · ПЛАН №07',
        fnumL: 'ГЕНПЛАН / 总平面'
      }
    },
    slovo: {
      id: 'slovo', no: '02',
      blueprint: slovoBlueprint(),
      cats: {
        letters:  { ru: 'БУКВЫ-ЗДАНИЯ', zh: '字构建筑', mark: 'I' },
        typo:     { ru: 'ТИПОГРАФИЯ', zh: '排版构筑', mark: 'II' },
        monument: { ru: 'МОНУМЕНТ', zh: '纪念构筑', mark: 'III' },
        motion:   { ru: 'ДВИЖЕНИЕ', zh: '运行机械', mark: 'IV' }
      },
      items: function () { return RF.SLOVO.addMotion(RF.SLOVO.buildItems()); },
      r2: RF.SLOVO_R2D, r3: RF.SLOVO_R3D,
      motion: function (t, items) { RF.SLOVO.updateMotion(t, items); },
      phases: SLOVO_PHASES, dur: 7.4, compute: slovoCompute,
      view: { yaw: -0.28, pitch: 0.95 },
      hud: {
        title: 'СЛОВО — ЗДАНИЕ · «В БУДУЩЕЕ» 字构建筑总图',
        kicker: 'ГОСПЛАН СССР · 1977 · ЛИСТ 02/02',
        h1: 'СЛОВО<br><span>— ЗДАНИЕ</span>',
        mastZh: '«В БУДУЩЕЕ» · 向未来进发 · 字即建筑',
        vertL: 'В БУДУЩЕЕ · ЛИТЕРА = ЗДАНИЕ · 1977',
        vertR: 'ШРИФТ · БЕТОН · РАСТЯЖЕНИЕ · ЛИСТ 02',
        fnumL: 'ТИПО-АРХИТЕКТУРА / 字构建筑'
      }
    }
  };

  RF.SCENE = 'orbita';

  RF.activateScene = function (id) {
    var sc = RF.SCENES[id];
    if (!sc) return null;
    RF.SCENE = id;
    RF.BLUEPRINT = sc.blueprint;
    RF.CATS = sc.cats;
    RF.ITEMS = typeof sc.items === 'function' ? sc.items() : sc.items.slice();
    RF.updateMotion = function (t) { sc.motion(t, RF.ITEMS); };
    RF.render2d = sc.r2;
    RF.render3d = sc.r3;
    RF.BUILD.configure(sc.phases, sc.dur, sc.compute);
    var S = RF.S;
    S.t = 0; S.yaw = sc.view.yaw; S.pitch3 = sc.view.pitch; S.zoom = 1;
    S.panX = 0; S.panY = 0;
    RF.resizeProjection(S.W, S.H, 1);
    RF.selected = null; RF.hover = null;
    return sc;
  };

  RF.applyHUDText = function (sc) {
    var h = sc.hud;
    document.title = h.title;
    document.querySelector('.kicker').textContent = h.kicker;
    document.querySelector('.masthead h1').innerHTML = h.h1;
    document.querySelector('.mast-zh').textContent = h.mastZh;
    document.querySelector('.vert-l').textContent = h.vertL;
    document.querySelector('.vert-r').textContent = h.vertR;
    document.querySelector('.fn-l').textContent = h.fnumL;
    document.querySelectorAll('.scene-sw button').forEach(function (b) {
      b.classList.toggle('on', b.dataset.scene === sc.id);
    });
  };
}
