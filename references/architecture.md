# Looker Viz Architecture: The 4-File Pattern

Each visualization MUST contain these four files in its component directory:

| File | Role | Key imports |
|------|------|-------------|
| `01_*_config.js` | Config options + data transformation | `../../utils/dataApi`, `../../utils/fetchColorPalettes` |
| `02_*_chart.js` | Pure JS/D3 drawing — NO React, NO Looker SDK | `d3-*` (modular), `../../utils/fetchColorPalettes` |
| `03_*Chart.js` | React wrapper: creates a ref, attaches ResizeObserver, calls draw on change | `./02_*_chart.js` |
| `04_*Viz.js` | Tile entry: ExtensionContext → data + config → chart | `./03_*Chart.js`, `./01_*_config.js`, `../../hooks/useTileConfig`, `../../hooks/useAuthorization` |

## 1. Config (`01_config.js`)
Handles Looker Explore panel controls and `getDataFromQuery`.
- **Key utility:** `getDataFromQuery(sdk)` returns the raw query data in a chart-friendly shape.
- **Dynamic labels:** Use `field.label_short` instead of static "Column 1".

## 2. Chart (`02_chart.js`)
Pure D3 logic.
- **Modular D3:** Use `import { select } from 'd3-selection'`, NEVER `import * as d3`.
- **Responsive:** All fonts and margins MUST scale based on the container size.

## 3. Wrapper (`03_Chart.js`)
React component managing the lifecycle.
- **ResizeObserver:** MUST trigger redraws on container size changes.
- **Cleanups:** Ensure SVG is cleared before redraw (`container.innerHTML = ''`).

## 4. Visualization Entry (`04_Viz.js`)
Looker Extension entry point.
- **useTileConfig:** Mandatory for palette and config management.
- **useAuthorization:** Mandatory for checking project permissions.
- **rendered():** Call `extensionSDK.rendered()` after D3 completes.

## 5. Registration
1. Import `04_*Viz` in `src/TileExtension.js`.
2. Add to `getDefaultRouteComponent` for `MountPoint.dashboardVisualization`.
