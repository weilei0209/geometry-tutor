# Handoff: 几何教学交互原型 (Interactive Geometry Tutor)

## Overview
一个面向初中生的交互式几何学习页面。学生在页面上选择一个几何公式（抛物线、圆、椭圆、双曲线、直线、正弦曲线、三角形等），通过拖动滑块或输入数字调节关键参数，上方画布实时绘制对应的几何图形。提供配套的公式说明、知识点笔记、挑战题与实时计算量（顶点、焦点、周期、面积等），并支持参数的"动画演示"自动来回扫动。

整体视觉风格：**互动黑板**（深绿石板背景 + 木质边框 + 粉笔白色曲线 + 黄色高亮），手写感字体配合严谨的等宽字体。

## About the Design Files
本目录中的 HTML/JSX 文件是 **设计参考原型**，不是直接可用于生产的代码。它们使用 Babel + 浏览器内 React 加载，目的是展示视觉效果与交互行为。

请在目标代码库中按其既有规范（React + Vite/Next、Vue、SwiftUI 等）重新实现这些设计；如果项目尚未选定技术栈，建议使用 **React + TypeScript + Vite**，并将渲染层抽象成可复用的 `<PlotCanvas>` 组件 + `formulas` 配置对象，几乎可以照搬原型里的结构。

## Fidelity
**High-fidelity (hifi)** — 颜色、字号、字体、间距、边框、动画都已敲定。开发者应像素级还原视觉，并保留所有交互（触摸 / 鼠标 / 缩放 / 平移 / 参数动画 / 公式切换）。

## Target Platform
- **主要目标**：iPad（Safari），同时兼容桌面浏览器。
- **横屏布局**：图象在上 + 三栏（公式 / 参数 / 笔记）在下。
- **竖屏布局**：单列堆叠，便于阅读。
- **响应断点**：`window.innerWidth < 900` 视为紧凑模式（更大字号、≥44pt 触摸目标）。

---

## Screens / Views

整个原型只有一个页面，由 1 个标题栏 + 1 个图象画布 + 3 个底部信息栏组成。

### 1. 标题栏 Header
- **位置**：页面顶部。
- **左侧**：
  - 主标题 "✦ 几何课堂"，`Caveat` 42px (紧凑 32px)，颜色 `#fff8dc`，外发光 `text-shadow: 0 0 20px rgba(255,248,220,0.15)`。
  - 副标题 "~ {分类} · {公式名} ~"，18px (紧凑 15px)，颜色 `#ffd166`。
- **右侧（横屏）/ 下方（紧凑）**：公式选择按钮组
  - 每个按钮：圆角 18px，padding `5px 14px`（紧凑 `8px 16px`），最小高度 32 / 44px。
  - 未选中：背景透明，文字 `#fff8dc`，1.5px 虚线边框 `rgba(255,248,220,0.3)`。
  - 选中：背景 `rgba(255,209,102,0.2)`，文字 `#ffd166`，边框 `#ffd166`。

### 2. 图象画布 Plot Canvas
- **容器面板**：`rgba(255,248,220,0.04)` 背景 + 1.5px 虚线边框 `rgba(255,248,220,0.22)` + 4px 圆角 + 16px (紧凑 12px) 内边距。
- **画布尺寸**：宽度 = 视口可用宽 - 边距，高度横屏 ≤440px、竖屏 ≤420px (按 `vh * 0.45 / 0.35` 计算)。
- **画布内容**：
  - 背景填充：当前配色的 `bg1`（经典绿 `#2a4a3a`）。
  - 网格：`rgba(255,248,220, gridDensity * 0.08)`，线宽 0.6，每 1 单位一格。
  - 坐标轴：`rgba(255,248,220,0.55)`，线宽 1.4。
  - 轴数字：`Caveat` 12px，颜色 `rgba(255,248,220,0.6)`。
  - 曲线：粉笔白 `#fff8dc`，线宽由 tweak 控制（默认 2.6，当前调整为 3.2），`lineCap=round, lineJoin=round`。
  - 强调点（圆心、焦点）：黄色 `#ffd166` 实心圆，半径 3px。
  - 渐近线（双曲线）：黄色虚线 `[4,4]`。
- **悬停 / 触摸交互**：在曲线上显示十字准星 + 黄色实心点（半径 4px）+ `(x.xx, y.yy)` 坐标 tooltip（黑色半透明背景，黄色文字）。
- **平移与缩放**：
  - 鼠标：拖动平移、滚轮缩放（以光标为中心）。
  - 触摸：单指拖动、双指捏合缩放。
  - 缩放范围：8 ~ 120 像素 / 单位。
- **顶部右上角**：操作提示文字（紧凑屏隐藏）。

