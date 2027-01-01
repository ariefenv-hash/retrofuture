/** legacy 引擎的公共 API 形状（只读契约；实现见 modules/，由 install-order.ts 顺序装配）。 */
export interface BuildState {
  time: number;
  playing: boolean;
  done: boolean;
  progress: number;
  phaseName: string;
  phaseZh: string;
  itemReveal: Record<string, number>;
  onDone: (() => void) | null;
}

export interface InteractionState {
  tFrom: number;
  tTo: number;
  tStart: number;
  tDur: number;
  shiftLocked: boolean;
  selected: string | null;
  hover: string | null;
  lastInput: number;
  cruiseOn: boolean;
}

export interface ProjectionState {
  t: number;
  yaw: number;
  pitch3: number;
  zoom: number;
  panX: number;
  panY: number;
  W: number;
  H: number;
}

/** 引擎句柄。任何字段都是 legacy 模块的活引用，不是快照。 */
export interface RFEngine {
  C: Record<string, string>;
  BLUEPRINT: Record<string, unknown>;
  S: ProjectionState;
  ITEMS: Array<Record<string, any>>;
  CATS: Record<string, { ru: string; zh: string; mark: string }>;
  SCENES: Record<string, any>;
  SCENE: string;
  BUILD: {
    state: BuildState;
    DUR: number;
    update: (dt: number) => void;
    seek: (p: number) => void;
    replay: () => void;
    configure: (...a: any[]) => void;
  };
  interaction: {
    init: () => void;
    update: (dt: number, timer: number) => void;
    shift: (force?: number) => void;
    select: (id: string | null) => void;
    setScene: (id: string) => void;
    state: InteractionState;
  };
  audio: { tick: () => void; click: () => void; shift: (b: boolean) => void; done: () => void; toggle: () => boolean; on: boolean };
  render2d: { draw: (...a: any[]) => void; ease: (x: number) => number };
  render3d: { draw: (...a: any[]) => void };
  updateMotion: (timer: number) => void;
  resizeProjection: (w: number, h: number, dpr: number) => void;
  activateScene: (id: string) => any;
  applyHUDText: (sc: any) => void;
  project: (x: number, y: number, z: number) => any;
  [key: string]: any;
}
