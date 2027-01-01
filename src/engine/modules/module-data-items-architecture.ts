/* GENERATED — 由 scripts/port-engine.mjs 从 legacy/js/data/items-architecture.js 机械转换。
 * 函数体逐字保留（几何 / 时间轴 / 动画取值零改写）；仅 IIFE 包装换成 ESM install(RF)。
 * 不要手改本文件，改 legacy 后重跑生成器。 */
// @ts-nocheck
/* II / 粗野主义建筑 — 混凝土体块与窗格阵列 */
export function install(RF: any) {
  var C = RF.C;
  RF.register('architecture', [
    {
      id: 'A-01', ru: 'КОРПУС 01', zh: '板楼 01 · 居住单元',
      x: -70, z: 44, w: 48, d: 11, h: 19, rot: 0,
      color: C.concrete, symbol: 'slab', detail: 'windows', layer: 2,
      spec: '48×11 · H 19 · 预制板',
      desc: '西南居住带第一排。平面为长矩形加等距窗格刻线；体积视角可见预制板分缝、外挑阳台带与屋顶设备层。'
    },
    {
      id: 'A-02', ru: 'КОРПУС 02', zh: '板楼 02 · 居住单元',
      x: -70, z: 60, w: 48, d: 11, h: 19, rot: 0,
      color: C.concrete, symbol: 'slab', detail: 'windows', layer: 2,
      spec: '48×11 · H 19 · 预制板',
      desc: '与 01 号平行重复，构成粗野主义最典型的节奏。重复不是单调，是秩序：三道长条在平面图中形成稳定的水平重力。'
    },
    {
      id: 'A-03', ru: 'КОРПУС 03', zh: '板楼 03 · 居住单元',
      x: -70, z: 76, w: 48, d: 11, h: 19, rot: 0,
      color: C.concrete, symbol: 'slab', detail: 'windows', layer: 2,
      spec: '48×11 · H 19 · 预制板',
      desc: '第三排末端设一处红色垂直交通核，是整片灰白体块中唯一的高饱和断点，呼应左上打入的红楔。'
    },
    {
      id: 'A-04', ru: 'ДОМ-КОЛЬЦО', zh: '环形住宅',
      x: 62, z: 52, w: 36, d: 36, h: 15, rot: 0,
      color: C.concrete, symbol: 'ring', detail: 'ring', layer: 2,
      spec: 'Ø 36 · H 15 · 闭合环',
      desc: '东南闭合环形住宅，内院为共享中庭。俯视为两道同心厚线，三维里是连续弧形墙体、径向窗格与屋顶环形步道。'
    },
    {
      id: 'A-05', ru: 'ПАВИЛЬОН МЕТРО', zh: '地下入口方体',
      x: -26, z: -64, w: 20, d: 15, h: 7, rot: 0,
      color: C.ink2, symbol: 'bunker', detail: 'bunker', layer: 3,
      spec: '20×15 · H 7 · 深色玄武岩',
      desc: '低伏的深色方体，平面上以炭黑实心块加四角切口表达；三维中有下沉入口坡道与顶部采光缝，是构图里最重的一块"墨"。'
    }
  ]);
}
