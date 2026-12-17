import type { Icon } from '@valulu/svg-library'

export enum ShowType {
  TABLE,
  CHART
}

export enum ChartType {
  LINE,
  BAR
}

export interface HistoryIconOption<T = string | number> {
  icon: Icon
  value: T
}
