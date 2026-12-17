import type { ConfigProviderThemeVars } from '@wot-ui/ui'

import baseThemeVars from './base'
import buttonThemeVars from './button'
import cellThemeVars from './cell'
import checkboxThemeVars from './checkbox'
import circleThemeVars from './circle'
import dialogThemeVars from './dialog'
import dividerThemeVars from './divider'
import inputThemeVars from './input'
import overlayThemeVars from './overlay'
import pickerView from './pickerView'
import progressThemeVars from './progress'
import searchThemeVars from './search'
import skeletonThemeVars from './skeleton'
import sliderThemeVars from './slider'
import swiperNavThemeVars from './swiperNav'
import switchThemeVars from './switch'
import tabsThemeVars from './tabs'
import tooltipThemeVars from './tooltip'

export const themeVars: ConfigProviderThemeVars = {
  ...baseThemeVars,
  ...buttonThemeVars,
  ...cellThemeVars,
  ...checkboxThemeVars,
  ...circleThemeVars,
  ...dialogThemeVars,
  ...dividerThemeVars,
  ...inputThemeVars,
  ...overlayThemeVars,
  ...pickerView,
  ...progressThemeVars,
  ...searchThemeVars,
  ...skeletonThemeVars,
  ...sliderThemeVars,
  ...swiperNavThemeVars,
  ...switchThemeVars,
  ...tabsThemeVars,
  ...tooltipThemeVars
}
