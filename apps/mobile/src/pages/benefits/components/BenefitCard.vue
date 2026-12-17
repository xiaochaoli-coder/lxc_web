<script setup lang="ts">
import { api_receive } from '@valulu/api/vipBenefit'
import { BenefitStatus, BenefitType, UserPermissionType } from '@valulu/enums'
import dayjs from 'dayjs'
import { useWotToast } from '@/hooks/useWotMessage'
import { $t } from '@/utils'
import { CodeType } from '@/utils/alova'

const props = defineProps<BenefitCardProps>()
const emit = defineEmits<{
  success: []
}>()

const loading = ref<boolean>(false)

interface BenefitCardProps {
  cardInfo: {
    // 权益记录唯一键
    uniqueKey: string
    // 权益类型, 1-首购， 2-会员邀购， 3-普通邀购， 4-剩余转化 5-回流用户
    benefitType: number
    // 状态， 1-待领取， 2-已领取
    status: number
    // 权限类型, 2-普通会员， 3-Pro会员， 4-体验会员
    permissionType: number
    // 时长， 单位-天
    duration: number
    // 发放时间
    issueTime: number
    // 领取时间
    effectTime: number
    // 扩展信息-每个存的不一样
    ext: string
  }
}

const codeMsg: { [key: number]: string } = {
  [CodeType.VIP_BENEFIT_OTHER]: $t('benefit.errorOtherType'),
  [CodeType.VIP_BENEFIT_NOT_EXIST]: $t('benefit.errorNotExist'),
  [CodeType.VIP_BENEFIT_HAS_RECEIVED]: $t('benefit.errorHasReceived'),
  [CodeType.VIP_BENEFIT_RECEIVE_LOCK]: $t('benefit.errorReceiveLock'),
  [CodeType.VIP_BENEFIT_RECEIVE_TYPE_NOT_SAME]: $t('benefit.errorTypeNotSame')
}

