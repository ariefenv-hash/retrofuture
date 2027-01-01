/* main.js — 单一场景的主循环：一个画布、一套数据、两种投影 */
(function (RF) {
  'use strict';
  var cv, ctx, dpr = 1, last = 0, lastTick = 0;

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = window.innerWidth, h = window.innerHeight;
    cv.width = Math.floor(w * dpr); cv.height = Math.floor(h * dpr);
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    RF.resizeProjection(w, h, dpr);
  }

  function loop(now) {
    var timer = now / 1000;
    var dt = last ? Math.min(0.05, timer - last) : 0;
    last = timer;

    RF.updateMotion(timer);
    RF.BUILD.update(dt);
    RF.interaction.update(dt, timer);

    // 施工音效：符号被"打印"出来时的一次轻响
    if (RF.BUILD.state.playing && timer - lastTick > 0.13) {
      var st = RF.BUILD.state;
      for (var i = 0; i < RF.ITEMS.length; i++) {
        var r = st.itemReveal[RF.ITEMS[i].id];
        if (r > 0.42 && r < 0.72) { RF.audio.tick(); lastTick = timer; break; }
      }
    }

    RF.render2d.draw(ctx, RF.BUILD.state, timer);
    if (RF.S.t > 0.004) {
      var a = RF.render2d.ease(Math.min(1, RF.S.t * 1.25));
      RF.render3d.draw(ctx, timer, a);
    }
    requestAnimationFrame(loop);
  }

  function init() {
    cv = document.getElementById('stage');
    ctx = cv.getContext('2d', { alpha: false });
    resize();
    window.addEventListener('resize', resize);
    RF.activateScene(RF.SCENE);
    RF.applyHUDText(RF.SCENES[RF.SCENE]);
    RF.interaction.init();
    // 等四套字体全部就绪再启动，保证构建动画第一帧就用到正式字形
    var preload = [
      document.fonts.load('900 40px "Unbounded"', 'БУДУЩЕЕ 1977 СЛОВО'),
      document.fonts.load('700 20px "Oswald"', 'ГОСПЛАН ВПЕРЁД ЛИСТ'),
      document.fonts.load('700 12px "IBM Plex Mono"', 'ЛИСТ 01/01 0123456789'),
      document.fonts.load('400 12px "Huiwen-HKHei"', '未来已在此向未来进发字构建筑总图进入体积重播构建')
    ];
    Promise.race([
      Promise.all(preload).then(function () { return document.fonts.ready; }),
      new Promise(function (r) { setTimeout(r, 3000); })
    ]).then(function () {
      document.getElementById('boot').classList.add('gone');
      requestAnimationFrame(loop);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window.RF = window.RF || {});
