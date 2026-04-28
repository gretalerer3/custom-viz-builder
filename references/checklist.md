# Mandatory Checklist: Errors to NEVER Commit

## 1. Architecture Errors
- **NEVER** skip any of the 4 files (`01_config`, `02_chart`, `03_Wrapper`, `04_Viz`).
- **NEVER** put React code in `02_chart` or Looker SDK code in `02_chart` / `03_Wrapper`.
- **NEVER** forget to register in `src/TileExtension.js`.
- **NEVER** import `import * as d3 from 'd3'`. Use modular imports.

## 2. Color & Palette Errors
- **NEVER** forget to wire palette colors through `useTileConfig`.
- **NEVER** derive card backgrounds from raw hex — use `hexToRgba(paletteColor, 0.06)`.

## 3. Sizing & Scaling Errors
- **NEVER** use raw pixel font sizes without clamping.
- **NEVER** assume container dimensions are available on first render.

## 4. Configuration & Reactivity Errors
- **NEVER** forget `ResizeObserver` in `03_Wrapper`.
- **NEVER** assume `visualizationSDK` exists on first render.
- **NEVER** use unstable objects as `useMemo` dependencies without stabilizing them (e.g., derive a stable key from fields).
- **NEVER** call `applyConfig()` inside a render loop.
- **NEVER** trigger a redraw that changes the container size itself. Use `min-height: 0` and `overflow: hidden`.

## 5. Performance Errors
- **NEVER** set `performance.hints` to `'warning'` or `'error'` in webpack. Always use `hints: false`.
- **NEVER** create DOM elements in a render loop without clearing the container first (`container.innerHTML = ''`).
