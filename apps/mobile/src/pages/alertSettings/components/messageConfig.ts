import { AlertType, IntervalType } from '@valulu/enums'
import { $t } from '@/utils'

// 警报类型配置选项
export const tradeTypeOptions = computed(() => [
  { label: $t('monitor.priceRiseTo'), value: AlertType.GAINS_FIXED },
  { label: $t('monitor.priceFallTo'), value: AlertType.DECLINE_FIXED },
  { label: $t('monitor.gain5Min'), value: AlertType.GAINS_MINUTE_5 },
  { label: $t('monitor.decline5Min'), value: AlertType.DECLINE_MINUTE_5 },
  { label: $t('monitor.gain1Day'), value: AlertType.GAINS_DAY_1 },
  { label: $t('monitor.decline1Day'), value: AlertType.DECLINE_DAY_1 },
  { label: $t('monitor.gain7Day'), value: AlertType.GAINS_DAY_7 },
  { label: $t('monitor.decline7Day'), value: AlertType.DECLINE_DAY_7 }
])

// 间隔类型配置选项
export const intervalOptions = computed(() => [
  { label: $t('monitor.interval5Min'), value: IntervalType.MINUTE_5 },
  { label: $t('monitor.interval30Min'), value: IntervalType.MINUTE_30 },
  { label: $t('monitor.interval1Hour'), value: IntervalType.HOUR_1 },
  { label: $t('monitor.interval4Hour'), value: IntervalType.HOUR_4 },
  { label: $t('monitor.interval12Hour'), value: IntervalType.HOUR_12 },
  { label: $t('monitor.interval24Hour'), value: IntervalType.HOUR_24 },
  { label: $t('monitor.interval7Day'), value: IntervalType.DAY_7 }
])

// 从选项数组生成 Map 结构，用于显示映射
export const tradeTypeMap = computed(() => new Map(tradeTypeOptions.value.map(item => [item.value, item.label])))

export const intervalMap = computed(() => new Map(intervalOptions.value.map(item => [item.value, item.label])))
