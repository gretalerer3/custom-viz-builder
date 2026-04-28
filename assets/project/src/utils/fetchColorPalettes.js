// =============================================================================
// fetchColorPalettes.js — Shared color palette utilities for Looker custom visualizations
// =============================================================================
//
// WHAT THIS FILE IS FOR
// ---------------------
// This module centralizes everything needed when a custom viz uses Looker
// color palettes to build its Explore options (dropdowns, color picks). Use
// it from any visualization that needs to show a "Color palette" dropdown
// (from the Looker Color Collections API or static fallbacks), resolve a
// palette key to hex arrays, and build bar/series color options from a
// chosen palette. Collections with id "legacy" are excluded. The default
// palette is always richemont_media.
//
// Main exports and what they do:
//
//   buildPaletteOptionsFromCollections(collections)
//     Call after coreSDK.ok(coreSDK.all_color_collections()). Returns
//     { values, defaultKey } where values is an array of { [displayLabel]: storedValue }
//     for the palette dropdown, and defaultKey is 'richemont_media'. Also fills
//     an internal cache so getPaletteColorsArray can resolve API-derived keys.
//
//   getPaletteColorsArray(key) → string[] | null
//     Resolve a palette key (e.g. "richemont_media" or "collectionId|paletteId")
//     to the full array of hex colors (from cache or PALETTE_COLORS).
//
//   getPaletteColorsForKey(key) → [string, string] | null
//     First two colors only (e.g. for back/front bar defaults).
//
//   buildBarColorOptionsFromPalette(paletteKey) → { values, defaultBack, defaultFront }
//     Option values for two color selects (back bar, front bar) plus defaults.
//
//   getStaticPaletteValues() → Array<{ [displayLabel]: storedValue }>
//     Static dropdown options when the Color Collections API is unavailable.
//
//   PALETTE_COLORS
//     Static fallback: palette key → hex[]. Includes richemont_media and
//     Looker palettes so getPaletteColorsArray always has fallbacks.
//
// Typical flow:
//   1. Tile calls coreSDK.ok(coreSDK.all_color_collections()), then
//      buildPaletteOptionsFromCollections(collections).
//   2. Tile passes the result into visualizationSDK.configureVisualization(...).
//   3. On palette change, use buildBarColorOptionsFromPalette(config.colorPalette).
//   4. In the chart: getPaletteColorsForKey(key) or getPaletteColorsArray(key)
//      to turn the stored key into hex colors for drawing.
//
// Used by: VisualizationTile, evolution_bar_config.js, evolution_bar_chart.js
// =============================================================================

// ---------------------------------------------------------------------------
// Static fallback palettes (when Color Collections API is unavailable)
// ---------------------------------------------------------------------------
// Keys must match the storedValue in getStaticPaletteValues() so that
// getPaletteColorsArray(key) can resolve them.

export const PALETTE_COLORS = {
  richemont_media: ['#004165', '#978859'],
}

// ---------------------------------------------------------------------------
// Internal cache: palette key → hex[] (filled by buildPaletteOptionsFromCollections)
// ---------------------------------------------------------------------------
// Shared across all callers so that once we load collections from the API,
// getPaletteColorsArray can resolve API-derived keys (e.g. "collectionId|paletteId").

let paletteColorsMap = {}

/**
 * Internal: extract the raw color array from a Looker categorical palette object.
 * Used only for bar/series-style viz (discrete colors per category), not sequential/diverging.
 * @param {object} palette - one entry from IColorCollection.categoricalPalettes
 * @returns {string[] | null} - array of hex strings, or null if invalid
 */
function colorsArrayFromDiscretePalette(palette) {
  const colors = palette?.colors
  if (!Array.isArray(colors) || colors.length < 2) return null
  return colors
}

/**
 * Build palette dropdown options from Looker Color Collections and fill the internal cache.
 * Call this after coreSDK.ok(coreSDK.all_color_collections()). On 404 or error, use
 * getStaticPaletteValues() and a static defaultKey (e.g. 'looker_blue_orange').
 *
 * @param {import('@looker/sdk').IColorCollection[]} collections - result of all_color_collections()
 * @returns {{ values: Array<{[displayLabel: string]: string}>, defaultKey: string }}
 *   - values: for config.colorPalette.values (each item is { [displayLabel]: storedValue })
 *   - defaultKey: suggested default for config.colorPalette.default
 */
