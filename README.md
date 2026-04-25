# 几何课堂 (Geometry Tutor)

为女儿做的 iPad 互动数学学习应用。React + TypeScript + Vite + Canvas 2D。

## 目录结构

```
firstDesign/
├── design_handoff_geometry_tutor/   # 原型设计稿 (来自 Claude design)
├── app/                              # 实际应用源码
└── .github/workflows/deploy.yml      # GitHub Pages 自动部署
```

## 开发

```bash
cd app
npm install
npm run dev          # http://localhost:5173, 同时监听局域网
npm run build        # 产出 app/dist/
npm run preview      # 本地预览构建产物
```

## iPad 测试

`npm run dev` 启动后终端会显示 `Network: http://<电脑 IP>:5173/`。
让 iPad 连同一个 WiFi，用 Safari 打开该地址即可。

手势：
- 单指拖动 → 平移坐标系
- 双指捏合 → 缩放
- 单指点按 → 显示坐标 + 十字线

## 部署到 GitHub Pages

1. 把整个 `firstDesign/` 目录 push 到 GitHub 仓库。
2. 在仓库的 **Settings → Pages → Build and deployment → Source** 选 *GitHub Actions*。
3. 之后每次 push 到 `main`，`.github/workflows/deploy.yml` 都会自动
   构建 `app/dist/` 并发布。

`vite.config.ts` 里设了 `base: './'`，所以同一份产物在 user-pages
(`username.github.io`) 或 project-pages (`username.github.io/repo`) 上都能跑，无需手动改 base 路径。
