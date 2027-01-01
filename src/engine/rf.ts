import { INSTALLERS, INSTALL_SOURCES } from './modules/install-order';
import type { RFEngine } from './types';

/**
 * 把原先挂在 window.RF 上的 18 个 IIFE 模块装配成一个 ESM 单例。
 * INSTALLERS 的顺序与原始 index.html 的 <script> 顺序逐字一致
 * （顺序敏感：RF.C / RF.BLUEPRINT → 物件注册 → RF.S → 渲染器 → 时间轴 → 交互）。
 */
export function createRF(): RFEngine {
  const RF: any = {};
  INSTALLERS.forEach((install) => install(RF));
  RF.__installSources = INSTALL_SOURCES;
  return RF as RFEngine;
}

/** 全应用唯一引擎实例。Vite HMR 时保持模块单例语义。 */
export const RF: RFEngine = createRF();
