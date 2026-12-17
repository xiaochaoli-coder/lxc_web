<script setup lang="tsx">
import { LocaleType } from '@valulu/enums'
import { useAppStore } from '@/stores/app'

withDefaults(defineProps<{
  showTrigger?: boolean
}>(), {
  showTrigger: true
})

const appStore = useAppStore()
const visible = ref(false)

function open() {
  visible.value = true
}

defineExpose({ open })

function Title({ title }: { title?: string }, { slots }: { slots: Slots }) {
  return <div class="text-body-3b color-text-950">{slots.default?.() ?? title}</div>
}
function BoldText({ text }: { text?: string }, { slots }: { slots: Slots }) {
  return <span class="text-body-3b color-text-700">{slots.default?.() ?? text}</span>
}

function PercentRebate({ rabate }: { rabate?: string }, { slots }: { slots: Slots }) {
  switch (appStore.locale) {
    case LocaleType.ZH_CN:
      return (
        <p class="pl-22px">
          订阅任意套餐期间，可获得邀请好友充值金额
          <BoldText>{slots.default?.() ?? rabate}</BoldText>
          的返佣奖励
        </p>
      )
    case LocaleType.ZH_TW:
      return (
        <p class="pl-22px">
          訂閱任意套餐期間，可獲得邀請好友充值金額
          <BoldText>{slots.default?.() ?? rabate}</BoldText>
          的返傭獎勵
        </p>
      )
    case LocaleType.EN_US:
      return (
        <p class="pl-22px">
          During the subscription of any plan, you can get a rebate reward of
          <BoldText>{slots.default?.() ?? rabate}</BoldText>
          of the amount recharged by invited friends
        </p>
      )
    case LocaleType.VI_VN:
      return (
        <p class="pl-22px">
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
        <p class="pl-22px">
          2）在套餐有效期内，成功邀请
          <BoldText> 20 位好友订阅套餐</BoldText>
          ；
        </p>
      )
    case LocaleType.ZH_TW:
      return (
        <p class="pl-22px">
          2）在套餐有效期內，成功邀請
          <BoldText> 20 位好友訂閱套餐</BoldText>
          ；
        </p>
      )
    case LocaleType.EN_US:
      return (
        <p class="pl-22px">
          2）Successfully
          <BoldText> invite 20 friends to subscribe to a plan </BoldText>
          within the validity period of your plan；
        </p>
      )
    case LocaleType.VI_VN:
      return (
        <p class="pl-22px">
          2）Mời thành công
          <BoldText> 20 bạn bè đăng ký gói</BoldText>
          trong thời gian hiệu lực của gói bạn đang sử dụng；
        </p>
      )
  }
}
</script>

<template>
  <div v-if="showTrigger" class="text-right text-caption-1 color-text-brand-1">
    <span class="cursor-pointer" @click="visible = true">{{ $t('user.rulesDescription') }}</span>
  </div>
  <t-dialog v-model:visible="visible" :header="$t('user.rulesTitle')" width="520" :footer="false">
    <div class="flex flex-col gap-32px text-body-3 color-text-500">
      <div>
        <Title>1.{{ $t('user.inviteRebateRewards') }}</Title>
        <ul>
          <li class="mb-8px">
            <BoldText>{{ $t('user.regularUser') }}</BoldText>
            <p class="pl-22px">
              {{ $t('user.canInviteNoRebate') }}
            </p>
          </li>
          <li class="mb-8px">
            <BoldText>{{ $t('user.promotionPioneer') }}</BoldText>
            <PercentRebate> 20% </PercentRebate>
          </li>
          <li class="mb-8px">
            <BoldText>{{ $t('user.promotionAmbassador') }}</BoldText>
            <PercentRebate> 30% </PercentRebate>
          </li>
        </ul>
      </div>
      <div>
        <Title>2.{{ $t('user.qualificationRules') }}</Title>
        <ul>
          <li class="mb-8px">
            <BoldText>{{ $t('user.promotionPioneer') }}</BoldText>
            <p class="pl-22px">
              {{ $t('user.buyPlanGetStatus') }}
            </p>
          </li>
          <li class="mb-8px">
            <BoldText>{{ $t('user.promotionAmbassador') }}</BoldText>
            <p class="pl-22px">
              {{ $t('user.meetAllConditions') }}
            </p>
            <p class="pl-22px">
              1）{{ $t('user.subscribedAnyPlan') }}
            </p>
            <InviteFriends />
          </li>
        </ul>
      </div>
      <div>
        <Title>3.{{ $t('user.statusExpiryAndRestoration') }}</Title>
        <ul>
          <li class="mb-8px">
            {{ $t('user.statusExpiresAfterPlan') }}
          </li>
          <li class="mb-8px">
            {{ $t('user.statusRestoredAfterRepurchase') }}
          </li>
        </ul>
      </div>
    </div>
  </t-dialog>
</template>

<style scoped lang="scss"></style>
