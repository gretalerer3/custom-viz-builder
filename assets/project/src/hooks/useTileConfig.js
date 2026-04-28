// Shared hook: palette fetching, configureVisualization, palette-change sync.
// Eliminates ~100 lines of boilerplate from each tile's 04_*Viz.js.
//
// Usage:
//   const tile = useTileConfig({ visualizationSDK, coreSDK, config, defaultConfig })
//   tile.paletteColors  — resolved hex array for the current palette
//   tile.applyConfig()  — re-run configureVisualization with current state
//
// The hook handles:
//   1. Fetching Looker color collections (once) and caching them
//   2. Calling configureVisualization on mount and when palette changes
//   3. Syncing bar/series color defaults when the palette changes
//   4. Restoring saved config on "Explore from here"
//
// For pivot column dropdowns, pass pivotColumns when they become available:
//   tile.setPivotColumns(data.pivotColumns)

import { useEffect, useRef, useCallback, useMemo } from 'react'
import {
  buildPaletteOptionsFromCollections,
  buildBarColorOptionsFromPalette,
  getPaletteColorsArray,
  getStaticPaletteValues,
} from '../utils/fetchColorPalettes'

export function useTileConfig({ visualizationSDK, coreSDK, config, defaultConfig }) {
  const paletteRef = useRef({
    values: defaultConfig.colorPalette?.values || getStaticPaletteValues(),
    default: defaultConfig.colorPalette?.default || 'richemont_media',
  })
  const pivotRef = useRef(null)
  const configRef = useRef(config)
  configRef.current = config
  const initializedRef = useRef(false)
  const lastPaletteRef = useRef(null)
  const didRestoreRef = useRef(false)

  const buildOptions = useCallback((current) => {
    current = current || {}
    const { values: palValues, default: palDefault } = paletteRef.current
    const paletteKey = current.colorPalette ?? palDefault
    const barOpts = buildBarColorOptionsFromPalette(paletteKey)
    const paletteHex = getPaletteColorsArray(paletteKey) || []
    const pivot = pivotRef.current

    const opts = { ...defaultConfig }

    if (opts.colorPalette) {
      opts.colorPalette = { ...opts.colorPalette, values: palValues, default: paletteKey }
    }
    if (opts.paletteColorsStrip) {
      opts.paletteColorsStrip = {
        ...opts.paletteColorsStrip,
        default: paletteHex.length > 0 ? paletteHex : opts.paletteColorsStrip.default,
      }
    }

    // Sync bar/series color defaults from palette
    const colorKeys = ['barColor1', 'barColor2', 'backBarColor', 'frontBarColor']
    colorKeys.forEach((key, i) => {
      if (opts[key]) {
        const fallback = i % 2 === 0 ? barOpts.defaultBack : barOpts.defaultFront
        opts[key] = {
          ...opts[key],
          values: barOpts.values,
          default: current[key] ?? fallback,
        }
      }
    })

    // Sync pivot dropdown options if available
    if (pivot?.values?.length > 0) {
      if (opts.pivotBackLabel) {
        opts.pivotBackLabel = {
          ...opts.pivotBackLabel,
          values: pivot.values,
          default: current.pivotBackLabel ?? pivot.defaultBack,
        }
      }
      if (opts.pivotFrontLabel) {
        opts.pivotFrontLabel = {
          ...opts.pivotFrontLabel,
          values: pivot.values,
          default: current.pivotFrontLabel ?? pivot.defaultFront,
        }
      }
    }

    // Preserve current values as defaults for all other options
    Object.keys(opts).forEach((key) => {
      if (colorKeys.includes(key) || key === 'colorPalette' || key === 'paletteColorsStrip') return
      if (key === 'pivotBackLabel' || key === 'pivotFrontLabel') return
      const def = opts[key]
      if (def && typeof def === 'object' && 'default' in def && current[key] != null) {
        opts[key] = { ...def, default: current[key] }
      }
    })

    return opts
  }, [defaultConfig])

  const applyConfig = useCallback((palValues, palDefault) => {
    if (!visualizationSDK) return
    if (palValues) paletteRef.current = { values: palValues, default: palDefault }
    const current = configRef.current || {}
    const opts = buildOptions(current)
    visualizationSDK.configureVisualization(opts)
  }, [visualizationSDK, buildOptions])

  // 1. Fetch palettes on mount
  useEffect(() => {
    if (!visualizationSDK || initializedRef.current) return

    const init = (values, defaultKey) => {
      initializedRef.current = true
      paletteRef.current = { values, default: defaultKey }
      const current = configRef.current || {}
      lastPaletteRef.current = current.colorPalette ?? defaultKey
      applyConfig(values, defaultKey)

      // Persist palette strip if the viz uses it
      if (defaultConfig.paletteColorsStrip) {
        const hex = getPaletteColorsArray(current.colorPalette ?? defaultKey) || []
        if (hex.length > 0) {
          visualizationSDK.setVisConfig({
            ...current,
            colorPalette: current.colorPalette ?? defaultKey,
            paletteColorsStrip: hex,
          })
        }
      }
    }

    if (coreSDK?.all_color_collections) {
      coreSDK
        .ok(coreSDK.all_color_collections())
        .then((collections) => {
          const { values, defaultKey } = buildPaletteOptionsFromCollections(collections)
          init(values, defaultKey)
        })
        .catch(() => {
          init(paletteRef.current.values, paletteRef.current.default)
        })
    } else {
      init(paletteRef.current.values, paletteRef.current.default)
    }
  }, [visualizationSDK, coreSDK, applyConfig, defaultConfig.paletteColorsStrip])

  // 2. Restore saved config once (e.g. "Explore from here")
  useEffect(() => {
    if (!visualizationSDK || !config || didRestoreRef.current) return
    if (config.colorPalette == null && config.pivotBackLabel == null) return
    didRestoreRef.current = true
    const hex = config.colorPalette ? getPaletteColorsArray(config.colorPalette) || [] : []
    visualizationSDK.setVisConfig({
      ...config,
      ...(hex.length > 0 && defaultConfig.paletteColorsStrip ? { paletteColorsStrip: hex } : {}),
    })
  }, [visualizationSDK, config, defaultConfig.paletteColorsStrip])

  // 3. React to palette change
  useEffect(() => {
    if (!visualizationSDK || config?.colorPalette == null) return
    if (config.colorPalette === lastPaletteRef.current) return
    lastPaletteRef.current = config.colorPalette

    applyConfig()

    const barOpts = buildBarColorOptionsFromPalette(config.colorPalette)
    const paletteHex = getPaletteColorsArray(config.colorPalette) || []
    const updates = { ...(config || {}), colorPalette: config.colorPalette }

    // Sync bar color defaults
    if (defaultConfig.backBarColor) {
      updates.backBarColor = barOpts.defaultBack
      updates.frontBarColor = barOpts.defaultFront
    } else if (defaultConfig.barColor1) {
      updates.barColor1 = barOpts.defaultBack
      updates.barColor2 = barOpts.defaultFront
    }

    if (defaultConfig.paletteColorsStrip && paletteHex.length > 0) {
      updates.paletteColorsStrip = paletteHex
    }

    visualizationSDK.setVisConfig(updates)
  }, [visualizationSDK, config?.colorPalette, applyConfig, defaultConfig])

  // setPivotColumns: call when pivot data changes
  const setPivotColumns = useCallback((pivotColumns) => {
    if (!pivotColumns?.length) return
    const values = pivotColumns.map((c) => ({ [c.label]: c.label }))
    const defaultBack = pivotColumns[0].label
    const defaultFront = pivotColumns.length > 1 ? pivotColumns[1].label : pivotColumns[0].label
    pivotRef.current = { values, defaultBack, defaultFront }
    applyConfig()
  }, [applyConfig])

  // Resolved palette colors for drawing
  const paletteKey = config?.colorPalette ?? paletteRef.current.default
  const paletteColors = useMemo(() => {
    const strip = config?.paletteColorsStrip
    if (Array.isArray(strip) && strip.length > 0) return strip
    return getPaletteColorsArray(paletteKey) || ['#004165', '#978859']
  }, [config?.paletteColorsStrip, paletteKey])

  return { paletteColors, applyConfig, setPivotColumns }
}
