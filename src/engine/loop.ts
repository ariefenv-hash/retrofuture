import { RF } from './rf';

/** 由 legacy/js/main.js 改写：单一场景主循环，一个画布 / 一套数据 / 两种投影。 */
export interface EngineLoop {
  stop: () => void;
}

export function startEngine(opts: {
  onReady?: () => void;
  onFrame?: (dt: number, timer: number) => void;
} = {}): EngineLoop {
  const cv = document.getElementById('stage') as HTMLCanvasElement | null;
  if (!cv) throw new Error('#stage 画布不存在');
  const ctx = cv.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('2D 上下文不可用');

  let dpr = 1;
  let last = 0;
  let lastTick = 0;
  let raf = 0;
  let stopped = false;

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = window.innerWidth, h = window.innerHeight;
    cv!.width = Math.floor(w * dpr);
    cv!.height = Math.floor(h * dpr);
    cv!.style.width = w + 'px';
    cv!.style.height = h + 'px';
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    RF.resizeProjection(w, h, dpr);
  }

  function loop(now: number) {
    if (stopped) return;
    const timer = now / 1000;
    const dt = last ? Math.min(0.05, timer - last) : 0;
    last = timer;

    RF.updateMotion(timer);
    RF.BUILD.update(dt);
    RF.interaction.update(dt, timer);
    opts.onFrame?.(dt, timer);

    // 施工音效：符号被"打印"出来时的一次轻响（与 legacy 逐值一致）
    if (RF.BUILD.state.playing && timer - lastTick > 0.13) {
      const st = RF.BUILD.state;
      for (let i = 0; i < RF.ITEMS.length; i++) {
        const r = st.itemReveal[RF.ITEMS[i].id];
        if (r > 0.42 && r < 0.72) { RF.audio.tick(); lastTick = timer; break; }
      }
    }

    RF.render2d.draw(ctx, RF.BUILD.state, timer);
    if (RF.S.t > 0.004) {
      const a = RF.render2d.ease(Math.min(1, RF.S.t * 1.25));
      RF.render3d.draw(ctx, timer, a);
    }
    raf = requestAnimationFrame(loop);
  }

  resize();
  window.addEventListener('resize', resize);
  RF.activateScene(RF.SCENE);
  RF.applyHUDText(RF.SCENES[RF.SCENE]);
  RF.interaction.init();

  // 等四套字体全部就绪再启动，保证构建动画第一帧就用到正式字形
  const preload = [
    document.fonts.load('900 40px "Unbounded"', 'БУДУЩЕЕ 1977 СЛОВО'),
    document.fonts.load('700 20px "Oswald"', 'ГОСПЛАН ВПЕРЁД ЛИСТ'),
    document.fonts.load('700 12px "IBM Plex Mono"', 'ЛИСТ 01/01 0123456789'),
    document.fonts.load('400 12px "Huiwen-HKHei"', '未来已在此向未来进发字构建筑总图进入体积重播构建')
  ];
  Promise.race([
    Promise.all(preload).then(() => document.fonts.ready),
    new Promise<void>(r => setTimeout(r, 3000))
  ]).then(() => {
    if (stopped) return;
    document.getElementById('boot')?.classList.add('gone');
    opts.onReady?.();
    raf = requestAnimationFrame(loop);
  });

  return {
    stop() {
      stopped = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    }
  };
}
