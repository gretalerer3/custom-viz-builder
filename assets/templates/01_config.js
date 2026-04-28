import { getDataFromQuery as getDataFromQueryApi } from '../../utils/dataApi'
import {
  getStaticPaletteValues,
  buildBarColorOptionsFromPalette,
} from '../../utils/fetchColorPalettes'

export const getDataFromQuery = getDataFromQueryApi

const DEFAULT_PALETTE_KEY = 'richemont_media'

export const {{VIZ_NAME_LOWER}}DefaultConfig = {
  colorPalette: {
    default: DEFAULT_PALETTE_KEY,
    display: 'select',
    label: 'Color palette',
    section: 'Style',
    type: 'string',
    values: getStaticPaletteValues(),
    order: 0,
  },
  barColor1: (() => {
    const opts = buildBarColorOptionsFromPalette(DEFAULT_PALETTE_KEY)
    return {
      default: opts.defaultBack,
      display: 'color',
      label: 'Primary color',
      section: 'Style',
      type: 'string',
      order: 1,
    }
  })(),
  barColor2: (() => {
    const opts = buildBarColorOptionsFromPalette(DEFAULT_PALETTE_KEY)
    return {
      default: opts.defaultFront,
      display: 'color',
      label: 'Secondary color',
      section: 'Style',
      type: 'string',
      order: 2,
    }
  })(),
}
