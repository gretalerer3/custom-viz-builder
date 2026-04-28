// =============================================================================
// dataApi.js — Looker query data helpers for custom visualizations
// =============================================================================
//
// Lives in utils/ so all custom viz components (and the standard template) can
// share it. Do not copy this file into your viz folder — import from here.
//
// WHERE TO USE (standard template):
//   • Tile (e.g. VizTile.js): Call getDataFromQuery(visualizationSDK) or
//     getTableDataFromQuery(visualizationSDK), then pass the result to your
//     chart/table component. Import: from '../../utils/dataApi'
//   • Viz config (e.g. viz_config.js): Re-export getDataFromQuery from here so
//     the tile can import "getDataFromQuery" from the config. Import: from '../../utils/dataApi'
//   • Chart or table component: Use helpers (getCellValue, getCellDisplayString,
//     getCellForColumn) when rendering. Import: from '../../utils/dataApi'
//
// getDataFromQuery(sdk) — For charts. Returns Basic Chart or Grouped Chart package.
// getTableDataFromQuery(sdk) — For tables. Returns columns + rows (+ totalRow/subtotalRows).
// Helpers: isPivotCell, getCellValue, getCellDisplayString, getCellForColumn (see JSDoc).
// Field options for "pick a field" dropdowns: getFieldSelectOptions, getDimensionFieldSelectOptions, getMeasureFieldSelectOptions.
// =============================================================================

/**
 * Build a single select option { [displayLabel]: fieldName } for a field (dimension or measure).
 * @param {{ name: string, label?: string, label_short?: string }} field
 * @returns {{ [string]: string }}
 */
function fieldToSelectOption(field) {
  const label = field?.label_short || field?.label || field?.name || ''
  return { [label]: field?.name ?? '' }
}

/**
 * Return all dimension fields including dimension-like table calculations
 * (custom dimensions). Standard `fieldDimensions` omits these; they live in
 * `fieldTableCalculations`. Any table calc NOT already in `fieldMeasureLike`
 * is treated as dimension-like.
 * @param {object} queryResponse
 * @returns {object[]}
 */
export function getAllDimensionFields(queryResponse) {
  const dims = queryResponse?.fieldDimensions ?? queryResponse?.fields?.dimension_like ?? []
  const tableCalcs = queryResponse?.fieldTableCalculations ?? queryResponse?.fields?.table_calculations ?? []
  if (!tableCalcs.length) return dims
  const measures = queryResponse?.fieldMeasureLike ?? queryResponse?.fields?.measure_like ?? []
  const known = new Set([...dims, ...measures].map((f) => f?.name).filter(Boolean))
  const customDims = tableCalcs.filter((f) => f?.name && !known.has(f.name))
  return customDims.length ? [...dims, ...customDims] : dims
}

/**
 * Get all query fields (dimensions + measures) as select options for Explore dropdowns.
 * Use when a viz needs "pick a field" (e.g. KPI tile: Main Value, Comparison). Same format as Evolution Bar pivot column options.
 * @param {object} queryResponse - visualizationSDK.queryResponse
 * @param {{ includeNone?: boolean }} options - includeNone: prepend { None: '' } (default true)
 * @returns {Array<{[displayLabel: string]: string}>} values for display: 'select'
 */
export function getFieldSelectOptions(queryResponse, options = {}) {
  const { includeNone = true } = options
  const dimensionLike = queryResponse?.fieldDimensions ?? queryResponse?.fields?.dimension_like ?? []
  const measureLike = queryResponse?.fieldMeasureLike ?? queryResponse?.fields?.measure_like ?? []
  const tableCalcs = queryResponse?.fieldTableCalculations ?? queryResponse?.fields?.table_calculations ?? []
  const seen = new Set([...dimensionLike, ...measureLike].map((f) => f?.name).filter(Boolean))
  const extraCalcs = tableCalcs.filter((f) => f?.name && !seen.has(f.name))
  const allFields = [...dimensionLike, ...measureLike, ...extraCalcs]
  const opts = allFields.map((f) => fieldToSelectOption(f))
  return includeNone ? [{ None: '' }, ...opts] : opts
}

/**
 * Get only dimension fields as select options.
 * @param {object} queryResponse - visualizationSDK.queryResponse
 * @param {{ includeNone?: boolean }} options - includeNone (default true)
 * @returns {Array<{[displayLabel: string]: string}>}
 */
export function getDimensionFieldSelectOptions(queryResponse, options = {}) {
  const { includeNone = true } = options
  const allDimensions = getAllDimensionFields(queryResponse)
  const opts = allDimensions.map((f) => fieldToSelectOption(f))
  return includeNone ? [{ None: '' }, ...opts] : opts
}

/**
 * Get only measure-like fields as select options.
 * @param {object} queryResponse - visualizationSDK.queryResponse
 * @param {{ includeNone?: boolean }} options - includeNone (default true)
 * @returns {Array<{[displayLabel: string]: string}>}
 */