### 3. 公式栏 Formula Panel
- 标题 "📐 公式" — `Caveat` 22px (紧凑 19px)，颜色 `#ffd166`。
- **公式块**：手写体 28px (紧凑 26px)，居中，背景 `rgba(255,248,220,0.04)`，1px 虚线 `#ffd166AA` 边框，4px 圆角。
- **代入实值**：标签 16px / `rgba(255,248,220,0.65)`；值用 `JetBrains Mono` 13px / `#ffd166`，背景 `rgba(0,0,0,0.18)`。
- **★ 试一试 (挑战题)**：标签 18px / `#ff8c69`；正文 17px (紧凑 16px) / `#fff8dc`。可通过 tweak 隐藏。

### 4. 参数栏 Parameter Panel
- 标题 "⚙ 关键参数"。
- 每个参数一行，包含：
  - 参数符号（斜体手写体）+ 数字输入框 + ▶/■ 动画按钮（圆形 32 / 44px）。
  - 滑块：accent-color = 当前配色 accent，紧凑屏高 8px、桌面 4px。
  - 下方：min / 提示文字（参数含义） / max。
- **重置按钮** "↺ 擦掉重写"：透明背景，1.5px 虚线边框，圆角 18px。

### 5. 笔记栏 Knowledge Panel
- 标题 "✦ 笔记"。
- 每个知识点一行，黄色 "·" 前缀 + 17px (紧凑 16px) 正文，下虚线分隔。
- **实时计算**：根据当前参数派生的几何量（顶点、对称轴、判别式、周长、面积、焦距、离心率…）。`JetBrains Mono` 12 / 13px，每行键值对左右对齐。
- 可通过 tweak 隐藏整个面板。

---

## Design Tokens

### Palettes (Tweakable)
```ts
const palettes = {
  classic: {  // 经典绿（默认）
    bg1: '#2a4a3a', bg2: '#1a2e25',
    border: 'linear-gradient(135deg, #6b3e1a, #4a2a10)',
    curve: '#fff8dc', accent: '#ffd166', warn: '#ff8c69',
  },
  midnight: { // 午夜蓝
    bg1: '#1a2540', bg2: '#0d1424',
    border: 'linear-gradient(135deg, #3a3050, #1f1830)',
    curve: '#e8f0ff', accent: '#7dd3fc', warn: '#f0abfc',
  },
  slate: {    // 石板灰
    bg1: '#2a2a2e', bg2: '#161618',
    border: 'linear-gradient(135deg, #444, #222)',
    curve: '#fafafa', accent: '#facc15', warn: '#fb923c',
  },
};
```

### Typography
- 手写 / 标题 / 公式：`"Caveat", cursive`（Google Fonts，weights 400/500/600/700）
- 备用手写：`"Patrick Hand", cursive`
- 数字 / 等宽：`"JetBrains Mono", ui-monospace, monospace`

### Spacing & Sizing
- 外层 padding：26px（紧凑 14px）
- 木质边框：14px（紧凑 8px），`border-image` 渐变
- 面板 padding：16px（紧凑 12px）
- 面板间距：18px（紧凑 12px）
- 触摸目标最小：44pt（紧凑模式），32pt（桌面）

### Radius / Effects
- 面板圆角 4px；按钮圆角 14–18px；输入框 4px
- 黑板背景：`radial-gradient(ellipse at center, bg1 0%, bg2 100%)` + `inset 0 0 100px rgba(0,0,0,0.35)`
- 粉笔灰尘叠加（可关闭）：`radial-gradient(rgba(255,255,255,0.04) 1px, transparent 1px) 4px 4px` + `mix-blend-mode: screen`

---

## Formula Library (Data Model)

每条公式的数据结构：
```ts
interface Formula {
  id: string;           // 'parabola' | 'circle' | ...
  category: string;     // '解析几何' | '平面图形' | '三角函数'
  name: string;
  expr: string;         // 'y = a·x² + b·x + c'
  latex: string;        // 'y = ax^2 + bx + c'
  params: Param[];
  knowledge: string[];
  challenge: string;
}
interface Param {
  key: string; label: string;
  value: number; min: number; max: number; step: number;
  hint: string;
}
```

完整数据见 `geometry-engine.jsx` 顶部的 `FORMULA_LIBRARY`。包含 7 条：抛物线、圆、椭圆、正弦曲线、直线、双曲线、三角形。**全部内容（参数范围、知识点、挑战题文案）都是已敲定的产品文案，请原样保留。**

### Curve Sampling
不同公式用不同方法采样：
- **抛物线 / 直线 / 正弦曲线**：扫 `xMin → xMax`，按视口宽度采 240 个点。
- **圆 / 椭圆**：参数方程 `(cosθ, sinθ)`，120/160 个点。
- **双曲线**：用 `cosh/sinh` 参数化，左右两支分开绘制；额外画两条渐近线。
- **三角形**：把边 c 放在 x 轴 (0,0)→(c,0)，用余弦定理求 A 顶点，质心居中后画闭合三边。

