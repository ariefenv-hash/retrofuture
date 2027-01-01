/* GENERATED — 由 scripts/port-engine.mjs 从 legacy/js/core/build.js 机械转换。
 * 函数体逐字保留（几何 / 时间轴 / 动画取值零改写）；仅 IIFE 包装换成 ESM install(RF)。
 * 不要手改本文件，改 legacy 后重跑生成器。 */
// @ts-nocheck
/* ============================================================
   build.js — 出场：完整的二维平面动画构建图
   在 done 之前，二维/三维互换被锁定；只有平面被"施工"完成，
   才允许视角从正交俯视连续过渡到透视体积。
   ============================================================ */
export function install(RF: any) {
  'use strict';
  var DUR = 6.6;
  var PHASES = [
    { at: 0.00, ru: 'ПОДГОТОВКА ОСНОВЫ', zh: '基底放线' },
    { at: 0.65, ru: 'РАЗМЕТКА КОЛЕЦ', zh: '环形放样' },
    { at: 1.70, ru: 'КРАСНЫЙ КЛИН', zh: '红楔打入' },
    { at: 2.70, ru: 'ВОЗВЕДЕНИЕ ОБЪЕКТОВ', zh: '构筑物起建' },
    { at: 4.35, ru: 'ТИПОГРАФИЯ И ШРИФТ', zh: '排版印刷' },
    { at: 5.60, ru: 'ПРИЁМКА ГЕНПЛАНА', zh: '总图验收' },
    { at: 6.30, ru: 'ПЛАН УТВЕРЖДЁН', zh: '总图已批准' }
  ];

  var st = {
    grid: 0, rings: 0, wedge: 0, orbit: 0, type: 0,
    itemReveal: {}, done: false, progress: 0, phaseName: '', phaseZh: '',
    time: 0, playing: true, onDone: null
  };

  var custom = null;

  function ramp(t, a, b) { return Math.max(0, Math.min(1, (t - a) / (b - a))); }

  function compute(t) {
    st.time = t;
    if (custom) custom(t, st, ramp);
    else {
      st.grid = ramp(t, 0.0, 0.95);
      st.rings = ramp(t, 0.65, 1.95);
      st.wedge = ramp(t, 1.70, 2.75);
      st.orbit = ramp(t, 2.45, 3.35);
      st.type = ramp(t, 4.35, 5.60);
      RF.ITEMS.forEach(function (it) {
        var s = 2.70 + (it.index - 1) * 0.072 + (it.cat === 'motion' ? 0.5 : 0);
        st.itemReveal[it.id] = ramp(t, s, s + 0.46);
      });
    }
    var ph = PHASES[0];
    for (var i = 0; i < PHASES.length; i++) if (t >= PHASES[i].at) ph = PHASES[i];
    st.phaseName = ph.ru; st.phaseZh = ph.zh;
    st.progress = Math.min(100, Math.round(t / DUR * 100));
    var was = st.done;
    st.done = t >= DUR;
    if (!was && st.done && st.onDone) st.onDone();
  }

  // 场景切换：替换施工阶段表、时长与逐帧计算逻辑
  function configure(phases, dur, computeFn) {
    PHASES.length = 0;
    phases.forEach(function (p) { PHASES.push(p); });
    DUR = dur;
    custom = computeFn || null;
    st.itemReveal = {};
    st.done = false; st.playing = true;
    RF.BUILD.DUR = DUR;
    compute(0);
  }

  function seek(p) { st.playing = false; compute(Math.max(0, Math.min(1, p)) * DUR); }
  function replay() { st.playing = true; st.done = false; compute(0); }
  function update(dt) { if (st.playing) compute(Math.min(DUR, st.time + dt)); }

  RF.BUILD = {
    state: st, DUR: DUR, PHASES: PHASES,
    update: update, seek: seek, replay: replay, compute: compute,
    ramp: ramp, configure: configure
  };
}
