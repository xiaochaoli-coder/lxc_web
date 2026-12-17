<script setup lang="tsx">
import { LocaleType } from '@valulu/enums'
import ConfigProvider from '@/layouts/components/ConfigProvider.vue'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const appStore = useAppStore()
const visible = ref(false)

function Title({ title }: { title?: string }, { slots }: { slots: Slots }) {
  return <div class="text-caption-1b color-text-950 mb-16rpx">{slots.default?.() ?? title}</div>
}
function BoldText({ text }: { text?: string }, { slots }: { slots: Slots }) {
  return <span class="text-caption-1b color-text-700">{slots.default?.() ?? text}</span>
}

function PercentRebate({ rabate }: { rabate?: string }, { slots }: { slots: Slots }) {
  switch (appStore.locale) {
    case LocaleType.ZH_CN:
      return (
        <p>
          订阅任意套餐期间，可获得邀请好友充值金额
          <BoldText>{slots.default?.() ?? rabate}</BoldText>
          的返佣奖励
        </p>
      )
    case LocaleType.ZH_TW:
      return (
        <p>
          訂閱任意套餐期間，可獲得邀請好友充值金額
          <BoldText>{slots.default?.() ?? rabate}</BoldText>
          的返傭獎勵
        </p>
      )
    case LocaleType.EN_US:
      return (
        <p>
          During the subscription of any plan, you can get a rebate reward of
          <BoldText>{slots.default?.() ?? rabate}</BoldText>
          of the amount recharged by invited friends
        </p>
      )
    case LocaleType.VI_VN:
      return (
        <p>
          Trong thời gian đăng ký bất kỳ gói nào, bạn có thể nhận được phần thưởng hoàn lại
          <BoldText>{slots.default?.() ?? rabate}</BoldText>
          của số tiền nạp của bạn bè được mời
        </p>
      )
  }
}
function InviteFriends({ count }: { count?: string }, { slots }: { slots: Slots }) {
  switch (appStore.locale) {
    case LocaleType.ZH_CN:
      return (
        <p>
          2）在套餐有效期内，成功邀请
          <BoldText> 20 位好友订阅套餐</BoldText>
          ；
        </p>
      )
    case LocaleType.ZH_TW:
      return (
        <p>
          2）在套餐有效期內，成功邀請
          <BoldText> 20 位好友訂閱套餐</BoldText>
          ；
        </p>
      )
    case LocaleType.EN_US:
      return (
        <p>
          2）Successfully
          <BoldText> invite 20 friends to subscribe to a plan </BoldText>
          within the validity period of your plan；
        </p>
      )
    case LocaleType.VI_VN:
      return (
        <p>
          2）Mời thành công
          <BoldText> 20 bạn bè đăng ký gói</BoldText>
          trong thời gian hiệu lực của gói bạn đang sử dụng；
        </p>
      )
  }
}
function open() {
  visible.value = true
}
defineExpose({
  open
})
</script>

<template>
  <wd-root-portal>
    <ConfigProvider>
      <wd-overlay :z-index="100" :show="visible" @click="visible = false">
        <view class="guide-modal">
          <view class="mt-32rpx mx-32rpx color-text-950 text-body-3b text-align-center">
            {{ $t('vip.subscribeDesc') }}
          </view>
          <scroll-view class="mt-16rpx px-32rpx max-h-600rpx color-text-600 text-caption-1" :scroll-y="true">
            <view class="flex flex-col gap-32px text-caption-1 color-text-500 text-left">
              <view>
                <Title>1.{{ $t('user.inviteRebateRewards') }}</Title>
                <view class="pl-32rpx">
                  <view class="mb-8px">
                    <BoldText>{{ $t('user.regularUser') }}</BoldText>
                    <p>
                      {{ $t('user.canInviteNoRebate') }}
                    </p>
                  </view>
                  <view class="mb-8px">
                    <BoldText>{{ $t('user.promotionPioneer') }}</BoldText>
                    <PercentRebate> 20% </PercentRebate>
                  </view>
                  <view class="mb-8px">
                    <BoldText>{{ $t('user.promotionAmbassador') }}</BoldText>
                    <PercentRebate> 30% </PercentRebate>
                  </view>
                </view>
              </view>
              <view>
                <Title>2.{{ $t('user.qualificationRules') }}</Title>
                <view class="pl-32rpx">
                  <view class="mb-8px">
                    <BoldText>{{ $t('user.promotionPioneer') }}</BoldText>
                    <p>
                      {{ $t('user.buyPlanGetStatus') }}
                    </p>
                  </view>
                  <view class="mb-8px">
                    <BoldText>{{ $t('user.promotionAmbassador') }}</BoldText>
                    <p>
                      {{ $t('user.meetAllConditions') }}
                    </p>
                    <p>
                      1）{{ $t('user.subscribedAnyPlan') }}
                    </p>
                    <InviteFriends />
                  </view>
                </view>
              </view>
              <view>
                <Title>3.{{ $t('user.statusExpiryAndRestoration') }}</Title>
                <view class="pl-32rpx">
                  <view class="mb-8px">
                    {{ $t('user.statusExpiresAfterPlan') }}
                  </view>
                  <view class="mb-8px">
                    {{ $t('user.statusRestoredAfterRepurchase') }}
                  </view>
                </view>
              </view>
            </view>
          </scroll-view>
          <wd-button class=" mt-32rpx w-full" type="info" size="large" variant="plain">
            {{ $t('welcome.iKnow') }}
          </wd-button>
        </view>
      </wd-overlay>
    </ConfigProvider>
  </wd-root-portal>
</template>

<style scoped lang="scss">
.wd-overlay {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.guide-modal {
  width: 600rpx;
  background-color: var(--v-bg-dialog-000);

  strong {
    color: var(--v-text-brand-1);
    font-weight: 600;
  }

  :deep(.wd-button.is-plain.is-info) {
    color: var(--v-text-brand-1);
    border: none;
    border-top: 2rpx solid var(--wot-button-info-plain-border);
    background-color: transparent !important;
  }
}
</style>
