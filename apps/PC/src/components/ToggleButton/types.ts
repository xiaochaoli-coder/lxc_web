import type { Icon } from '@valulu/svg-library'
import type { IconColor, IconFixedColor } from '@/components/SvgIcon/types'

export interface ToggleButtonLabelOption {
  label: string
  value: string | number
}

export interface ToggleButtonIconOption {
  icon: Icon
  value: string | number
  color?: IconColor
  fixedColor?: IconFixedColor
}

export type ToggleButtonOption = ToggleButtonLabelOption | ToggleButtonIconOption
