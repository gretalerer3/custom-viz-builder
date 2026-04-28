# Visualization Style Guide: Visual Standards

## 1. Typography
Three font stacks depending on visualization type:

- **HTML-based (GridTable):** `"Roboto, 'Noto Sans', 'Noto Sans JP', 'Noto Sans CJK KR', Helvetica, Arial, sans-serif"`
- **KPI tiles, Liquid Gauge:** `"Open Sans", Helvetica, Arial, sans-serif`
- **D3/SVG viz (Bubble, Gantt):** `theme.fonts.body` from `@looker/design-tokens`

### Rules
- **Clamping is mandatory:** `Math.min(max, Math.max(min, computed))` for ALL font sizes.
- **Scaling:** Sizes MUST adapt to the container dimensions.
- **Weights:** 700 (KPI numbers, primary values), 600 (Labels, headers), 400 (Secondary text).

## 2. Color System
- **Palette Integration:** Use `useTileConfig` for palettes. Default: `richemont_media`.
- **Derived Colors:** 
    - Card background: `hexToRgba(paletteColor, 0.06)`
    - Card border: `hexToRgba(paletteColor, 0.2)`
- **Semantic Tokens:** `#4C535B` (Neutral text), `#707070` (Muted/KPI titles), `#2E7D32` (Positive), `#C62828` (Negative).

## 3. Containers & Spacing
- **Radius:** 4px (cards), 2px (bars), 6px (tooltips).
- **Shadows:** `0 2px 8px rgba(0,0,0,0.12)`.
- **Padding:** 20px (desktop), 8px 20px (compact).

## 4. Mobile Responsiveness (< 480px)
- **Breakpoint:** 480px.
- **Touch handling:** `touch-action: pan-x pan-y` on SVGs.
- **Font floor:** Minimum 7px on narrow screens.
- **Legends:** Move to bottom on mobile.

## 5. Empty States
Every viz MUST show a centered, descriptive message when no data is available.
- **Container:** Flex centered.
- **Color:** `#4C535B`.
- **Message:** Must be actionable (e.g., "Run a query to see data").
