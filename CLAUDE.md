# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repo layout

```
firstDesign/
├── app/                              # ← all live source lives here
├── design_handoff_geometry_tutor/    # original Claude-design prototype, REFERENCE ONLY
└── .github/workflows/deploy.yml      # GH Pages auto-deploy (must stay at repo root)
```

`design_handoff_geometry_tutor/` is the .jsx prototype Claude design exported. It is **not** the deployed code, not built, not imported. It is kept around as the visual / behavioral spec — see its `README.md` for design tokens, formulas data model, and interaction details.

The deploy workflow lives at the **repo root**, not under `app/`. GitHub Actions only picks up workflows from `.github/workflows/` at the repo root.

## Commands (run inside `app/`)

```bash
npm install
npm run dev              # Vite dev server, LAN-exposed (use Network URL on iPad)
npm run build            # tsc -b && vite build  → app/dist/
npm run preview          # serve dist/ locally
npm run lint             # eslint
npx tsc -b               # type-check only, no emit (useful before pushing)
```

There are no tests in this codebase yet. `npm run build` doubles as the CI gate — it runs `tsc -b` first and fails on type errors.

## Architecture

### Single-page React app, three layers

1. **Data** — [`app/src/formulas.ts`](app/src/formulas.ts): `FORMULA_LIBRARY` is the source of truth for all 7 formulas (parabola, circle, ellipse, sin, line, hyperbola, triangle). Each entry carries `params`, `knowledge`, `challenge`, plus pure functions: `sampleCurve` / `sampleCircle` / `sampleEllipse` / `sampleHyperbola` for points, `computeDerived` for live geometric quantities, `liveExpression` for the substituted expression. Adding a formula means appending to `FORMULA_LIBRARY` AND extending the four sampling/derive/expression functions to handle the new `id`.

2. **Rendering** — [`app/src/PlotCanvas.tsx`](app/src/PlotCanvas.tsx): theme-driven Canvas 2D plot. Handles DPR (`canvas.width = w * dpr` + `setTransform(dpr,...)`), pan/zoom, and touch. Pinch + pan touch listeners are registered as **native non-passive** via `addEventListener('touchmove', fn, { passive: false })` inside `useEffect`, NOT as React `onTouchMove` props — this is required so `preventDefault()` actually works on iPad Safari. React-prop touch handlers default to passive and let the page scroll/zoom.

3. **UI** — [`app/src/Chalkboard.tsx`](app/src/Chalkboard.tsx): the chalkboard skin (header + plot panel + formula/params/knowledge bottom row). The visual identity (chalkboard green, Caveat font, dashed borders, chalk-dust overlay) is a hard product requirement — do not strip it for "cleaner" CSS. Palette/showKnowledge/showChallenge/curveWidth/gridDensity are user-tunable via [`app/src/SettingsPanel.tsx`](app/src/SettingsPanel.tsx).

### Two non-obvious correctness rules

**Atomic formula switching.** Switching formula must update `formulaId` AND `params` in the same render — see `switchFormula` in [`Chalkboard.tsx`](app/src/Chalkboard.tsx). Doing this in two effects (set id, then `useEffect([formulaId])` resets params) lets the intermediate render see the new formula with stale param keys (e.g. parabola's `{a,b,c}` while formula is now `circle` which expects `{r,h,k}`). `liveExpression` then calls `.toFixed()` on `undefined` and crashes — symptom is "tabs other than parabola/ellipse/hyperbola won't open" because those happen to share param-key names with parabola.

**Tweaks persistence.** [`app/src/App.tsx`](app/src/App.tsx) loads/saves the `Tweaks` object to `localStorage` under key `geometry-tutor-tweaks`. Default values live in [`app/src/theme.ts`](app/src/theme.ts) `DEFAULT_TWEAKS`. New tweak fields must be added to both `Tweaks` type and `DEFAULT_TWEAKS` so the spread-merge in `loadTweaks` fills them in for users with stored older versions.

## Deployment

`main` branch auto-deploys to https://weilei0209.github.io/geometry-tutor/ via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). The workflow runs `npm ci && npm run build` inside `app/` and uploads `app/dist/` as the Pages artifact.

[`app/vite.config.ts`](app/vite.config.ts) sets `base: './'` so the same build works on user-pages (`username.github.io`) and project-pages (`username.github.io/repo`) without a path-aware rebuild. Don't change this to an absolute path unless you have a reason.

## Target device

Primary user is the maintainer's daughter on iPad Safari. When changing UI:
- Keep tap targets ≥44px when `window.innerWidth < 900` (compact mode).
- Test landscape AND portrait — bottom row collapses to one column in portrait/compact.
- Test pinch + pan on the canvas; the page itself must not zoom (relies on `touch-action: none` + non-passive listeners).
- iPad testing flow: `npm run dev` → terminal prints `Network: http://<IP>:5173/` → open that on the iPad on the same Wi-Fi.

## Stack constraints (decided, do not silently change)

- **No Desmos / external graphing libs.** The chalkboard look depends on owning the canvas. Adding Desmos would override the visual identity that's the product's whole point.
- **No Tailwind.** Inline styles + theme objects are the established pattern; consistency matters more than utility-class ergonomics here.
- **No router, no global store.** Single page, local React state only. If you find yourself wanting Redux/Zustand, push back and re-discuss first.