### Derived Values (`computeDerived`)
根据当前参数计算实时显示量：
- 抛物线 → 顶点、对称轴、判别式
- 圆 → 圆心、半径、周长、面积
- 椭圆 → 长/短半轴、焦距 c、离心率
- 正弦 → 振幅、周期 T=2π/ω、初相
- 直线 → 斜率、倾角、x 截距
- 双曲线 → 实半轴、焦距、渐近线斜率、离心率
- 三角形 → 周长、面积（海伦）、半周长

---

## Interactions & Behavior

### Formula Switching
点击顶部公式按钮 → `setFormulaId(id)` → useEffect 重置 `params` 为该公式的默认值；动画状态清零。

### Parameter Editing
- **滑块**：实时 `onChange` 更新 params。
- **数字输入框**：失焦或输入时同步 params。
- **动画按钮 ▶**：点击进入正弦扫动模式 `v = min + (max-min) * (sin(elapsed*1.2)*0.5 + 0.5)`，requestAnimationFrame 驱动；再次点击 ■ 停止。同一时刻只有一个参数处于动画。
- **重置按钮**：`setAnimating(null)` + 恢复默认参数。

### Canvas Interaction
| 输入 | 行为 |
|---|---|
| 鼠标移动 | 显示坐标十字准星 + tooltip |
| 鼠标按住拖动 | 平移 |
| 滚轮 | 以光标为中心缩放 |
| 单指拖动 | 平移 + 显示坐标 |
| 双指捏合 | 缩放 |
| 触摸结束 | 1.5 秒后淡掉坐标 |

`touch-action: none` 防止页面整体跟手指滚动。

### Responsive
- `window.addEventListener('resize' / 'orientationchange', ...)` 重排。
- `isPortrait = h > w` → 底部三栏改为单列。
- `isCompact = w < 900` → 字号、按钮、滑块全部加大；隐藏画布右上角的提示文字。

### Tweaks (设计工具，最终产品可移除或改成"设置"菜单)
原型里的 `TweaksPanel` 暴露：palette / curveWidth / gridDensity / chalkDust / showKnowledge / showChallenge。**生产环境不必照搬这套面板**，但建议把 `palette` 与 `showKnowledge / showChallenge` 暴露成"设置"或老师端选项。

---

## State Management
单页面 React 状态即可，无需全局 store：
```ts
const [formulaId, setFormulaId] = useState('parabola');
const [params, setParams] = useState<Record<string, number>>(...);
const [animating, setAnimating] = useState<string | null>(null);
const [view, setView] = useState({ cx: 0, cy: 0, scale: 32 });  // PlotCanvas 内部
const [hover, setHover] = useState<{x:number;y:number} | null>(null);
const [vp, setVp] = useState({ w: innerWidth, h: innerHeight });
```

切换公式时 `useEffect([formulaId])` 重置 params；动画用 `useEffect([animating, formula])` + raf。

---

## Assets
**无外部图片资源**。所有图标都是 Unicode 字符（✦ ✎ ⚙ 📐 ★ → ↺ · ▶ ■）。字体来自 Google Fonts（Caveat / Patrick Hand / JetBrains Mono），生产环境建议自托管或保持 CDN 引用。

---

## Files in this bundle
| 文件 | 内容 |
|---|---|
| `几何教学原型.html` | 入口页面，挂载 React、加载所有 .jsx |
| `geometry-engine.jsx` | `FORMULA_LIBRARY` 数据 + 采样函数 + `<PlotCanvas>` + `computeDerived` + `liveExpression` |
| `skin-chalkboard.jsx` | 黑板风格皮肤（默认主题） |
| `tweaks-panel.jsx` | 设计期 Tweaks 面板，生产环境可移除 |

打开 `几何教学原型.html` 即可看到完整原型；建议开发者在还原时**先看 `geometry-engine.jsx`**（数据 + 渲染核心），再看 `skin-chalkboard.jsx`（视觉表达层）。

---

## Implementation Suggestions
1. 把 `FORMULA_LIBRARY` 抽成 JSON 或 TS 常量文件，便于后续扩充公式（教师可配置）。
2. `<PlotCanvas>` 用 hooks + Canvas 2D 实现，注意 DPR 处理（`canvas.width = w * dpr`，再 `ctx.setTransform(dpr,...)`）。
3. 配色 / 网格 / 曲线宽 等视觉变量用 CSS variables 或 theme 对象传入，便于切换。
4. 动画用 `requestAnimationFrame`，组件卸载时 cancel；切换公式或停止时清零 raf。
5. 移动端要测试：iPad Safari 横竖屏、双指捏合、键盘弹起时输入框不被遮挡。
6. 考虑后期接入 LaTeX 渲染（KaTeX）让公式更专业，原型里已经在数据层提供了 `latex` 字段。
