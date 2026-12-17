<script setup lang="tsx">
import type { FunctionalComponent } from 'vue'
import { templateMap as paymentMessageTemplateMap } from '@valulu/alert-template/paymentMessage.ts'
import { PermissionType, UserPermissionType } from '@valulu/enums'
import dayjs from 'dayjs'
import Copy from '@/components/Copy'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'
import TemplateParser from '@/utils/templateParser.tsx'

interface Props {
  data: any
  benefitsCenterClick?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  benefitsCenterClick: true
})

const emit = defineEmits<{
  orderClick: []
  benefitsCenterClick: []
}>()

const messageTemplateKey = computed(() => `${props.data.messageType}-${props.data.content?.innerMap?.noticeType}`)

const appStore = useAppStore()

function handlePayNow() {
  emit('orderClick')
}

function handleBenefitsCenter() {
  emit('benefitsCenterClick')
}

const periodTypeRawToI18nKey: Record<string, 'community.rankWeek' | 'community.rankMonth' | 'community.rankQuarter'> = {
  week: 'community.rankWeek',
  month: 'community.rankMonth',
  quarter: 'community.rankQuarter'
}

function formatLeaderboardPeriodType(raw: string | undefined): string {
  if (!raw) return ''
  const key = periodTypeRawToI18nKey[raw.toLowerCase()]
  if (key) return $t(key)
  return raw
}

const Message: FunctionalComponent<{ type: 'title' | 'content' }> = ({ type }) => {
  const template = paymentMessageTemplateMap.get(messageTemplateKey.value)![type][appStore.locale]
  const templateParser = new TemplateParser(template)
  templateParser.setStrategy('benefitsCenter', () => {
    if (props.benefitsCenterClick) {
      return (
        <span
          class="color-text-brand-1 cursor-pointer"
          {...{ onClick: handleBenefitsCenter }}
        >
          { $t('route.benefitsCenter') }
        </span>
      )
    } else {
      return $t('route.benefitsCenter')
    }
  })
  templateParser.setStrategy('permissionType', () => {
    switch (props.data.content.innerMap.permissionType) {
      case UserPermissionType.NORMAL:
        return $t('user.permissionNormal')
      case UserPermissionType.VIP:
        return $t('user.permissionVip')
      case UserPermissionType.VIP_PRO:
        return $t('user.permissionVipPro')
      case UserPermissionType.VIP_EXPERIENCE:
        return $t('user.permissionVipTrial')
      case UserPermissionType.VIP_PRO_EXPERIENCE:
        return $t('user.permissionVipProTrial')
      default:
        return '{{permissionType}}'
    }
  })
  templateParser.setStrategy('productPermissionType', () => {
    switch (props.data.content.innerMap.permissionType) {
      case PermissionType.BASIC:
        return $t('user.permissionVip')
      case PermissionType.PRO:
        return $t('user.permissionVipPro')
      default:
        return '{{productPermissionType}}'
    }
  })
  templateParser.setStrategy('permissionExpired', () => dayjs(Number(props.data.content.innerMap.permissionExpired)).format('YYYY/MM/DD HH:mm:ss'))
  templateParser.setStrategy('duration', () => props.data.content.innerMap.duration)
  // TODO 20-8 中的 duration 单位是小时
  templateParser.setStrategy('durationHour', () => props.data.content.innerMap.duration)
  templateParser.setStrategy('durationType', () => {
    switch (props.data.content.innerMap.durationType) {
      case 1:
        return $t('vip.monthlyMember')
      case 2:
        return $t('vip.quarterlyMember')
      case 3:
        return $t('vip.yearlyMember')
      default:
        return '{{durationType}}'
    }
  })
  templateParser.setStrategy('remindVipConvertRatioRemark', () => props.data.content.innerMap.remindVipConvertRatioRemark)
  templateParser.setStrategy('remindVipDuration', () => props.data.content.innerMap.remindVipDuration)
  templateParser.setStrategy('remindVipType', () => {
    switch (props.data.content.innerMap.remindVipType) {
      case UserPermissionType.NORMAL:
        return $t('user.permissionNormal')
      case UserPermissionType.VIP:
        return $t('user.permissionVip')
      case UserPermissionType.VIP_PRO:
        return $t('user.permissionVipPro')
      case UserPermissionType.VIP_EXPERIENCE:
        return $t('user.permissionVipTrial')
      case UserPermissionType.VIP_PRO_EXPERIENCE:
        return $t('user.permissionVipProTrial')
      default:
        return '{{remindVipType}}'
    }
  })
  templateParser.setStrategy('actualAmount', () => props.data.content.innerMap.actualAmount)
  templateParser.setStrategy('subAmount', () => props.data.content.innerMap.subAmount)
  templateParser.setStrategy('planExpireTime', () => dayjs(new Date(Number(props.data.content.innerMap.planExpireTime))).format('YYYY/MM/DD HH:mm'))
  templateParser.setStrategy('walletAddress', () => (
    <span>
      <span>
        {props.data.content.innerMap.walletAddress}
        {' '}
      </span>
      <Copy content={props.data.content.innerMap.walletAddress} {...{ size: 14 }} />
    </span>
  ))
  templateParser.setStrategy('chain', () => props.data.content.innerMap.chain)
  templateParser.setStrategy('payNow', () => (
    <div class="mt-8px">
      <t-link theme="primary" hover="color" onClick={handlePayNow}>{$t('vip.payNow')}</t-link>
    </div>
  ))
  templateParser.setStrategy('ext.periodType', () => props.data.content.innerMap.ext ? formatLeaderboardPeriodType(JSON.parse(props.data.content.innerMap.ext).periodType) : '')
  templateParser.setStrategy('ext.rewardTier', () => props.data.content.innerMap.ext ? JSON.parse(props.data.content.innerMap.ext).rewardTier : '')
  return templateParser.parser()
}
</script>

<template>
  <div class="user-message">
    <template v-if="paymentMessageTemplateMap.has(messageTemplateKey)">
      <Message class="title" type="title" />
      <Message class="content" type="content" />
    </template>
  </div>
</template>

<style scoped lang="less">
.user-message {
}
</style>
