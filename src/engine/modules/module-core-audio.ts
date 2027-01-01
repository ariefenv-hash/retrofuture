/* GENERATED — 由 scripts/port-engine.mjs 从 legacy/js/core/audio.js 机械转换。
 * 函数体逐字保留（几何 / 时间轴 / 动画取值零改写）；仅 IIFE 包装换成 ESM install(RF)。
 * 不要手改本文件，改 legacy 后重跑生成器。 */
// @ts-nocheck
/* audio.js — 低频机械音，全部实时合成，不依赖外部资源 */
export function install(RF: any) {
  'use strict';
  var ctx = null, on = true, master = null;
  function ensure() {
    if (ctx) return ctx;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0.075; master.connect(ctx.destination);
    } catch (e) { ctx = null; }
    return ctx;
  }
  function tone(freq, dur, type, vol, slide) {
    if (!on || !ctx) return;
    if (ctx.state === 'suspended') return;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), ctx.currentTime + dur);
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(vol || 0.4, ctx.currentTime + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g); g.connect(master);
    o.start(); o.stop(ctx.currentTime + dur + 0.02);
  }
  function noise(dur, vol) {
    if (!on || !ctx || ctx.state === 'suspended') return;
    var n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var src = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = 900;
    g.gain.value = vol || 0.25;
    src.buffer = buf; src.connect(f); f.connect(g); g.connect(master); src.start();
  }
  RF.audio = {
    tick: function () { tone(1100 + Math.random() * 260, 0.035, 'square', 0.10); },
    click: function () { ensure(); noise(0.06, 0.25); tone(180, 0.09, 'square', 0.3, 90); },
    shift: function (to3d) {
      ensure(); noise(0.16, 0.3);
      tone(to3d ? 90 : 240, 0.5, 'sawtooth', 0.35, to3d ? 320 : 70);
      setTimeout(function () { tone(to3d ? 440 : 180, 0.25, 'square', 0.18); }, 190);
    },
    done: function () { tone(220, 0.12, 'square', 0.25); setTimeout(function () { tone(330, 0.12, 'square', 0.25); }, 130); setTimeout(function () { tone(440, 0.3, 'square', 0.22); }, 260); },
    toggle: function () { on = !on; if (on) { ensure(); RF.audio.click(); } return on; },
    get on() { return on; }
  };
}