export function getMeasureFieldSelectOptions(queryResponse, options = {}) {
  const { includeNone = true } = options
  const measureLike = queryResponse?.fieldMeasureLike ?? queryResponse?.fields?.measure_like ?? []
  const opts = measureLike.map((f) => fieldToSelectOption(f))
  return includeNone ? [{ None: '' }, ...opts] : opts
}

/**
 * Is this cell a pivot cell (object of pivotKey -> { value })?
 * @param {*} cell - cell from a row[fieldName]
 * @returns {boolean}
 */
export const isPivotCell = (cell) =>
  cell != null &&
  typeof cell === 'object' &&
  !Object.prototype.hasOwnProperty.call(cell, 'value')

/**
 * Get numeric value from a cell (or from PivotCell[pivotKey]).
 * @param {*} cell - simple cell or PivotCell[pivotKey]
 * @returns {number}
 */
export const getCellValue = (cell) => {
  if (cell == null) return 0
  const v = cell?.value != null ? cell.value : cell
  return Number(v) || 0
}

/**
 * Get a display string from any cell (dimension or measure). Use in table viz.
 * For pivot cells, pass the sub-cell (e.g. cell[pivotKey]) not the whole pivot object.
 * @param {*} cell - simple cell or PivotCell[pivotKey]
 * @returns {string}
 */
export const getCellDisplayString = (cell) => {
  if (cell == null) return ''
  const v = cell?.value != null ? cell.value : cell
  return String(v ?? '')
}

/**
 * Get the cell for a column from a row (or totalRow / subtotalRow). Use with getCellValue or getCellDisplayString.
 * @param {object} row - row object (field name → cell)
 * @param {{ fieldName: string, pivotKey?: string }} column - from getTableDataFromQuery columns
 * @returns {*} cell value (use getCellValue(cell) or getCellDisplayString(cell) for display)
 */
export const getCellForColumn = (row, column) => {
  if (!row || !column?.fieldName) return null
  const cell = row[column.fieldName]
  if (column.pivotKey != null) return cell?.[column.pivotKey] ?? null
  return cell
}

/**
 * Build chart-ready data from visualizationSDK.queryResponse.
 * Call from your tile; pass the result to your chart component.
 *
 * RETURNS one of two packages:
 *   • "Grouped Chart" — when the Explore has a pivot on columns. Use for evolution bars, grouped bars, legend-based series.
 *   • "Basic Chart"  — when there is no pivot. Use for single-series bar, line, area, pie.
 *
 * @param {object} visualizationSDK - from ExtensionContext40
 * @returns {object} either Grouped Chart package (isPivot: true) or Basic Chart package (isPivot: false)
 */
export const getDataFromQuery = (visualizationSDK) => {
  const queryResponse = visualizationSDK?.queryResponse
  if (!queryResponse?.data?.length) return emptyData()

  const { data } = queryResponse
  const fieldPivots = queryResponse.fieldPivots || []
  const fieldDimensions = getAllDimensionFields(queryResponse)
  const fieldMeasureLike = queryResponse.fieldMeasureLike || []
  const dimensionField = fieldDimensions[0]
  const measureField = fieldMeasureLike[0]

  if (!measureField) {
    return emptyData()
  }

  const firstRow = data[0]
  const measureCell = firstRow[measureField.name]
  const isPivot = isPivotCell(measureCell)

  if (isPivot && dimensionField) {
    // --- GROUPED CHART PACKAGE ---
    // WHEN TO USE: Explore has a pivot (e.g. dimension in "Pivot" or columns). Use for evolution bars, grouped bars, legend series.
    const pivotKeys = Object.keys(measureCell || {}).filter((k) => !k.startsWith('_'))
    const pivotConfig = fieldPivots[0] || {}
    const pivotData = pivotConfig.data || {}
    const pivotColumns = pivotKeys.map((key) => ({
      key,
      label: pivotData[key] != null ? String(pivotData[key]) : key,
    }))

    const rowDimensionName = dimensionField.name
    const rowDimensionLabels = data.map((row) => {
      const cell = row[dimensionField.name]
      return cell?.value != null ? String(cell.value) : String(cell ?? '')
    })

    const measureValues = data.map((row) => {
      const cell = row[measureField.name]
      if (!isPivotCell(cell)) return pivotKeys.map(() => 0)
      return pivotKeys.map((pivotKey) => getCellValue(cell[pivotKey]))
    })

    // RETURNS: The "Grouped Chart" Package
    //   rowDimensionLabels: Labels for the bottom of the chart (e.g. ["F", "M"]).
    //   pivotColumns: Names of the groups/legend (e.g. ["Brasil", "United States"] or ["2023", "2024"]).
    //   measureValues: Nested list of heights, one array per row (e.g. [[5855, 9072], [5798, 9087]]).
    //   isPivot: true tells the chart to use pivotColumns and measureValues (e.g. two bars per row).
    return {
      isPivot: true,
      pivotColumns,
      rowDimensionName,
      rowDimensionLabels,
      measureName: measureField.name,
      measureValues,
      valueFormat: measureField.value_format ?? null,
      categories: [],
      values: [],
    }
  }

  
  if (!dimensionField) {
    return {
      ...emptyData(),
      valueFormat: measureField.value_format ?? null,
    }
  }

  // --- BASIC CHART PACKAGE ---
  // WHEN TO USE: Explore has one dimension + one measure, no pivot. Use for single-series bar, line, area, pie.
  const categories = data.map((row) => {
    const cell = row[dimensionField.name]
    return cell?.value != null ? String(cell.value) : String(cell ?? '')
  })
  const values = data.map((row) => getCellValue(row[measureField.name]))

  // RETURNS: The "Basic Chart" Package
  //   categories: Simple list of labels for the axis (e.g. ["F", "M"]).
  //   values: Simple list of numbers (e.g. [14927, 14885]).
  //   isPivot: false tells the chart to ignore pivot and use categories + values only.
  return {
    categories,
    values,
    valueFormat: measureField.value_format ?? null,
    isPivot: false,
    pivotColumns: [],
    rowDimensionName: null,
    rowDimensionLabels: [],
    measureName: null,
    measureValues: [],
  }
}

