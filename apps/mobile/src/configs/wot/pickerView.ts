import type { pickerViewThemeVars } from './types'

export default {
  pickerViewBg: 'var(--v-bg-dialog-000)', // 选择器视图背景色
  pickerViewColumnItemColor: 'var(--v-text-950)', // 列项文字颜色
  // pickerViewColumnItemDisabledColor?: string // 列项禁用文字颜色
  // pickerViewColumnItemFontSize?: string // 列项字号
  // pickerViewColumnItemFontWeightActive?: string // 列项激活字重
  // pickerViewColumnItemHeight?: string // 列项高度
  // pickerViewColumnItemPadding?: string // 列项内边距
  // pickerViewDisabledOpacity?: string // 禁用态透明度
  // pickerViewMaskBg?: string // 遮罩背景渐变
  pickerViewMaskEndColor: 'transparent', // 遮罩渐变结束色
  pickerViewMaskStartColor: 'var(--v-bg-dialog-000)', // 遮罩渐变起始色
  // pickerViewPadding?: string // 选择器视图内边距
  pickerViewRollerBg: 'var(--v-bg-100)' // 滚轮背景色
  // pickerViewRollerBorderRadius?: string // 滚轮圆角
} as pickerViewThemeVars
