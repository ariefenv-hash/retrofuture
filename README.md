# retrofuture · ОРБИТА-77

> **复古未来主义交互桌面屏保** —— 构成主义蓝图自动施工 → 连续投影插值进入体积 → 静置自动巡航。
> 标准 **Vite + React + TypeScript**，控制台由实验田 `md3e-try` 的 M3E drop-in 组件驱动。

**https://ariefenv-hash.github.io/retrofuture/**

---

## 致谢与来源

1. **首先感谢 Google 与 Material Design 团队**制作并开放 Material 3 / M3 Expressive 设计语言，以及 AOSP、MDC-Android、Material Color Utilities 中可核查的几何、令牌与取色真值。
2. 本站所用的组件来自 **实验田 `md3e-try`**：它没有套用官方成品网页版，而是把源码资源逐份取回、按移植标准重新实现了一遍，以这种方式重新体验这一套设计语言的实现过程。
3. 原始视觉内容来自 `retrofuture.zip`（«ОРБИТА-77» / «СЛОВО — ЗДАНИЕ» 两页可交互纪念性图页），本站只做工程化改写、组件贯穿与屏保编排，**没有改动任何几何、时间轴、字形与动画取值**。

原始 README 完整保留在 `docs/ORIGINAL-README.md`。

---

## 做了什么

### 1. 转为标准 Vite + React + TypeScript

原包是 19 个 `<script>` 顺序加载的 IIFE 全局模块（挂在 `window.RF`）。改写方式：

- `legacy/js/` **完整保留** 19 个原文件，作为唯一真源
- `scripts/port-engine.mjs` 机械转换为 `src/engine/modules/` 下 18 个 ESM `install(RF)` 模块：只替换 IIFE 包装首尾，**函数体逐字不动**
- `src/engine/modules/install-order.ts` 记录与原始 `index.html` `<script>` 顺序一致的安装序列（顺序敏感：`RF.C` → 物件注册 → `RF.S` → 渲染器 → 时间轴 → 交互）
- `src/engine/rf.ts` 装配成 ESM 单例；`src/engine/loop.ts` 由 `legacy/js/main.js` 改写主循环（TS 版，几何/音效阈值逐值一致）
- `index.html` 保留原蓝图 DOM（引擎的事件绑定、状态写入、索引与档案卡都依赖它），只移除 19 个 `<script>`，加入 `#root` 与 Vite 入口
- 4 份蓝图 CSS、59 个 `@font-face`、61 个字体分片原样进 `public/`，零联网依赖

### 2. 实验田组件贯穿

`src/drop-in/` 是母版 44 个文件的逐位副本（可用 `docs/BASELINE-SHA256.txt` 核对）。落地位置：

| 组件 | 用途 |
|---|---|
| `AospRippleSurface` | 主按钮、重播、两个场景按钮、全屏按钮的按压涟漪 |
| `AospExpressiveSlider` | 施工层回放（4dp 竖柄 / 16px 断隙 / stop indicator，非浏览器默认圆点） |
| `AospExpressiveSwitch` | 自动巡航 / 机械音 / 屏保编排三枚形变开关 |
| `M3LoadingIndicator` | 字体就绪前的七形循环载入指示器 |
| `buildM3Theme` + `hexToRgbaWave` | HCT 现场生成完整 M3 令牌，注入 `--m3-*`；取色方案改变时红楔强调色同步派生 |

**社区 10 色方案**（柔和 / 鲜活 / 表现 / 清透 / 单色系 / 虹彩 / 忠实 / 内容 / 果彩 / CMF）以 `ThemeVariant` 落地，前 4 项为 A13 基线与 ThemePicker 口径，后 6 项为 MCU 全量 / 社区拓展；默认 `fidelity`（忠实），种子色取原蓝图红 `#cf2b1d`，保证第一帧观感与原包一致。

引擎与 React 之间是**影子节点桥**：控制台只负责可见 UI 与调用，不复制任何引擎逻辑；原 `footer.controls` 与 `#boot` 视觉隐藏但保留为引擎的 DOM 契约。

### 3. 可交互桌面屏保