const typeToName: { [key: number]: string } = {
  [UserPermissionType.NORMAL]: $t('user.permissionNormal'),
  [UserPermissionType.VIP]: $t('user.permissionVip'),
  [UserPermissionType.VIP_PRO]: $t('user.permissionVipPro'),
  [UserPermissionType.VIP_EXPERIENCE]: $t('user.permissionVip'),
  [UserPermissionType.VIP_PRO_EXPERIENCE]: $t('user.permissionVipPro')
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

const cardTitle = computed(() => {
  switch (props.cardInfo.benefitType) {
    case BenefitType.FIRST_PURCHASE:
      return $t('benefit.firstPurchase', { n: typeToName[props.cardInfo.permissionType] })
    case BenefitType.MEMBER_INVITE:
      return $t('benefit.memberInviteBenefit', { n: props.cardInfo.duration, m: typeToName[props.cardInfo.permissionType] })
    case BenefitType.COMMON_INVITE:
      return $t('benefit.commonInviteBenefit', { n: props.cardInfo.duration })
    case BenefitType.REMAINING_CONVERSION:
      return $t('benefit.remainingConversionBenefit')
    case BenefitType.USER_BACK:
    case BenefitType.REGISTER_USER:
      return $t('benefit.freeBenefitCard', { n: props.cardInfo.duration, permissionType: typeToName[props.cardInfo.permissionType] })
    case BenefitType.COMMUNITY_LEADERBOARD_REWARD:
    case BenefitType.FEEDBACK_REWARD:
    case BenefitType.MANUAL_ISSUE:
    case BenefitType.ACTIVITY_CENTER:
      return $t('benefit.systemBenefitCardTitle', { n: props.cardInfo.duration, permissionType: typeToName[props.cardInfo.permissionType] })
    default:
      return ''
  }
})

const cardDesc = computed(() => {
  const extInfo: {
    remindVipType: number
    remindVipDuration: number
    remindVipConvertRatio: number
    remindVipConvertRatioRemark: string
    periodType?: string
    rewardTier?: number | string
  } = JSON.parse(props.cardInfo.ext || '{}')
  switch (props.cardInfo.benefitType) {
    case BenefitType.FIRST_PURCHASE:
      return $t('benefit.firstPurchaseDesc', { n: typeToName[props.cardInfo.permissionType], m: props.cardInfo.duration })
    case BenefitType.MEMBER_INVITE:
      return $t('benefit.memberInviteBenefitDesc', { n: props.cardInfo.duration, m: typeToName[props.cardInfo.permissionType] })
    case BenefitType.COMMON_INVITE:
      return $t('benefit.commonInviteBenefitDesc', { n: props.cardInfo.duration })
    case BenefitType.REMAINING_CONVERSION:
      return $t('benefit.remainingConversionBenefitDesc', { n: typeToName[extInfo.remindVipType], m: extInfo.remindVipDuration, a: props.cardInfo.duration, b: typeToName[props.cardInfo.permissionType], c: extInfo.remindVipConvertRatioRemark })
    case BenefitType.USER_BACK:
    case BenefitType.REGISTER_USER:
      return $t('benefit.freeBenefitCardDesc', { n: props.cardInfo.duration })
    case BenefitType.COMMUNITY_LEADERBOARD_REWARD: {
      const periodType = formatLeaderboardPeriodType(extInfo.periodType)
      const rewardTier = extInfo.rewardTier ?? ''
      return $t('benefit.communityLeaderboardRewardDesc', { periodType, rewardTier })
    }
    case BenefitType.FEEDBACK_REWARD:
      return $t('benefit.feedbackRewardBenefitDesc')
    case BenefitType.MANUAL_ISSUE:
      return $t('benefit.manualIssueBenefitDesc')
    case BenefitType.ACTIVITY_CENTER:
      return $t('benefit.activityCenterRewardDesc')
    default:
      return ''
  }
})

const toast = useWotToast()

async function handleClaim() {
  try {
    loading.value = true
    const res = await api_receive({
      uniqueKey: props.cardInfo.uniqueKey
    }) as { code: number, [key: string]: any }
    if (!res.code) return
    if (res.code === CodeType.SUCCESS) {
      toast.success({ msg: $t('benefit.claimSuccess'), direction: 'vertical' })
      setTimeout(() => {
        emit('success')
        loading.value = false
      }, 3000)
    } else if (res.code) {
      toast.error({ msg: codeMsg[res.code] || $t('benefit.claimFailed'), direction: 'vertical' })
      loading.value = false
    }
  } catch (error) {
    toast.error({ msg: $t('benefit.claimFailed'), direction: 'vertical' })
    loading.value = false
  }
}
</script>

<template>
  <view class="benefit-card p-16rpx flex flex-items-center">
    <view class="left-circle" />
    <view class="benefit-card-content flex-col flex-items-center w-full h-full px-42rpx py-12rpx">
      <view class="benefit-card-info flex flex-items-center gap-16rpx">
        <!-- <v-svg-icon icon="Gift" size="48px" :color="appStore.semanticColor.icon['500']" /> -->
        <view class="card-info">
          <p class="text-caption-1b color-text-950">
            {{ cardTitle }}
          </p>
          <p class="text-caption-1 color-text-500">
            {{ cardDesc }}
          </p>
        </view>
      </view>
      <view class="benefit-card-operate flex flex-justify-between flex-items-center w-full mt-16rpx">
        <view class="text-caption-2 color-text-500">
          {{ dayjs(new Date(props.cardInfo.issueTime)).format('YYYY-MM-DD HH:mm:ss') }}
        </view>
        <wd-button v-if="props.cardInfo.status === BenefitStatus.UNCLAIMED" size="small" :loading="loading" @click="handleClaim">
          {{ $t('benefit.unClaimed') }}
        </wd-button>
        <wd-button v-else disabled size="small">
          {{ $t('benefit.claimed') }}
        </wd-button>
      </view>
    </view>
    <view class="right-circle" />
  </view>
</template>

<style scoped lang="less">
.benefit-card {
  width: 100%;
  position: relative;
  min-height: 182rpx;
  background-color: var(--v-bg-100);
  .benefit-card-content {
    min-height: 150rpx;
    background: var(--v-bg-000);
  }
  .left-circle,
  .right-circle {
    width: 40rpx;
    height: 40rpx;
    border-radius: 50%;
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    background-color: var(--v-bg-100);
  }
  .left-circle {
    left: 0px;
  }
  .right-circle {
    right: 0px;
  }
  .benefit-card-operate {
    .wd-button {
      min-width: 160rpx;
      //height: 60rpx;
      //background-color: var(--v-bg-brand-1);
      //color: var(--v-text-000);
      &.is-disabled {
        background-color: var(--v-bg-100);
        color: var(--v-text-300);
        opacity: 1;
      }
    }
  }
}
</style>
