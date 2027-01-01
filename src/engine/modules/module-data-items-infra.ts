/* GENERATED — 由 scripts/port-engine.mjs 从 legacy/js/data/items-infra.js 机械转换。
 * 函数体逐字保留（几何 / 时间轴 / 动画取值零改写）；仅 IIFE 包装换成 ESM install(RF)。
 * 不要手改本文件，改 legacy 后重跑生成器。 */
// @ts-nocheck
/* III / 工业基础设施 — 桁架、罐体、发射场 */
export function install(RF: any) {
  var C = RF.C;
  RF.register('infra', [
    {
      id: 'I-01', ru: 'ОПОРА ЛЭП', zh: '桁架输电塔',
      x: 74, z: 26, w: 11, d: 11, h: 36, rot: 0,
      color: C.ink, symbol: 'pylon', detail: 'pylon', layer: 3,
      spec: 'H 36 · 四腿桁架 · 钢',
      desc: '全城最高的人工构筑之一。俯视仅为带对角线的方形桁架符号；体积视角中四腿收分、横隔与交叉斜撑逐段生成，顶端横担向两侧挑出。'
    },
    {
      id: 'I-02', ru: 'СТАРТОВЫЙ СТОЛ', zh: '发射台',
      x: 64, z: -58, w: 32, d: 32, h: 7, rot: 0,
      color: C.grey, symbol: 'launchpad', detail: 'launchpad', layer: 3,
      spec: '32×32 · H 7 · 耐热混凝土',
      desc: '东北发射广场。平面为带导流槽十字与四角圆形基座的同心方；三维里有下沉导流坑、四座服务塔与环形检修栈桥。'
    },
    {
      id: 'I-03', ru: 'РАКЕТА-НОСИТЕЛЬ', zh: '运载火箭',
      x: 64, z: -58, w: 7, d: 7, h: 50, rot: 0,
      color: C.white, symbol: 'rocket', detail: 'rocket', layer: 3,
      spec: 'H 50 · Ø 7 · 白色箭体',
      desc: '竖立于发射台中心。平面只有一枚白色小圆与十字尾翼；三维里箭体分段、红色环带、四片尾翼与底部支撑臂全部展开，是全图纵向动势的顶点。'
    },
    {
      id: 'I-04', ru: 'СФЕРИЧЕСКИЙ БАК', zh: '球形储罐',
      x: 36, z: -72, w: 16, d: 16, h: 17, rot: 0,
      color: C.gold, symbol: 'sphere', detail: 'sphere', layer: 3,
      spec: 'Ø 16 · H 17 · 储气',
      desc: '金色球罐置于八边形支座上。俯视为圆加内外两圈，三维里以十六条经线分片与赤道环带构造，不追求写实光泽，只保留构成主义的分面秩序。'
    },
    {
      id: 'I-05', ru: 'ДЫМОВЫЕ ТРУБЫ', zh: '烟囱群',
      x: -62, z: -46, w: 13, d: 13, h: 29, rot: 0,
      color: C.ink2, symbol: 'chimney', detail: 'chimney', layer: 3,
      spec: '3×Ø 4 · H 29 · 耐火砖',
      desc: '三根收分圆筒成三角布置，红白环带交替。俯视是三枚同心小圆，三维里可见环带、顶部法兰与持续升起的几何烟粒。'
    },
    {
      id: 'I-06', ru: 'ТРУБОПРОВОД', zh: '管线走廊',
      x: 18, z: 80, w: 62, d: 7, h: 6, rot: 0,
      color: C.red2, symbol: 'pipeline', detail: 'pipeline', layer: 3,
      spec: '62×7 · H 6 · 双管',
      desc: '南侧架空双管走廊，每隔 10 单位一组门式支架。平面上是一条带等距短横刻的红色粗线；三维里管线抬升、支架落地，把平面"线"翻译成有重量的结构。'
    }
  ]);
}
