import { CapitalFlow } from '@valulu/enums'
import { formatTime } from '@/utils'

export const FM_CAP_RATIO_TIME_OPTIONS = [
  {
    label: formatTime('D90'),
    value: 90
  },
  {
    label: formatTime('D180'),
    value: 180
  }
] as const

export const FM_CAP_RATIO_DEFAULT_TIME = FM_CAP_RATIO_TIME_OPTIONS[0].value

export function getTradeTypeOptions() {
  return [
    { label: $t('route.Spot'), value: CapitalFlow.SPOT_AGGREGATION },
    { label: $t('route.Futures'), value: CapitalFlow.FUTURES_AGGREGATION },
    { label: `${$t('route.Spot')} + ${$t('route.Futures')}`, value: CapitalFlow.SPOT_FUTURES_AGGREGATION }
  ]
}

export function getRatioOptions() {
  return [
    { label: '> 50%', value: JSON.stringify([0.5, Infinity]) },
    { label: `40% ${$t('common.to')} 50%`, value: JSON.stringify([0.4, 0.5]) },
    { label: `30% ${$t('common.to')} 40%`, value: JSON.stringify([0.3, 0.4]) },
    { label: `20% ${$t('common.to')} 30%`, value: JSON.stringify([0.2, 0.3]) },
    { label: `10% ${$t('common.to')} 20%`, value: JSON.stringify([0.1, 0.2]) },
    { label: `5% ${$t('common.to')} 10%`, value: JSON.stringify([0.05, 0.1]) },
    { label: `1% ${$t('common.to')} 5%`, value: JSON.stringify([0.01, 0.05]) },
    { label: `0% ${$t('common.to')} 1%`, value: JSON.stringify([0, 0.01]) },
    { label: `-1% ${$t('common.to')} 0%`, value: JSON.stringify([-0.01, 0]) },
    { label: `-5% ${$t('common.to')} -1%`, value: JSON.stringify([-0.05, -0.01]) },
    { label: `-10% ${$t('common.to')} -5%`, value: JSON.stringify([-0.1, -0.05]) },
    { label: `-20% ${$t('common.to')} -10%`, value: JSON.stringify([-0.2, -0.1]) },
    { label: `-30% ${$t('common.to')} -20%`, value: JSON.stringify([-0.3, -0.2]) },
    { label: `-40% ${$t('common.to')} -30%`, value: JSON.stringify([-0.4, -0.3]) },
    { label: `-50% ${$t('common.to')} -40%`, value: JSON.stringify([-0.5, -0.4]) },
    { label: '< -50%', value: JSON.stringify([-Infinity, -0.5]) }
  ]
}