function emptyData() {
  return {
    categories: [],
    values: [],
    valueFormat: null,
    isPivot: false,
    pivotColumns: [],
    rowDimensionName: null,
    rowDimensionLabels: [],
    measureName: null,
    measureValues: [],
  }
}

/**
 * Fetch all columns and all rows for a custom table visualization, including
 * totals and subtotals when the Explore has them enabled.
 *
 * Returns:
 *   - columns: Array<{ id, label, fieldName, pivotKey?, type, value_format?, is_total? }>
 *     Dimensions first, then measures. Pivoted measures get one column per pivot value.
 *     is_total is set for pivot columns when the pivot config has is_total (e.g. "Total" column).
 *   - rows: queryResponse.data (detail rows only; exclude total/subtotal if you use totalRow/subtotalRows).
 *   - totalRow: optional single row object for the grand total (when present on raw response).
 *   - subtotalRows: optional array of row objects for subtotals (when present on raw response).
 *
 * Use getCellValue(row[col.fieldName]) or getCellValue(row[col.fieldName]?.[col.pivotKey])
 * and getCellDisplayString() for display. Same for totalRow and each subtotalRow.
 *
 * @param {object} visualizationSDK - from ExtensionContext40
 * @returns {{ columns: object[], rows: object[], totalRow?: object, subtotalRows?: object[] }}
 */
export const getTableDataFromQuery = (visualizationSDK) => {
  const queryResponse = visualizationSDK?.queryResponse
  const rawResponse = visualizationSDK?.visualizationData?.queryResponse
  const data = queryResponse?.data || []
  const fieldDimensions = getAllDimensionFields(queryResponse)
  const fieldMeasureLike = queryResponse?.fieldMeasureLike || []
  const fieldPivots = queryResponse?.fieldPivots || []

  const columns = []
  let colId = 0

  fieldDimensions.forEach((field) => {
    columns.push({
      id: `col-${colId++}`,
      label: field.label ?? field.name,
      fieldName: field.name,
      type: 'dimension',
      value_format: null,
    })
  })

  fieldMeasureLike.forEach((measure) => {
    const firstRow = data[0]
    const cell = firstRow?.[measure.name]
    const pivoted = isPivotCell(cell)

    if (pivoted && cell) {
      const pivotKeys = Object.keys(cell).filter((k) => !k.startsWith('_'))
      const pivotConfig = fieldPivots[0] || {}
      const pivotData = pivotConfig.data || {}
      const pivotHasTotal = !!pivotConfig.is_total
      pivotKeys.forEach((key) => {
        const label = pivotData[key] != null ? String(pivotData[key]) : key
        const isTotalCol = pivotHasTotal && (label === 'Total' || key === 'Total' || String(key).toLowerCase() === 'total')
        columns.push({
          id: `col-${colId++}`,
          label,
          fieldName: measure.name,
          pivotKey: key,
          type: 'measure',
          value_format: measure.value_format ?? null,
          is_total: isTotalCol,
        })
      })
    } else {
      columns.push({
        id: `col-${colId++}`,
        label: measure.label ?? measure.name,
        fieldName: measure.name,
        type: 'measure',
        value_format: measure.value_format ?? null,
      })
    }
  })

  let totalRow
  let subtotalRows
  if (rawResponse && typeof rawResponse === 'object') {
    if (Array.isArray(rawResponse.subtotals)) {
      subtotalRows = rawResponse.subtotals
    } else if (rawResponse.subtotal_rows) {
      subtotalRows = rawResponse.subtotal_rows
    }
    if (rawResponse.total_row != null) {
      totalRow = rawResponse.total_row
    } else if (Array.isArray(rawResponse.totals) && rawResponse.totals.length > 0) {
      totalRow = rawResponse.totals[0]
    } else if (rawResponse.totals != null && !Array.isArray(rawResponse.totals)) {
      totalRow = rawResponse.totals
    }
  }

  const result = { columns, rows: data }
  if (totalRow !== undefined) result.totalRow = totalRow
  if (subtotalRows !== undefined) result.subtotalRows = subtotalRows
  return result
}
