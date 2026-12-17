import { computed } from 'vue'
import { $t } from '@/utils'

export const valueClawSourceTypeMap = {
  buy_order: 1,
  buy_vip: 2,
  admin_grant: 4,
  vip_card: 6,
  old_vip: 7,
  invite_reward: 8
} as const

export function useValueClawSourceTypeTextMap() {
  return computed(() => ({
    [valueClawSourceTypeMap.buy_order]: $t('valueClawCredit.buyOrder'),
    [valueClawSourceTypeMap.buy_vip]: $t('valueClawCredit.buyVip'),
    [valueClawSourceTypeMap.admin_grant]: $t('valueClawCredit.adminGrant'),
    [valueClawSourceTypeMap.vip_card]: $t('valueClawCredit.vipCard'),
    [valueClawSourceTypeMap.old_vip]: $t('valueClawCredit.oldVip'),
    [valueClawSourceTypeMap.invite_reward]: $t('valueClawCredit.activityReward')
  }))
}

export function useValueClawTypeOptions() {
  return computed(() => [
    { label: $t('valueClawCredit.allTypes'), value: '' },
    { label: $t('valueClawCredit.buyOrder'), value: valueClawSourceTypeMap.buy_order },
    { label: $t('valueClawCredit.buyVip'), value: valueClawSourceTypeMap.buy_vip },
    { label: $t('valueClawCredit.adminGrant'), value: valueClawSourceTypeMap.admin_grant },
    { label: $t('valueClawCredit.vipCard'), value: valueClawSourceTypeMap.vip_card },
    { label: $t('valueClawCredit.oldVip'), value: valueClawSourceTypeMap.old_vip },
    { label: $t('valueClawCredit.activityReward'), value: valueClawSourceTypeMap.invite_reward }
  ])
}

export const valueClawFlowTypeMap = {
  GIVE: 1,
  CONSUME: 2,
  EXPIRE: 3,
  RETURN: 4,
  CHANGE: 5
} as const

export function useValueClawFlowTypeTextMap() {
  return computed(() => ({
    [valueClawFlowTypeMap.GIVE]: $t('valueClawCredit.give'),
    [valueClawFlowTypeMap.CONSUME]: $t('valueClawCredit.consume'),
    [valueClawFlowTypeMap.EXPIRE]: $t('valueClawCredit.expire'),
    [valueClawFlowTypeMap.RETURN]: $t('valueClawCredit.return'),
    [valueClawFlowTypeMap.CHANGE]: $t('valueClawCredit.change')
  }))
}
