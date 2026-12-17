<script setup lang="ts">
import { api_receive } from '@valulu/api/vipBenefit'
import { BenefitStatus, BenefitType, UserPermissionType, UserRole } from '@valulu/enums'
import dayjs from 'dayjs'
import { MessagePlugin } from 'tdesign-vue-next'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t, parseI18nString } from '@/utils'
import { CodeType } from '@/utils/alova'
import { formatLeaderboardPeriodType, getPermissionTypeName } from '@/utils/benefitFormat'

const props = defineProps<BenefitCardProps>()
const emit = defineEmits<{
  (e: 'reload'): void
}>()

const appStore = useAppStore()
const userStore = useUserStore()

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

const cardTitle = computed(() => {
  const permissionName = getPermissionTypeName(props.cardInfo.permissionType)
  switch (props.cardInfo.benefitType) {
    case BenefitType.FIRST_PURCHASE:
      return $t('benefit.firstPurchase', { n: permissionName })
    case BenefitType.MEMBER_INVITE:
      return $t('benefit.memberInviteBenefit', { n: props.cardInfo.duration, m: permissionName })
    case BenefitType.COMMON_INVITE:
      return $t('benefit.commonInviteBenefit', { n: props.cardInfo.duration })
    case BenefitType.REMAINING_CONVERSION:
      return $t('benefit.remainingConversionBenefit')
    case BenefitType.USER_BACK:
    case BenefitType.REGISTER_USER:
      return $t('benefit.freeBenefitCard', { n: props.cardInfo.duration, permissionType: permissionName })
    case BenefitType.COMMUNITY_LEADERBOARD_REWARD:
    case BenefitType.FEEDBACK_REWARD:
    case BenefitType.MANUAL_ISSUE:
    case BenefitType.ACTIVITY_CENTER:
      return $t('benefit.systemBenefitCardTitle', { n: props.cardInfo.duration, permissionType: permissionName })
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
      return $t('benefit.firstPurchaseDesc', { n: getPermissionTypeName(props.cardInfo.permissionType), m: props.cardInfo.duration })
    case BenefitType.MEMBER_INVITE:
      return $t('benefit.memberInviteBenefitDesc', { n: props.cardInfo.duration, m: getPermissionTypeName(props.cardInfo.permissionType) })
    case BenefitType.COMMON_INVITE:
      return $t('benefit.commonInviteBenefitDesc', { n: props.cardInfo.duration })
    case BenefitType.REMAINING_CONVERSION:
      return $t('benefit.remainingConversionBenefitDesc', { n: getPermissionTypeName(extInfo.remindVipType), m: extInfo.remindVipDuration, a: props.cardInfo.duration, b: getPermissionTypeName(props.cardInfo.permissionType), c: extInfo.remindVipConvertRatioRemark })
    case BenefitType.USER_BACK:
    case BenefitType.REGISTER_USER:
      return $t('benefit.freeBenefitCardDesc', { n: props.cardInfo.duration })
    case BenefitType.COMMUNITY_LEADERBOARD_REWARD: {
      const periodType = formatLeaderboardPeriodType(extInfo.periodType)
      const rewardTier = extInfo.rewardTier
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
async function handleClaim() {
  try {
    loading.value = true
    const res = await api_receive({
      uniqueKey: props.cardInfo.uniqueKey
    }) as { code: number, [key: string]: any }
    loading.value = false
    if (res?.code === CodeType.SUCCESS) {
      MessagePlugin.success({ content: $t('benefit.claimSuccess') })
      userStore.updateUserRole((function () {
        switch (props.cardInfo.permissionType) {
          case UserPermissionType.VIP:
          case UserPermissionType.VIP_EXPERIENCE:
            return UserRole.VIP
          case UserPermissionType.VIP_PRO:
          case UserPermissionType.VIP_PRO_EXPERIENCE:
            return UserRole.VIP_PRO
          default:
            return userStore.userRole
        }
      })())
      await userStore.getUserInfo()
      emit('reload')
      return
    }
    if (res?.code) {
      MessagePlugin.error({ content: codeMsg[res.code] || parseI18nString($t('benefit.claimFailed')) })
      emit('reload')
    }
  } catch (error) {
    MessagePlugin.error({ content: $t('benefit.claimFailed') })
    loading.value = false
  }
}
</script>

<template>
  <div class="benefit-card p-16px flex flex-items-center">
    <div class="left-circle" />
    <div class="benefit-card-content flex flex-justify-between flex-items-center w-full h-full px-40px">
      <div class="benefit-card-info flex flex-items-center gap-8px">
        <v-svg-icon icon="Gift" size="24px" :color="appStore.semanticColor.icon['500']" />
        <div class="card-info">
          <p class="text-body-3 color-text-950">
            {{ cardTitle }}
          </p>
          <p class="text-caption-1 color-text-500">
            {{ cardDesc }}
          </p>
        </div>
      </div>
      <div class="benefit-card-operate flex flex-justify-between flex-items-center">
        <div class="text-caption-1 color-text-500 mr-8px">
          {{ dayjs(new Date(props.cardInfo.issueTime)).format('YYYY-MM-DD HH:mm:ss') }}
        </div>
        <t-button v-if="props.cardInfo.status === BenefitStatus.UNCLAIMED" theme="primary" class="w-74px" :loading="loading" @click="handleClaim">
          {{ $t('benefit.unClaimed') }}
        </t-button>
        <t-button v-else theme="primary" class="w-74px" disabled>
          {{ $t('benefit.claimed') }}
        </t-button>
      </div>
    </div>
    <div class="right-circle" />
  </div>
</template>

<style scoped lang="less">
.benefit-card {
  width: 100%;
  position: relative;
  min-height: 107px;
  margin-bottom: 24px;
  background-color: var(--v-bg-100);
  .benefit-card-content {
    min-height: 75px;
    background: var(--v-bg-000);
    @media screen and (max-width: 1250px) {
      flex-direction: column;
      align-items: flex-start;
      padding: 16px 24px;
      gap: 12px;
      .benefit-card-operate {
        width: 100%;
        justify-content: space-between;
      }
    }
    :deep(.t-button) {
      &.t-is-disabled {
        border-color: var(--v-border-100);
        background-color: var(--v-bg-100);
        color: var(--v-text-300);
      }
    }
  }
  .left-circle,
  .right-circle {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 1;
    background-color: var(--v-bg-100);
  }
  .left-circle {
    left: 0px;
  }
  .right-circle {
    right: 0px;
  }
}
</style>
