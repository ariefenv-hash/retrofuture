/* GENERATED — 由 scripts/port-engine.mjs 从 legacy/js/data/items-motion.js 机械转换。
 * 函数体逐字保留（几何 / 时间轴 / 动画取值零改写）；仅 IIFE 包装换成 ESM install(RF)。
 * 不要手改本文件，改 legacy 后重跑生成器。 */
// @ts-nocheck
/* V / 运行中的机械 — 让静止的蓝图持续呼吸 */
export function install(RF: any) {
  var C = RF.C;
  RF.register('motion', [
    {
      id: 'V-01', ru: 'СПУТНИК', zh: '轨道卫星',
      x: 0, z: 0, w: 7, d: 7, h: 46, rot: 0,
      color: C.gold, symbol: 'satellite', detail: 'satellite', layer: 5,
      orbit: 88, orbitSpeed: 0.095, phase: 0.4,
      spec: 'Ø 7 · 轨道 R 88 · 太阳能翼',
      desc: '沿高架轨道环的投影轨迹匀速运行。俯视为沿虚线环移动的小圆与两片翼板；三维里它悬于 46 单位高度，投下一枚同步移动的扁平地面影子。'
    },
    {
      id: 'V-02', ru: 'ДИРИЖАБЛЬ', zh: '宣传飞艇',
      x: 0, z: 0, w: 24, d: 9, h: 62, rot: 0,
      color: C.paper2, symbol: 'dirigible', detail: 'dirigible', layer: 5,
      orbit: 66, orbitSpeed: -0.052, phase: 2.1,
      spec: 'L 24 · 巡航高度 62',
      desc: '缓慢逆行的宣传飞艇，艇身绘有红色斜带与「ОРБИТА-77」字样。平面中只是随环移动的一枚细长椭圆，体积化后才看出吊舱、尾翼与缆索。'
    },
    {
      id: 'V-03', ru: 'ПРОЖЕКТОР', zh: '探照灯台',
      x: -90, z: -12, w: 11, d: 11, h: 15, rot: 0,
      color: C.ink, symbol: 'beacon', detail: 'beacon', layer: 5,
      spec: 'H 15 · 双光束 · 旋转 24s/圈',
      desc: '西侧探照台，每 24 秒旋转一周。平面上以一对旋转的细长三角表达光束；三维里光束成为半透明红色楔形体，扫过之处地面刻线被点亮。'
    },
    {
      id: 'V-04', ru: 'МОНОРЕЛЬС', zh: '单轨列车',
      x: 0, z: 0, w: 13, d: 5, h: 8, rot: 0,
      color: C.red, symbol: 'train', detail: 'train', layer: 5,
      orbit: 88, orbitSpeed: 0.14, phase: 3.6,
      spec: 'L 13 · 3 节编组 · 环线',
      desc: '三节红色编组沿高架环运行，与卫星共用轨道但速度不同，二者周期性相遇。平面的虚线环因此有了时间刻度，体积视角里则显现出立柱、梁段与车轮。'
    }
  ]);

  // 运行物件的实时位置：平面坐标由极坐标生成，与俯视图严格同一坐标系
  RF.updateMotion = function (tSec) {
    RF.ITEMS.forEach(function (it) {
      if (!it.orbit) return;
      var a = it.phase + tSec * it.orbitSpeed;
      it.x = Math.cos(a) * it.orbit;
      it.z = Math.sin(a) * it.orbit;
      it.rot = -a;
      it.angle = a;
    });
  };
}
