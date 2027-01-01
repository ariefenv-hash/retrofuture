/* GENERATED — 由 scripts/port-engine.mjs 从 legacy/js/data/items-propaganda.js 机械转换。
 * 函数体逐字保留（几何 / 时间轴 / 动画取值零改写）；仅 IIFE 包装换成 ESM install(RF)。
 * 不要手改本文件，改 legacy 后重跑生成器。 */
// @ts-nocheck
/* IV / 宣传与标识 — 标语塔、浮雕、徽记 */
export function install(RF: any) {
  var C = RF.C;
  RF.register('propaganda', [
    {
      id: 'P-01', ru: 'БАШНЯ ЛОЗУНГА', zh: '标语巨塔',
      x: -48, z: -22, w: 28, d: 9, h: 38, rot: 0,
      color: C.red, symbol: 'banner', detail: 'banner', layer: 4,
      spec: '28×9 · H 38 · 搪瓷钢板',
      desc: '红色巨型牌面，正面排布西里尔大标语。俯视是一条斜切红色粗带加两枚支座圆；三维里牌面立起，露出背部三角桁架、检修梯与探照灯组。'
    },
    {
      id: 'P-02', ru: 'СТЕНА ПЛАКАТА', zh: '海报墙',
      x: 48, z: 30, w: 32, d: 7, h: 17, rot: 0,
      color: C.paper2, symbol: 'poster', detail: 'poster', layer: 4,
      spec: '32×7 · H 17 · 分格展墙',
      desc: '六格连续宣传展墙，每格一幅几何海报。平面上以六等分矩形与斜线表达；三维里格框有厚度，海报图案在斜视角下仍保持平面纯色，不添加光影渐变。'
    },
    {
      id: 'P-03', ru: 'РЕЛЬЕФ «КОЛОС»', zh: '麦穗浮雕板',
      x: -20, z: 30, w: 24, d: 9, h: 13, rot: 0,
      color: C.gold, symbol: 'wheat', detail: 'wheat', layer: 4,
      spec: '24×9 · H 13 · 铸铜浮雕',
      desc: '金色麦穗与齿轮交叠的浮雕板，致敬苏维埃纹章体系。俯视是密集平行刻线加中轴麦穗符号；三维里浮雕凸起、背板分格，并有独立基座。'
    },
    {
      id: 'P-04', ru: 'ПЛОЩАДЬ ЭМБЛЕМЫ', zh: '星徽广场',
      x: -22, z: -34, w: 19, d: 19, h: 2, rot: 0,
      color: C.red, symbol: 'emblem', detail: 'emblem', layer: 4,
      spec: '19×19 · 地面镶嵌',
      desc: '低伏的红色方形铺地，中央嵌金色五角星与环带。它几乎不"立起来"——正是这种贴地的平面性，让体积视角里仍保留一块纯粹的二维色域。'
    },
    {
      id: 'P-05', ru: 'ЗНАК №07', zh: '编号界碑',
      x: 24, z: 8, w: 7, d: 7, h: 13, rot: 0,
      color: C.ink, symbol: 'marker', detail: 'marker', layer: 4,
      spec: '7×7 · H 13 · 铸铁',
      desc: '刻有「07」的黑色界碑，是中轴与轨道环之间的比例标尺。俯视为黑色小方块内嵌白色数字；三维里四面刻字并有一圈金色顶箍。'
    }
  ]);
}
