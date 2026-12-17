import { AlertType, IntervalType } from '@valulu/enums'
import { computed } from 'vue'
import { i18n } from '@/plugins/i18n'

const { t } = i18n.global

// 警报类型配置选项
export const tradeTypeOptions = computed(() => [
  { label: t('message.priceRiseTo'), value: AlertType.GAINS_FIXED },
  { label: t('message.priceFallTo'), value: AlertType.DECLINE_FIXED },
  { label: t('message.gain5Min'), value: AlertType.GAINS_MINUTE_5 },
  { label: t('message.decline5Min'), value: AlertType.DECLINE_MINUTE_5 },
  { label: t('message.gain1Day'), value: AlertType.GAINS_DAY_1 },
  { label: t('message.decline1Day'), value: AlertType.DECLINE_DAY_1 },
  { label: t('message.gain7Day'), value: AlertType.GAINS_DAY_7 },
  { label: t('message.decline7Day'), value: AlertType.DECLINE_DAY_7 }
])

// 间隔类型配置选项
export const intervalOptions = computed(() => [
  { label: t('message.interval5Min'), value: IntervalType.MINUTE_5 },
  { label: t('message.interval30Min'), value: IntervalType.MINUTE_30 },
  { label: t('message.interval1Hour'), value: IntervalType.HOUR_1 },
  { label: t('message.interval4Hour'), value: IntervalType.HOUR_4 },
  { label: t('message.interval12Hour'), value: IntervalType.HOUR_12 },
  { label: t('message.interval24Hour'), value: IntervalType.HOUR_24 },
  { label: t('message.interval7Day'), value: IntervalType.DAY_7 }
])

// 从选项数组生成 Map 结构，用于显示映射
export const tradeTypeMap = computed(() =>
  new Map(tradeTypeOptions.value.map(item => [item.value, item.label]))
)

export const intervalMap = computed(() =>
  new Map(intervalOptions.value.map(item => [item.value, item.label]))
)