export function buildPaletteOptionsFromCollections(collections) {
  paletteColorsMap = {}
  const values = []

  console.log('[fetchColorPalettes] Retrieved from API:', collections)

  if (!Array.isArray(collections)) {
    return { values: getStaticPaletteValues(), defaultKey: 'richemont_media' }
  }

  for (const coll of collections) {
    if (coll?.id === 'legacy') continue
    const collId = coll?.id ?? ''
    const collLabel =
      coll?.label != null && coll.label !== '' ? coll.label : collId || 'Collection'

    // We use only categorical palettes (discrete colors per category) for bar/series viz.
    if (Array.isArray(coll.categoricalPalettes)) {
      for (const pal of coll.categoricalPalettes) {
        const palId = pal?.id ?? ''
        const key = `${collId}|${palId}`
        const arr = colorsArrayFromDiscretePalette(pal)
        if (arr) {
          paletteColorsMap[key] = arr
          const displayLabel = `${collLabel}`
          values.push({ [displayLabel]: key })
        }
      }
    }
  }

  if (values.length === 0) {
    return { values: getStaticPaletteValues(), defaultKey: 'richemont_media' }
  }
  return { values, defaultKey: 'richemont_media' }
}

/**
 * Static palette options for the dropdown when the Color Collections API is unavailable.
 * Format matches Looker's expectation: array of { [displayLabel]: storedValue }.
 * Stored values must exist as keys in PALETTE_COLORS so getPaletteColorsArray can resolve them.
 *
 * @returns {Array<{[displayLabel: string]: string}>}
 */
export function getStaticPaletteValues() {
  return [
    { 'Richemont Media': 'richemont_media' },
    { 'Looker Blue / Orange': 'looker_blue_orange' },
    { 'Looker Purple / Green': 'looker_purple_green' },
    { 'Looker Blue / Coral': 'looker_blue_coral' },
    { 'Looker Charcoal / Blue': 'looker_charcoal_blue' },
    { 'Looker Green / Blue': 'looker_green_teal' },
  ]
}

/**
 * Resolve a palette key (from config.colorPalette) to the full array of hex colors.
 * Looks up the internal cache (filled by buildPaletteOptionsFromCollections) first,
 * then falls back to PALETTE_COLORS for static keys.
 *
 * @param {string} key - stored value from the palette dropdown (e.g. "looker_blue_orange" or "collId|palId")
 * @returns {string[] | null} - array of hex strings, or null if not found
 */
export function getPaletteColorsArray(key) {
  if (!key) return null
  if (paletteColorsMap[key]) return paletteColorsMap[key]
  if (PALETTE_COLORS[key]) return PALETTE_COLORS[key]
  return null
}

/**
 * Resolve a palette key to the first two colors only (e.g. for back bar and front bar defaults).
 * Uses getPaletteColorsArray under the hood.
 *
 * @param {string} key - value from config.colorPalette
 * @returns {[string, string] | null} - [color1, color2] or null if unavailable
 */
export function getPaletteColorsForKey(key) {
  const arr = getPaletteColorsArray(key)
  if (!arr || arr.length < 2) return null
  return [arr[0], arr[1]]
}

/**
 * Build option values and defaults for two color selects (e.g. "Back bar color", "Front bar color")
 * from a single palette key. Each option is { [displayLabel]: storedValue } with hex as both label
 * and value, so the Explore panel shows hex swatches. Use when bar/series colors must be restricted
 * to the chosen palette.
 *
 * @param {string} paletteKey - value from config.colorPalette
 * @returns {{ values: Array<{[displayLabel: string]: string}>, defaultBack: string, defaultFront: string }}
 */
export function buildBarColorOptionsFromPalette(paletteKey) {
  const colors = getPaletteColorsArray(paletteKey)
  if (!colors || colors.length < 2) {
    const fallback = getStaticPaletteValues()[0]
    const defaultKey = Object.values(fallback)[0]
    const fallbackColors =
      getPaletteColorsArray(defaultKey) || PALETTE_COLORS[defaultKey] || ['#178BCA', '#E97451']
    const values = fallbackColors.map((c) => ({ [c]: c }))
    return {
      values,
      defaultBack: fallbackColors[0],
      defaultFront: fallbackColors[1],
    }
  }
  const values = colors.map((c) => ({ [c]: c }))
  return {
    values,
    defaultBack: colors[0],
    defaultFront: colors[1],
  }
}

/**
 * Build option values for a single color select (e.g. "Text color") from a palette key.
 * Use for viz options that need one color per control (e.g. KPI tile text colors).
 * Returns the same values shape as buildBarColorOptionsFromPalette so the Explore panel shows palette swatches.
 *
 * @param {string} paletteKey - palette key (e.g. from getStaticPaletteValues()[0] or API)
 * @returns {{ values: Array<{[displayLabel: string]: string}>, default: string }}
 */
export function buildSingleColorOptionsFromPalette(paletteKey) {
  const barOpts = buildBarColorOptionsFromPalette(paletteKey)
  return {
    values: barOpts.values,
    default: barOpts.defaultBack ?? '#333333',
  }
}
