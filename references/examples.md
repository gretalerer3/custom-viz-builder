# Example: Dimension Bubble Chart (The Golden Standard)

This visualization serves as the reference for complex, responsive D3 visualizations. It implements a pivot-based scatter/bubble matrix.

## 01_config.js (Custom Data Shape)
Unlike simple charts, this requires custom logic to extract a pivot matrix.

```js
export const getDataFromQuery = (visualizationSDK) => {
  const queryResponse = visualizationSDK?.queryResponse
  if (!queryResponse?.data?.length) return empty()

  const { data } = queryResponse
  const fieldDimensions = getAllDimensionFields(queryResponse)
  const fieldPivots = queryResponse.fieldPivots || []
  const measureField = queryResponse.fieldMeasureLike[0]

  // ... extract rowLabels, colLabels, and matrix[row][col] ...
  return { rowLabels, colLabels, matrix, valueFormat: measureField.value_format }
}
```

## 02_chart.js (Responsive D3 Scaling)
Key feature: `responsiveScale` function that adjusts font sizes and margins based on container width/height.

```js
function responsiveScale(width, height) {
  const ref = Math.min(width, height)
  if (ref < 480) return 0.5 // Mobile
  if (ref < 600) return 0.8 // Tablet
  return 1.0 // Desktop
}

export const drawBubbleChart = (svg, data, config, paletteColors) => {
  const scale = responsiveScale(width, height)
  const axisLabelSize = Math.round(config.axisLabelSize * scale)
  // ... all drawing logic uses the scale factor ...
}
```

## 03_Wrapper.js (ResizeObserver)
Mandatory for React tiles to ensure D3 redraws when the dashboard tile is resized.

```js
useEffect(() => {
  const observer = new ResizeObserver(() => setResizeTick((t) => t + 1))
  observer.observe(ctrRef.current)
  return () => observer.disconnect()
}, [])
```

## 04_Viz.js (Extension Context & Authorization)
Uses `useAuthorization` to protect the visualization and `useTileConfig` for palette management.
