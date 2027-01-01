/* GENERATED — 由 scripts/port-engine.mjs 从 legacy/js/data/items-monument.js 机械转换。
 * 函数体逐字保留（几何 / 时间轴 / 动画取值零改写）；仅 IIFE 包装换成 ESM install(RF)。
 * 不要手改本文件，改 legacy 后重跑生成器。 */
// @ts-nocheck
/* I / 纪念性构筑 — 中轴与视觉焦点 */
export function install(RF: any) {
  var C = RF.C;
  RF.register('monument', [
    {
      id: 'M-01', ru: 'БАШНЯ ТАТЛИНА', zh: '塔特林螺旋纪念塔',
      x: 0, z: 0, w: 16, d: 16, h: 54, rot: 0,
      color: C.ink, symbol: 'spiral', detail: 'spiral', layer: 2,
      spec: 'H 54 · Ø 16 · 双螺旋钢桁架',
      desc: '全城几何原点。双螺旋钢桁架自中央广场升起，内部悬挂三只可旋转的玻璃会议体：立方体、棱锥、圆柱。平面图中它只是一枚带十字轴线的同心黑圆；进入体积视角后，桁架斜撑、分层平台与顶端红星逐层显形。'
    },
    {
      id: 'M-02', ru: 'КРАСНЫЙ ОБЕЛИСК', zh: '红星方尖碑',
      x: -46, z: 6, w: 8, d: 8, h: 30, rot: 0,
      color: C.red, symbol: 'star', detail: 'obelisk', layer: 2,
      spec: 'H 30 · 8×8 · 抛光红混凝土',
      desc: '红色楔形动势的终点。方尖碑四面收分，顶部五角星以金色嵌条勾边；地面投影为带内接星形的红色方块，是平面构成中最小的强色块。'
    },
    {
      id: 'M-03', ru: 'КОЛЬЦО-ШЕСТЕРНЯ', zh: '齿轮纪念环',
      x: 46, z: -12, w: 24, d: 24, h: 9, rot: 0,
      color: C.gold, symbol: 'gear', detail: 'gear', layer: 3,
      spec: 'Ø 24 · 12 齿 · 铸铜混凝土',
      desc: '十二齿环形纪念构筑，象征五年计划的十二个月。俯视为纯粹的金色齿状圆环，体积视角中齿块拥有 9 单位厚度，内圈悬挑一圈检视步道，环心持续缓慢旋转。'
    },
    {
      id: 'M-04', ru: 'ТРИБУНА', zh: '阶梯检阅台',
      x: 0, z: 54, w: 42, d: 15, h: 11, rot: 0,
      color: C.concrete, symbol: 'steps', detail: 'steps', layer: 2,
      spec: '42×15 · 6 级 · 现浇混凝土',
      desc: '六级巨型阶梯面向中轴，平面上是六条等距横线组成的密排带；体积化后成为层层退台，每级侧面留有红色嵌条与编号刻字。'
    },
    {
      id: 'M-05', ru: 'АРКА ПОБЕДЫ', zh: '混凝土凯旋门',
      x: 0, z: -54, w: 36, d: 11, h: 23, rot: 0,
      color: C.concrete, symbol: 'arch', detail: 'arch', layer: 2,
      spec: '36×11 · H 23 · 双墩一梁',
      desc: '北侧入口。双墩夹一道深横梁，正面预留巨幅浮雕位。俯视图中用两个实心方块与一条横跨粗线表达，三维里可见墩体分缝、梁底肋与背面桁架。'
    }
  ]);
}
