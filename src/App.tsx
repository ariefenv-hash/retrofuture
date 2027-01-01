import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { buildM3Theme, hexToRgbaWave, M3LoadingIndicator, type M3ThemeTokens, type ThemeVariant } from './drop-in';
import { RF } from './engine/rf';
import { startEngine } from './engine/loop';
import { SaverConsole } from './components/SaverConsole';
import { SaverStatus } from './components/SaverStatus';

/** 与社区 10 套方案同名的实验田 ThemeVariant（A13 基线 4 项 + MCU 全量/社区拓展 6 项）。 */
export const SCHEMES: { id: ThemeVariant; zh: string; ru: string }[] = [
  { id: 'tonal_spot', zh: '柔和', ru: 'TONAL SPOT' },
  { id: 'spritz', zh: '鲜活', ru: 'SPRITZ' },
  { id: 'expressive', zh: '表现', ru: 'EXPRESSIVE' },
  { id: 'vibrant', zh: '清透', ru: 'VIBRANT' },
  { id: 'monochromatic', zh: '单色系', ru: 'MONO' },
  { id: 'rainbow', zh: '虹彩', ru: 'RAINBOW' },
  { id: 'fidelity', zh: '忠实', ru: 'FIDELITY' },
  { id: 'content', zh: '内容', ru: 'CONTENT' },
  { id: 'fruit_salad', zh: '果彩', ru: 'FRUIT SALAD' },
  { id: 'cmf', zh: 'CMF', ru: 'CMF' }
];

const SEED = '#cf2b1d'; // 原蓝图 --red，默认 fidelity 方案下取色结果即构成主义红
const IDLE_MS = 12000;  // 静置 12s 进入屏保态（HUD 淡出）
const SCENE_MS = 65000; // 屏保编排：65s 自动换图页

export interface Snapshot {
  scene: string;
  t: number;
  done: boolean;
  shiftLocked: boolean;
  progress: number;
  phaseName: string;
  phaseZh: string;
  cruiseOn: boolean;
  soundOn: boolean;
  toVolume: boolean;
}

function snapshot(): Snapshot {
  return {
    scene: RF.SCENE,
    t: RF.S.t,
    done: RF.BUILD.state.done,
    shiftLocked: RF.interaction.state.shiftLocked,
    progress: RF.BUILD.state.progress,
    phaseName: RF.BUILD.state.phaseName,
    phaseZh: RF.BUILD.state.phaseZh,
    cruiseOn: RF.interaction.state.cruiseOn,
    soundOn: RF.audio.on,
    toVolume: RF.interaction.state.tTo > 0.5
  };
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [snap, setSnap] = useState<Snapshot>(() => snapshot());
  const [variant, setVariant] = useState<ThemeVariant>('fidelity');
  const [screensaver, setScreensaver] = useState(true);
  const [idle, setIdle] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const lastActivity = useRef(performance.now());
  const autoSceneTimer = useRef(0);
  const saverRef = useRef(screensaver);
  const idleRef = useRef(idle);
  saverRef.current = screensaver;
  idleRef.current = idle;

  // HCT → 完整 M3 令牌；把 --m3-* 注入根，供实验田组件与屏保层消费
  const theme: M3ThemeTokens = useMemo(() => buildM3Theme(SEED, variant, false), [variant]);
  useEffect(() => {
    const root = document.documentElement;
    (Object.keys(theme) as (keyof M3ThemeTokens)[]).forEach(k => {
      const v = theme[k];
      if (typeof v === 'string') root.style.setProperty('--m3-' + String(k).replace(/[A-Z]/g, m => '-' + m.toLowerCase()), v);
    });
    root.style.setProperty('--rf-accent', theme.primary);
    // 取色方案贯穿到画布：唯一调色板的红楔色随方案派生（纸/墨/金/暗红不动）
    RF.C.red = theme.primary;
  }, [theme, variant]);

  const wake = useCallback(() => { lastActivity.current = performance.now(); }, []);

  useEffect(() => {
    const engine = startEngine({
      onReady: () => setReady(true),
      onFrame: (dt) => {
        // 屏保编排：体积视角静置时缓慢环绕（只改引擎 yaw，不动任何渲染代码）
        if (saverRef.current && idleRef.current && RF.S.t > 0.5 && !RF.interaction.state.shiftLocked) {
          RF.S.yaw += dt * 0.035;
        }
        // 屏保编排：定时自动切换图页（经由引擎自己的 setScene，保证 wipe/索引/时间轴同步）
        autoSceneTimer.current += dt;
        if (saverRef.current && idleRef.current && autoSceneTimer.current * 1000 > SCENE_MS) {
          autoSceneTimer.current = 0;
          const other = RF.SCENE === 'orbita' ? 'slovo' : 'orbita';
          RF.interaction.setScene(other);
        }
      }
    });
    return () => engine.stop();
  }, []);

  // 引擎 → React 的轻量状态桥（100ms 轮询，不触碰引擎 DOM 写入）
  useEffect(() => {
    const id = window.setInterval(() => {
      setSnap(snapshot());
      const quiet = performance.now() - lastActivity.current > IDLE_MS;
      if (screensaver) setIdle(quiet);
      else setIdle(false);
    }, 100);
    return () => window.clearInterval(id);
  }, [screensaver]);

  // 任意输入唤醒屏保
  useEffect(() => {
    const handler = () => { wake(); autoSceneTimer.current = 0; };
    ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(e =>
      window.addEventListener(e, handler, { passive: true }));
    return () => ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(e =>
      window.removeEventListener(e, handler));
  }, [wake]);

  useEffect(() => {
    const onFs = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const toggleFullscreen = () => {
    wake();
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => undefined);
  };

  const wave = hexToRgbaWave(theme.primary, 0.22);

  return (
    <div className={'rf-overlay' + (idle ? ' rf-idle' : '') + (ready ? ' rf-ready' : '')}
         data-saver={screensaver ? 'on' : 'off'} data-idle={idle ? 'true' : 'false'}>
      <SaverStatus snap={snap} idle={idle} ready={ready} />

      <SaverConsole
        snap={snap}
        theme={theme}
        wave={wave}
        variant={variant}
        onVariant={(v) => { wake(); setVariant(v); }}
        screensaver={screensaver}
        onScreensaver={(v) => { wake(); setScreensaver(v); }}
        fullscreen={fullscreen}
        onFullscreen={toggleFullscreen}
        onWake={wake}
      />

      <div className={'rf-boot' + (ready ? ' gone' : '')} aria-hidden={ready}>
        <M3LoadingIndicator theme={theme} indicatorSize={34} containerSize={48} />
        <span>ОРБИТА-77</span>
        <small>ЗАГРУЗКА ГЕНПЛАНА / 总图载入 · M3E 七形加载指示器</small>
      </div>
    </div>
  );
}
