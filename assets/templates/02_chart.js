import * as d3 from 'd3'
import { getPaletteColorsForKey } from '../../utils/fetchColorPalettes'
import { theme } from '@looker/design-tokens'

export const LOOKER_AXIS = {
  domainStroke: theme.colors.ui2,
  tickStroke: theme.colors.ui2,
  textFill: theme.colors.text3,
  fontFamily: theme.fonts.body,
  strokeWidth: 1.5,
}

export const defaultConfig = {
  barColor1: '#004165',
  barColor2: '#978859',
}

export function getVizColors(config) {
  const c1 = config?.barColor1
  const c2 = config?.barColor2
  if (c1 && c2) return [c1, c2]
  const fromPalette = config?.colorPalette ? getPaletteColorsForKey(config.colorPalette) : null
  if (fromPalette) return [c1 || fromPalette[0], c2 || fromPalette[1]]
  return [defaultConfig.barColor1, defaultConfig.barColor2]
}

export function applyAxisStyle(axisSelection, labelSizePx) {
  const size = labelSizePx ?? 12
  axisSelection.selectAll('.domain')
    .attr('stroke', LOOKER_AXIS.domainStroke)
    .attr('stroke-width', LOOKER_AXIS.strokeWidth)
  axisSelection.selectAll('.tick line')
    .attr('stroke', LOOKER_AXIS.tickStroke)
    .attr('stroke-width', LOOKER_AXIS.strokeWidth)
  axisSelection.selectAll('.tick text')
    .attr('fill', LOOKER_AXIS.textFill)
    .attr('font-family', LOOKER_AXIS.fontFamily)
    .attr('font-size', `${size}px`)
}

export function createSvg(element) {
  element.innerHTML = ''
  const w = element.clientWidth || 400
  const h = element.clientHeight || 200
  return d3
    .select(element)
    .append('svg')
    .attr('width', w)
    .attr('height', h)
    .attr('class', '{{VIZ_DIR}}-svg')
    .style('font-family', LOOKER_AXIS.fontFamily)
    .style('overflow', 'hidden')
}

export function draw{{VIZ_NAME}}Chart(svg, data, config, valueFormat) {
  const cfg = { ...defaultConfig, ...(config || {}) }
  const [color1, color2] = getVizColors(cfg)

  const width = parseInt(svg.attr('width'), 10) || 400
  const height = parseInt(svg.attr('height'), 10) || 200
  
  svg.selectAll('*').remove()

  const { categories = [], values = [] } = data || {}
  if (!categories.length || !values.length) {
    svg.append('text')
      .attr('x', width / 2).attr('y', height / 2)
      .attr('text-anchor', 'middle').attr('fill', LOOKER_AXIS.textFill).attr('font-size', '14px')
      .text('Run a query to see data')
    return
  }

  // DRAWING LOGIC HERE
}
