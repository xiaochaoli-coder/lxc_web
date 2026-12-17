<script setup lang="ts">
import type { GetOrderDetailRes } from '@valulu/api/order'
import { api_getOrderDetail, api_getOrderStatus, api_orderCancelReason } from '@valulu/api/order'
import { OrderStatus } from '@valulu/enums'
import Popup from '@/components/Popup/index.vue'
import { useWotToast } from '@/hooks/useWotMessage'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t, centerEllipsis, copyText } from '@/utils'
import { open, px2rpx } from '@/utils/mobile'

const props = defineProps<{
  orderCode?: string
  jumpCheck?: boolean
  payType?: string
  orderType?: 'vip' | 'valueClawCredit'
}>()

const visible = defineModel<boolean>()
const appStore = useAppStore()
const toast = useWotToast()
const cancelPay = ref<boolean>(false)

const orderInfo = ref<GetOrderDetailRes | null>(null)
const time = ref('00 : 00')
const isLoading = ref(false)
const isChecking = ref(false)
const buttonStatus = ref<'idle' | 'checking' | 'success'>('idle')

let countdownTimer: ReturnType<typeof setInterval> | null = null
let statusCheckTimer: ReturnType<typeof setInterval> | null = null

const showAmount = computed(() => {
  return (Number(orderInfo.value?.payAmount || 0) - Number(orderInfo.value?.actualAmount || 0)).toFixed(2)
})

const paymentCurrency = computed(() => orderInfo.value?.currency || 'USDT')

const transferConfirmTip = computed(() =>
  props.orderType === 'valueClawCredit'
    ? $t('vip.transferAfterClickConfirmToken')
    : $t('vip.transferAfterClickConfirm')
)

const confirmButtonText = computed(() => {
  if (buttonStatus.value === 'checking') return $t('vip.checking')
  if (buttonStatus.value === 'success') return $t('vip.paymentSuccess')
  return $t('vip.confirmTransferSuccess')
})

const popupTitle = computed(() =>
  cancelPay.value ? $t('vip.payUnfinishedTitle') : $t('vip.paymentDetails')
)