- 静置 **12 秒** → 控制台淡出，保留系统屏保式时钟、日期、工程编号与施工阶段角标
- 体积视角静置时缓慢环绕；**65 秒**自动切换图页（经由引擎自己的 `setScene`，保证红楔转场 / 索引 / 时间轴同步）
- 任意指针、键盘、滚轮、触摸输入即唤醒
- 「ПОЛНЫЙ ЭКРАН」进入全屏；屏保编排开关可随时关掉，退回纯手动观赏
- 原有交互全部保留：拖拽机位 / 滚轮缩放 / 空格互换投影 / Tab 换页 / R 重播 / 1·2·3 机位 / 点击物件出档案卡 / 施工层回放 / 自动巡航 / 音效开关

---

## 运行

```bash
npm install
npm run dev          # 开发
npm run build        # tsc --noEmit && vite build → dist/
npm run preview      # 预览产物
```

`vite.config.ts` 用 `base: './'`，产物在 GitHub Pages 子路径与 `file://` 直开都能用。

## 自检

```bash
npm run verify:engine    # 18 个生成模块逐字对 legacy + CSS/字体/drop-in/产物闭环
npm run verify:dropin    # 母版自带自检（43 文件 / 149 import / 0 悬空）
npm run verify:browser   # 真 Chrome + Playwright 34 项（需先起本地服务）
npm run port:engine      # 改了 legacy 之后重新生成 ESM 模块
```

浏览器验证覆盖：引擎施工进度、索引与标签生成、四套字体、画布非纯色、实验田竖柄与 6dp 断隙、3 枚开关、涟漪 canvas、10 套方案、转场与投影切换、场景切换、施工层回放、取色改变强调色、屏保淡出与唤醒、3 档视口零溢出、零报错零 404。证据在 `docs/verify-browser.json` 与 `docs/shot-*.png`。

## 部署

`.github/workflows/deploy-pages.yml`：Install → verify → build → `upload-pages-artifact` → `deploy-pages`，Pages 为 workflow 型部署。

---

## 如实留口

- 原包的两页几何、字形库、施工时间轴、机械音合成、命中检测**全部原样**，本站不宣称对它们做了改进。
- **唯一一处矢量改动**：原包 `#i-replay`（ПОВТОР 重播）的等粗折角是 `Γ` 形（拐角朝外戳左上），尖端方向与圆环切线矛盾，还挂了一块 `opacity:.5` 的灰楔块。前三轮在 10:30 斜角里手算坐标反复翻车，最终采纳「**12 点方向画正，再整体 rotate**」的干净重绘：`<g transform="rotate(-45 12 12)">` 内画 `M12 4 A8 8 0 1 1 4 12`（圆心 `(12,12)`、r=8、顺时针 270°）+ 等粗折角 `polyline 14.88,1.92 12,4 14.88,6.08`。折角顶点与弧起点同为 `(12,4)`（**gap 0，折角正接圆环**），旋转后尖端朝左下 ↙、两臂朝上/朝右成 `L` 形，与逆时针收口一致；`butt` + `miter` 保留硬朗观感，无填充楔块、无调试层。**这是显式取舍**：`#i-replay` 不再是原包逐值搬运（圆心、半径、包围盒均变），但角度与衔接由旋转变换保证，不再心算斜角坐标；`legacy/` 真源归档始终未动。定义只此一处，影子按钮与 React 控制台共用。
- `RF.C.red`（红楔）会随取色方案派生；纸 / 墨 / 金 / 暗红 / 混凝土等其余色板值不动，`fidelity` 方案下与原包一致。
- 屏保编排（自动换页、缓慢环绕、HUD 淡出、时钟角标）是本站新增的观赏层，位于 `src/App.tsx`，不写回引擎。
- 实验田组件用 Tailwind v4 原子类表达布局；本项目只引入 theme + utilities，不引入 preflight，以免覆盖蓝图 CSS。
- `legacy/js/main.js` 只作真源归档，运行时不再加载；`src/engine/loop.ts` 是它的 TS 改写。
- 10 套方案在 Web 端为纯 HCT 计算，无 Android overlay 权限门禁；CMF 只移植 palette 口径。
