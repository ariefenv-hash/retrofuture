import { useState } from 'react';
import {
  AospExpressiveSlider,
  AospExpressiveSwitch,
  AospRippleSurface,
  type M3ThemeTokens,
  type RippleColorRGBA
} from '../drop-in';
import { SCHEMES, type Snapshot } from '../App';

interface Props {
  snap: Snapshot;
  theme: M3ThemeTokens;
  wave: RippleColorRGBA;
  variant: string;
  onVariant: (v: any) => void;
  screensaver: boolean;
  onScreensaver: (v: boolean) => void;
  fullscreen: boolean;
  onFullscreen: () => void;
  onWake: () => void;
}

/** 影子节点桥：原引擎把事件绑在 index.html 的静态 DOM 上，
 *  实验田组件只负责可见 UI 与调用，不复制任何引擎逻辑。 */
function clickShadow(id: string) {
  (document.getElementById(id) as HTMLElement | null)?.click();
}
function shadowLayer(): HTMLInputElement | null {
  return document.getElementById('layer') as HTMLInputElement | null;
}
function dispatchLayer(v: number) {
  const el = shadowLayer();
  if (!el) return;
  el.value = String(v);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}
function commitLayer() {
  const el = shadowLayer();
  if (!el) return;
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

const SWITCH_BASE = {
  mode: 'framework' as const,
  sparkleColor: { r: 1, g: 1, b: 1, a: 0.55 } as RippleColorRGBA,
  sparkleStrength: 0,
  distortionStrength: 0,
  systemUiShape: 'circle' as const,
  speedMultiplier: 1,
  densityScale: 2.1
};

export function SaverConsole(p: Props) {
  const { snap, theme, wave } = p;
  const [layer, setLayer] = useState(100);

  const onLayer = (v: number) => {
    setLayer(v);
    dispatchLayer(v);
    p.onWake();
  };
  const onLayerCommit = () => {
    commitLayer();          // 引擎 change 处理会把 #layer 复位 100 并继续施工
    setLayer(100);
    p.onWake();
  };

  return (
    <footer className="rf-console" aria-label="屏保控制台 · 实验田 M3E 组件">
      <div className="rf-console-row rf-console-main">
        <AospRippleSurface
          className={'rf-btn rf-main' + (snap.shiftLocked ? ' is-disabled' : '')}
          role="button" tabIndex={0} ariaLabel="切换二维与三维投影"
          ariaPressed={snap.toVolume}
          color={wave} mode="framework"
          onClick={() => { clickShadow('btn-shift'); p.onWake(); }}
        >
          <svg className="ico"><use href={snap.toVolume ? '#i-flat' : '#i-volume'} /></svg>
          {snap.toVolume ? 'ПЛОСКОСТЬ' : 'ОБЪЁМ'}
          <small>{snap.toVolume ? '回到平面' : '进入体积'}</small>
        </AospRippleSurface>

        <AospRippleSurface
          className="rf-btn" role="button" tabIndex={0} ariaLabel="重播构建动画"
          color={wave} mode="framework"
          onClick={() => { clickShadow('btn-replay'); p.onWake(); }}
        >
          <svg className="ico"><use href="#i-replay" /></svg> ПОВТОР <small>重播构建</small>
        </AospRippleSurface>

        <div className="rf-scene-sw" role="group" aria-label="场景切换">
          {(['orbita', 'slovo'] as const).map((id, i) => (
            <AospRippleSurface
              key={id}
              className={'rf-scene-btn' + (snap.scene === id ? ' on' : '')}
              role="button" tabIndex={0} ariaLabel={'切换到图页 ' + (i + 1)}
              ariaPressed={snap.scene === id}
              color={wave} mode="framework"
              onClick={() => {
                document.querySelector(`.scene-sw button[data-scene="${id}"]`)?.dispatchEvent(
                  new MouseEvent('click', { bubbles: true }));
                p.onWake();
              }}
            >
              <svg className="ico"><use href={i === 0 ? '#i-plan' : '#i-type'} /></svg>
              <b>0{i + 1}</b><span>{i === 0 ? 'ГЕНПЛАН' : 'СЛОВО'}</span>
            </AospRippleSurface>
          ))}
        </div>
      </div>

      <div className="rf-console-row rf-console-sub">
        <div className="rf-layer" onPointerUp={onLayerCommit} onKeyUp={onLayerCommit}>
          <AospExpressiveSlider
            label="СЛОЙ · 施工层回放"
            value={layer}
            min={0} max={100} step={1}
            size="xs" compact showStops unit="%"
            accentHex={theme.primary}
            theme={theme}
            onChange={onLayer}
          />
        </div>

        <div className="rf-switches">
          <div className="rf-switch-item">
            <span>АВТОПОКАЗ <small>自动巡航</small></span>
            <AospExpressiveSwitch
              checked={snap.cruiseOn}
              onChange={() => clickShadow('btn-cruise')}
              ariaLabel="自动巡航"
              waveColor={wave}
              accentHex={theme.primary}
              {...SWITCH_BASE}
            />
          </div>
          <div className="rf-switch-item">
            <span>ЗВУК <small>机械音</small></span>
            <AospExpressiveSwitch
              checked={snap.soundOn}
              onChange={() => clickShadow('btn-sound')}
              ariaLabel="机械音效"
              waveColor={wave}
              accentHex={theme.primary}
              {...SWITCH_BASE}
            />
          </div>
          <div className="rf-switch-item">
            <span>СКРИНСЕЙВЕР <small>屏保编排</small></span>
            <AospExpressiveSwitch
              checked={p.screensaver}
              onChange={p.onScreensaver}
              ariaLabel="屏保编排"
              waveColor={wave}
              accentHex={theme.primary}
              {...SWITCH_BASE}
            />
          </div>
        </div>

        <div className="rf-tools">
          <label className="rf-select-label">СХЕМА <small>取色方案</small>
            <select className="rf-select" value={p.variant} onChange={e => p.onVariant(e.target.value)}>
              {SCHEMES.map(s => <option key={s.id} value={s.id}>{s.zh} · {s.ru}</option>)}
            </select>
          </label>
          <AospRippleSurface
            className="rf-btn rf-tiny" role="button" tabIndex={0}
            ariaLabel="切换全屏" color={wave} mode="framework"
            onClick={p.onFullscreen}
          >
            <svg className="ico"><use href="#i-cruise" /></svg>
            {p.fullscreen ? 'ВЫХОД' : 'ПОЛНЫЙ ЭКРАН'}<small>{p.fullscreen ? '退出全屏' : '全屏屏保'}</small>
          </AospRippleSurface>
        </div>
      </div>

      <div className="rf-console-note">
        <span>{snap.done ? 'ГЕНПЛАН ГОТОВ · 视角互换已解锁' : 'ЗАМОК · 平面构建动画完成后解锁视角'}</span>
        <span>{snap.toVolume ? 'ПЕРСПЕКТИВА / 体积' : 'ОРТОГОНАЛЬ / 平面'}</span>
        <span className="rf-keys">拖拽机位 · 滚轮缩放 · 空格互换 · Tab 换页 · R 重播 · 1/2/3 机位</span>
      </div>
    </footer>
  );
}