function formatCountdownTime(milliseconds: number): string {
  const totalSeconds = Math.floor(milliseconds / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')} : ${String(seconds).padStart(2, '0')}`
}

function startCountdown() {
  stopCountdown()
  if (!orderInfo.value?.planExpireTime) return

  const updateCountdown = () => {
    const now = Date.now()
    const targetTime = new Date(orderInfo.value!.planExpireTime as unknown as string | number | Date).getTime()
    const remainingTime = targetTime - now
    if (remainingTime <= 0) {
      stopCountdown()
      time.value = '00 : 00'
    } else {
      time.value = formatCountdownTime(remainingTime)
    }
  }
  updateCountdown()
  countdownTimer = setInterval(updateCountdown, 1000)
}

function stopCountdown() {
  if (countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
}

function stopStatusCheck() {
  if (statusCheckTimer) {
    clearInterval(statusCheckTimer)
    statusCheckTimer = null
  }
}

async function fetchOrderDetail() {
  if (!props.orderCode) return

  isLoading.value = true
  try {
    const res = await api_getOrderDetail(props.orderCode)
    orderInfo.value = res

    if (res.walletAddress) {
      startCountdown()
    }
  } catch (error: any) {
    toast.show({ iconName: 'error', msg: error?.message || $t('vip.getOrderDetailFailed') })
  } finally {
    isLoading.value = false
  }
}

function handleCopy() {
  if (!orderInfo.value?.walletAddress) return
  copyText(orderInfo.value.walletAddress)
}

const userStore = useUserStore()

async function checkOrderStatus() {
  if (!props.orderCode) return

  try {
    const status = await api_getOrderStatus(props.orderCode)

    if (orderInfo.value) {
      orderInfo.value.status = status
    }

    if (status === OrderStatus.COMPLETED) {
      stopCountdown()
      stopStatusCheck()
      buttonStatus.value = 'success'
      toast.show({ iconName: 'success', msg: $t('vip.paymentSuccess') })
      setTimeout(() => {
        if (visible.value) {
          visible.value = false
        }
        setTimeout(async () => {
          if (userStore.userInfo) {
            userStore.userInfo = void 0
          }
          await userStore.getUserInfo()
          appStore.reload()
        }, 300)
      }, 1000)
    }
  } catch (error: any) {
    console.error('检查订单状态失败:', error)
  }
}

async function handleCheckStatus() {
  if (isChecking.value || !props.orderCode || buttonStatus.value === 'checking') return

  buttonStatus.value = 'checking'
  isChecking.value = true

  await checkOrderStatus()

  stopStatusCheck()
  statusCheckTimer = setInterval(() => {
    checkOrderStatus()
  }, 60000)

  setTimeout(() => {
    isChecking.value = false
  }, 500)
}

function handleContact() {
  open('https://t.me/valuescanCN')
}

watch(
  () => props.orderCode,
  newCode => {
    if (newCode && visible.value) {
      fetchOrderDetail()
    }
  },
  { immediate: true }
)

watch(visible, newVal => {
  if (newVal && props.orderCode) {
    fetchOrderDetail()
    buttonStatus.value = 'idle'
  } else {
    stopCountdown()
    stopStatusCheck()
  }
})

const payNodoneReason = ref<string>('')
const payNodoneReasonText = ref<string>('')
const router = useRouter()
function goOrderCenter() {
  router.push('/pages/vip/order')
  visible.value = false
}
async function selectCancelPayReason() {
  if (!payNodoneReason.value) return
  try {
    const params = {
      orderCode: props.orderCode,
      reason: payNodoneReason.value,
      reasonText: payNodoneReasonText.value
    }
    const res = await api_orderCancelReason(params)
  } catch (error) {
    console.error('select cancel reason fail', error)
  } finally {
    payNodoneReason.value = ''
    payNodoneReasonText.value = ''
  }
}

async function handleClose() {
  if (cancelPay.value) {
    visible.value = false
    setTimeout(() => {
      cancelPay.value = false
    }, 300)
    selectCancelPayReason().then()
    return
  }
  const status = await api_getOrderStatus(props.orderCode!)
  if (status === OrderStatus.COMPLETED) return
  cancelPay.value = true
}

const safeAreaBottom = px2rpx(uni.getWindowInfo().safeAreaInsets.bottom)

const POPUP_MAX_HEIGHT_RATIO = 0.90
const POPUP_HEADER_RPX = 112
const PAYMENT_FOOTER_RPX = 112
const CANCEL_FOOTER_RPX = 96

const popupMaxHeightPx = Math.floor(uni.getWindowInfo().windowHeight * POPUP_MAX_HEIGHT_RATIO)

const scrollViewStyle = computed(() => {
  const headerPx = uni.upx2px(POPUP_HEADER_RPX)
  const footerRpx = cancelPay.value ? CANCEL_FOOTER_RPX : PAYMENT_FOOTER_RPX
  const footerPx = uni.upx2px(footerRpx + safeAreaBottom + 32)
  const heightPx = Math.max(240, popupMaxHeightPx - headerPx - footerPx)
  return { height: `${heightPx}px` }
})

const popupCustomStyle = computed(() => `max-height: ${popupMaxHeightPx}px;`)

onBeforeUnmount(() => {
  stopCountdown()
  stopStatusCheck()
})
</script>

<template>
  <Popup
    v-model="visible"
    :z-index="203"
    custom-class="pay-popup-sheet"
    :custom-style="popupCustomStyle"
  >
    <template #title>
      <view class="pay-popup__header">
        <text class="text-body-3b color-text-950">
          {{ popupTitle }}
        </text>
        <view class="pay-popup__countdown">
          <v-svg-icon icon="TimeHourglass" size="40rpx" :color="appStore.semanticColor.icon['950']" />
          <text class="text-body-4b color-text-950">
            {{ time }}
          </text>
        </view>
      </view>
    </template>
    <template v-if="jumpCheck" #closeBtn>
      <v-svg-icon icon="Delete1" :color="appStore.semanticColor.icon['950']" size="48" @click="handleClose" />
    </template>

    <view v-if="isLoading" class="pay-popup__loading">
      <wd-loading />
    </view>

    <view v-else-if="orderInfo" class="pay-popup">
      <scroll-view class="pay-popup__scroll" :scroll-y="true" :style="scrollViewStyle">
        <view class="pay-popup__content">
          <view v-if="cancelPay" class="pay-popup__warning">
            <v-svg-icon
              icon="WarningTriangle"
              size="48rpx"
              :color="appStore.semanticColor.state.warning['500']"
              :fixed-color="false"
            />
            <view class="pay-popup__warning-text">
              <text class="text-body-3b color-text-950">
                {{ $t('vip.payNoDone') }}
              </text>
              <text class="text-caption-1 color-text-500">
                {{ $t('vip.payNoDoneTip') }}
              </text>
            </view>
          </view>

          <view class="pay-popup__amount">
            <text class="text-caption-1 color-text-500">
              {{ $t('vip.youNeedToPay') }}
            </text>
            <view class="pay-popup__amount-value">
              <text class="text-headline-3 color-text-950">
                {{ showAmount }}
              </text>
              <text class="text-body-2b color-text-950 pay-popup__amount-unit">
                {{ paymentCurrency }}
              </text>
            </view>
          </view>

          <view class="pay-popup__divider" />

          <view class="pay-popup__detail">
            <view class="pay-popup__qrcode">
              <view class="pay-popup__qrcode-image">
                <l-qrcode :value="orderInfo.walletAddress" size="200rpx" />
              </view>
            </view>

            <view class="pay-popup__field">
              <text class="pay-popup__field-label text-body-4 color-text-950">
                {{ $t('vip.networkChannel') }}
              </text>
              <view class="pay-popup__field-box">
                <v-chain-icon :chain-name="orderInfo.chain" size="48rpx" />
                <text class="pay-popup__field-value text-caption-1 color-text-500">
                  {{ orderInfo.chainShowName || orderInfo.chain }}
                </text>
              </view>
            </view>

            <view class="pay-popup__field">
              <text class="pay-popup__field-label text-body-4 color-text-950">
                {{ $t('vip.receiveAddress') }}
              </text>
              <view class="pay-popup__field-box pay-popup__field-box--address">
                <text class="pay-popup__address text-caption-1 color-text-950">
                  {{ orderInfo.walletAddress ? centerEllipsis(orderInfo.walletAddress, 10, 8) : '' }}
                </text>
                <v-svg-icon icon="Copy2" size="36rpx" :color="appStore.semanticColor.icon['950']" @click="handleCopy" />
              </view>
            </view>
          </view>

          <text class="pay-popup__tip pay-popup__tip--error text-caption-1 color-state-error-500">
            {{ $t('vip.youNeedToPayTip', [showAmount, paymentCurrency]) }}
          </text>

          <view class="pay-popup__tip text-caption-1 color-text-950">
            <text>{{ transferConfirmTip }}</text>
            <text class="color-text-brand-1" @click="handleContact">
              {{ $t('vip.contactService') }}
            </text>
          </view>

          <wd-button
            v-if="cancelPay"
            type="primary"
            size="large"
            block
            custom-class="pay-popup__confirm-btn"
            :loading="buttonStatus === 'checking'"
            :disabled="buttonStatus === 'checking'"
            @click="handleCheckStatus"
          >
            {{ confirmButtonText }}
          </wd-button>

          <template v-if="cancelPay">
            <view class="pay-popup__reason">
              <text class="text-body-3b color-text-950">
                {{ $t('vip.payNoDoneInfoTips') }}
              </text>
              <wd-radio-group v-model="payNodoneReason" type="dot" class="pay-popup__reason-list">
                <view class="pay-popup__reason-item">
                  <wd-radio value="支付流程太复杂">
                    <text class="text-body-3 color-text-500">
                      {{ $t('vip.payNoDoneReason1') }}
                    </text>
                  </wd-radio>
                </view>
                <view class="pay-popup__reason-item">
                  <wd-radio value="价格超出预期">
                    <text class="text-body-3 color-text-500">
                      {{ props.payType ? $t('vip.payNoDoneReason2WithType', [props.payType]) : $t('vip.payNoDoneReason2') }}
                    </text>
                  </wd-radio>
                  <view v-show="payNodoneReason === '价格超出预期'" class="pay-popup__reason-input">
                    <wd-input v-model="payNodoneReasonText" class="pay-popup__reason-input-field" clearable :placeholder="$t('vip.payNoDonePrice')" :maxlength="500" />
                    <text class="text-body-3 color-text-950">
                      USDT
                    </text>
                  </view>
                </view>
                <view class="pay-popup__reason-item">
                  <wd-radio value="随便看看">
                    <text class="text-body-3 color-text-500">
                      {{ $t('vip.payNoDoneReason3') }}
                    </text>
                  </wd-radio>
                </view>
                <view class="pay-popup__reason-item">
                  <wd-radio value="其他原因">
                    <text class="text-body-3 color-text-500">
                      {{ $t('vip.payNoDoneReason4') }}
                    </text>
                  </wd-radio>
                  <wd-input v-show="payNodoneReason === '其他原因'" v-model="payNodoneReasonText" class="pay-popup__reason-input-field" clearable :placeholder="$t('vip.payNoDoneReasonText')" :maxlength="500" />
                </view>
              </wd-radio-group>
            </view>
          </template>
        </view>
      </scroll-view>

      <view
        v-if="!cancelPay"
        class="pay-popup__footer"
        :style="{ paddingBottom: `${safeAreaBottom + 32}rpx` }"
      >
        <wd-button
          type="primary"
          size="large"
          block
          custom-class="pay-popup__confirm-btn"
          :loading="buttonStatus === 'checking'"
          :disabled="buttonStatus === 'checking'"
          @click="handleCheckStatus"
        >
          {{ confirmButtonText }}
        </wd-button>
      </view>

      <view
        v-else
        class="pay-popup__footer pay-popup__footer--cancel"
        :style="{ paddingBottom: `${safeAreaBottom + 32}rpx` }"
      >
        <wd-button
          type="info"
          variant="plain"
          block
          custom-class="pay-popup__order-btn"
          @click="goOrderCenter"
        >
          {{ $t('vip.payNoDoneJumpLink') }}
        </wd-button>
      </view>
    </view>

    <view v-else class="pay-popup__error">
      <text class="text-caption-1 color-text-500">
        {{ $t('vip.orderNotFound') }}
      </text>
    </view>
  </Popup>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.pay-popup__header {
  display: flex;
  align-items: center;
  gap: 48rpx;
}

.pay-popup__countdown {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.pay-popup {
  display: flex;
  flex-direction: column;
  overflow: hidden;

  &__loading,
  &__error {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 400rpx;
    padding: 64rpx 0;
  }

  &__scroll {
    flex-shrink: 1;
    width: 100%;
  }

  &__content {
    display: flex;
    flex-direction: column;
    gap: 32rpx;
    padding: 0 32rpx 32rpx;
  }

  &__warning {
    display: flex;
    align-items: flex-start;
    gap: 16rpx;
    margin: 0 -32rpx;
    padding: 32rpx;
    background-color: var(--v-bg-warning-50, rgba(255, 170, 0, 0.08));
  }

  &__warning-text {
    display: flex;
    flex-direction: column;
    gap: 8rpx;
    flex: 1;
    min-width: 0;
  }

  &__amount {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16rpx;
  }

  &__amount-value {
    display: flex;
    align-items: flex-end;
    gap: 8rpx;
  }

  &__amount-unit {
    padding-bottom: 4rpx;
  }

  &__divider {
    height: 1rpx;
    background-color: var(--v-border-200);
  }

  &__detail {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 32rpx;
  }

  &__qrcode {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__qrcode-image {
    padding: 16rpx;
    border: 2rpx solid var(--v-border-200);
    background: var(--v-bg-static-0);
  }

  &__field {
    display: flex;
    align-items: center;
    gap: 24rpx;
    width: 100%;
  }

  &__field-label {
    flex-shrink: 0;
    line-height: 52rpx;
    white-space: nowrap;
  }

  &__field-box {
    display: flex;
    align-items: center;
    gap: 8rpx;
    flex: 1;
    min-width: 0;
    height: 72rpx;
    padding: 0 16rpx;
    background-color: var(--v-bg-50, #f5f7fa);

    &--address {
      justify-content: space-between;
    }
  }

  &__field-value {
    flex: 1;
    min-width: 0;
    line-height: 40rpx;
  }

  &__address {
    flex: 1;
    min-width: 0;
    line-height: 40rpx;
  }

  &__tip {
    line-height: 40rpx;

    &--error {
      display: block;
    }
  }

  &__reason {
    display: flex;
    flex-direction: column;
    gap: 32rpx;
    padding-top: 16rpx;
    border-top: 1rpx solid var(--v-border-200);
  }

  &__reason-list {
    display: flex;
    flex-direction: column;
    gap: 32rpx;
    width: 100%;
  }

  &__reason-item {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
    width: 100%;
  }

  &__reason-input {
    display: flex;
    align-items: center;
    gap: 16rpx;
    width: 100%;
  }

  &__reason-input-field {
    flex: 1;
    min-width: 0;
  }

  &__footer {
    flex-shrink: 0;
    padding: 16rpx 32rpx 0;
    border-top: 1rpx solid var(--v-border-200);
    background-color: var(--v-bg-000);

    &--cancel {
      :deep(.pay-popup__order-btn) {
        border: 1rpx solid var(--v-border-brand-1, #3d6af2);
        color: var(--v-text-brand-1);
      }
    }
  }

  :deep(.pay-popup__confirm-btn) {
    width: 100%;
  }
}
</style>

<style lang="less">
</style>
