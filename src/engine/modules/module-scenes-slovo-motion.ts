/* GENERATED — 由 scripts/port-engine.mjs 从 legacy/js/scenes/slovo-motion.js 机械转换。
 * 函数体逐字保留（几何 / 时间轴 / 动画取值零改写）；仅 IIFE 包装换成 ESM install(RF)。
 * 不要手改本文件，改 legacy 后重跑生成器。 */
// @ts-nocheck
/* slovo-motion.js — 场景 02 的运行机械；让静止的字阵持续呼吸 */
export function install(RF: any) {
  'use strict';
  var C = RF.C;

  var MOTION = [
    {
      id: 'V-01', cat: 'motion', ru: 'СПУТНИК-ЛИТЕРА', zh: '字符卫星',
      color: C.gold, w: 8, d: 8, h: 62, layer: 4,
      orbit: 104, orbitSpeed: 0.085, phase: 0.7, kind: 'satellite',
      spec: 'Ø 8 · 轨道 R 104 · 巡航 H 62',
      desc: '沿外圈虚线轨道匀速运行，太阳能翼板在平面上是一对黑色小方块；' +
            '三维里悬于 62 单位高度，投下一枚与平面符号严格同步的扁平影子。'
    },
    {
      id: 'V-02', cat: 'motion', ru: 'ДИРИЖАБЛЬ «СЛОВО»', zh: '排字飞艇',
      color: C.paper2, w: 28, d: 10, h: 76, layer: 4,
      orbit: 84, orbitSpeed: -0.048, phase: 2.4, kind: 'dirigible',
      spec: 'L 28 · 巡航 H 76 · 逆向缓行',
      desc: '逆向缓行的宣传飞艇，艇身有红色斜带与 «СЛОВО» 字样。平面中只是随环移动的一枚细长椭圆，' +
            '体积化后才看出吊舱、尾翼与缆索；它周期性地从 «В БУДУЩЕЕ» 上空掠过。'
    },
    {
      id: 'V-03', cat: 'motion', ru: 'ПРОЖЕКТОР', zh: '排字探照灯',
      x: -104, z: -30, color: C.ink, w: 11, d: 11, h: 17, layer: 4,
      kind: 'beacon',
      spec: 'H 17 · 双光束 · 旋转 24s/圈',
      desc: '西侧探照台每 24 秒旋转一周。平面上以一对旋转的细长三角表达光束，' +
            '三维里光束成为半透明红色楔形体，扫过之处把字母的黑色笔画边缘点亮。'
    },
    {
      id: 'V-04', cat: 'motion', ru: 'МОНОРЕЛЬС', zh: '环线单轨列车',
      color: C.red, w: 15, d: 5, h: 14, layer: 4,
      orbit: 104, orbitSpeed: 0.15, phase: 3.9, kind: 'train',
      spec: 'L 15 · 3 节编组 · 与卫星共轨',
      desc: '三节红色编组与字符卫星共用轨道但速度不同，二者周期性相遇。' +
            '平面的虚线环因此有了时间刻度，体积视角里则显现出高架梁、立柱与车轮。'
    }
  ];

  function build(items) {
    MOTION.forEach(function (m) {
      var o = Object.assign({}, m);
      o.index = items.length + 1;
      o.rot = 0;
      o.x = o.x || 0; o.z = o.z || 0;
      items.push(o);
    });
    return items;
  }

  function update(t, items) {
    items.forEach(function (it) {
      if (!it.orbit) return;
      var a = it.phase + t * it.orbitSpeed;
      it.x = Math.cos(a) * it.orbit;
      it.z = Math.sin(a) * it.orbit;
      it.rot = -a;
      it.angle = a;
    });
  }

  RF.SLOVO = RF.SLOVO || {};
  RF.SLOVO.addMotion = build;
  RF.SLOVO.updateMotion = update;
}
