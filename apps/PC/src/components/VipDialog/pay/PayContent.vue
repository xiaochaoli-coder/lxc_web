<script setup lang="ts">
import type { GetOrderDetailRes } from '@valulu/api/order'
import { api_getOrderDetail, api_getOrderStatus } from '@valulu/api/order'
import { OrderStatus } from '@valulu/enums'
import { useClipboard } from '@vueuse/core'
import QRCode from 'qrcode'
import { MessagePlugin } from 'tdesign-vue-next'
import SvgIcon from '@/components/SvgIcon'
import { router } from '@/plugins/router'
import { useAppStore } from '@/stores/app.ts'
import { useUserStore } from '@/stores/user.ts'
import { $t } from '@/utils'

const props = defineProps<{
  orderCode: string
  cancelPay?: boolean
  payType?: string
}>()

const emit = defineEmits<{
  close: [string?, string?]
}>()

const qrcodeRef = ref<HTMLImageElement>()
const time = ref('')
const isChecking = ref(false)
const isLoading = ref(false)
const orderInfo = ref<GetOrderDetailRes | null>(null)
const buttonStatus = ref<'idle' | 'checking' | 'success'>('idle')

watch(
  () => props.orderCode,
  newCode => {
    if (newCode) {
      buttonStatus.value = 'idle'
      fetchOrderDetail()
    }
  },
  { immediate: true }
)

watch(
  () => orderInfo.value?.walletAddress,
  address => {
    if (address)
      generateQrCode(address)
  }
)

let countdownTimer: ReturnType<typeof setInterval> | null = null
let statusCheckTimer: ReturnType<typeof setInterval> | null = null

function formatCountdownTime(milliseconds: number): string {
  const totalSeconds = Math.floor(milliseconds / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}：${String(seconds).padStart(2, '0')}`
}

function startCountdown() {
  stopCountdown()
  if (!orderInfo.value?.planExpireTime)
    return

  const updateCountdown = () => {
    const now = Date.now()
    const targetTime = new Date(orderInfo.value!.planExpireTime as unknown as string | number | Date).getTime()
    const remainingTime = targetTime - now
    if (remainingTime <= 0) {
      stopCountdown()
      time.value = '00：00'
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

async function generateQrCode(address: string) {
  try {
    const url = await QRCode.toDataURL(address, {
      width: 80,
      margin: 0
    })
    await nextTick()
    if (qrcodeRef.value)
      qrcodeRef.value.src = url
  } catch (error) {
    console.error('生成二维码失败:', error)
  }
}

async function fetchOrderDetail() {
  if (!props.orderCode)
    return

  isLoading.value = true
  try {
    const res = await api_getOrderDetail(props.orderCode)
    orderInfo.value = res
    if (res.walletAddress)
      startCountdown()
  } catch (error: any) {
    MessagePlugin.error(error?.message || $t('vip.getOrderDetailFailed'))
  } finally {
    isLoading.value = false
  }
}

const { copy } = useClipboard({ legacy: true })

function handleCopy() {
  if (!orderInfo.value?.walletAddress)
    return
  copy(orderInfo.value.walletAddress)
  MessagePlugin.success($t('common.copySuccess'))
}

const appStore = useAppStore()
const userStore = useUserStore()

async function checkOrderStatus() {
  if (!props.orderCode)
    return

  try {
    const status = await api_getOrderStatus(props.orderCode)
    if (orderInfo.value)
      orderInfo.value.status = status

    if (status === OrderStatus.COMPLETED) {
      stopCountdown()
      stopStatusCheck()
      buttonStatus.value = 'success'
      MessagePlugin.success($t('vip.paymentSuccess'))
      setTimeout(() => {
        emit('close')
        setTimeout(async () => {
          if (userStore.userInfo)
            userStore.userInfo = void 0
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
  if (isChecking.value || !props.orderCode || buttonStatus.value === 'checking')
    return

  buttonStatus.value = 'checking'
  isChecking.value = true
  await checkOrderStatus()
  stopStatusCheck()
  statusCheckTimer = setInterval(() => {
    checkOrderStatus()
  }, 10 * 1000)
  setTimeout(() => {
    isChecking.value = false
  }, 500)
}

function handleContact() {
  window.open('https://t.me/valuescanCN', '_blank')
}

const payNodoneReason = ref('')
const payNodoneReasonTextPrice = ref('')
const payNodoneReasonText = ref('')

const priceExceedReasonLabel = computed(() => {
  const typeLabel = props.payType || 'VIP'
  return $t('vip.payNoDoneReason2WithType', [typeLabel])
})

function confirmButtonText() {
  if (buttonStatus.value === 'checking')
    return $t('vip.checking')
  if (buttonStatus.value === 'success')
    return $t('vip.paymentSuccess')
  return props.cancelPay ? $t('vip.iHaveTransferred') : $t('vip.confirmTransferSuccess')
}

function goOrderCenter() {
  router.push('/user/order')
  emit('close')
}

function handleClose() {
  if (['支付流程太复杂', '随便看看'].includes(payNodoneReason.value)) {
    emit('close', payNodoneReason.value, '')
    return
  }
  emit(
    'close',
    payNodoneReason.value,
    payNodoneReason.value === '其他原因' ? payNodoneReasonText.value : payNodoneReasonTextPrice.value
  )
}

const showAmount = computed(() => {
  return (Number(orderInfo.value?.payAmount || 0) - Number(orderInfo.value?.actualAmount || 0)).toFixed(2)
})

onBeforeUnmount(() => {
  stopCountdown()
  stopStatusCheck()
})
</script>

<template>
  <div class="order-content">
    <div v-if="isLoading" class="loading-container">
      <t-loading size="large" />
    </div>

    <template v-else-if="orderInfo">
      <!-- 正常支付：金额卡 -->
      <div v-if="orderInfo.walletAddress && !cancelPay" class="amount-card">
        <div class="amount-card__header">
          <span class="text-caption-1 color-text-500">{{ $t('vip.youNeedToPay') }}</span>
          <div class="countdown">
            <SvgIcon icon="TimeHourglass" :color="appStore.semanticColor.icon['950']" :size="20" />
            <span class="countdown__time">{{ time || '00：00' }}</span>
          </div>
        </div>
        <div class="amount-card__value">
          <span class="amount-card__num">{{ showAmount }}</span>
          <span class="amount-card__unit">{{ orderInfo.currency || 'USDT' }}</span>
        </div>
      </div>

      <!-- 取消态：警告 banner -->
      <div v-show="cancelPay" class="cancel-banner">
        <div class="cancel-banner__left">
          <SvgIcon
            icon="WarningTriangle"
            :color="appStore.semanticColor.state.warning['500']"
            :size="24"
            :fixed-color="false"
          />
          <div>
            <p class="text-caption-1b color-text-950">
              {{ $t('vip.payNoDone') }}
            </p>
            <p class="text-caption-2 color-text-500">
              {{ $t('vip.payNoDoneTip') }}
            </p>
          </div>
        </div>
        <div class="countdown">
          <SvgIcon icon="TimeHourglass" :color="appStore.semanticColor.icon['950']" :size="20" />
          <span class="countdown__time">{{ time || '00：00' }}</span>
        </div>
      </div>

      <div v-show="cancelPay" class="price-card flex flex-col gap-8px items-center">
        <p class="w-full text-caption-2 color-text-950 text-left">
          {{ $t('vip.cacenPayTip') }}
        </p>
        <span class="price-card__label text-caption-1 color-text-500">{{ $t('vip.youNeedToPay') }}:</span>
        <span class="price-card__value text-headline-3 color-text-950">
          {{ showAmount }}
          <span class="price-card__unit text-caption-1 color-text-500">{{ orderInfo.currency || 'USDT' }}</span>
        </span>
      </div>

      <!-- 支付信息卡 -->
      <div v-if="orderInfo.walletAddress" class="payment-card">
        <div class="flex items-center gap-16px">
          <div class="qrcode">
            <img ref="qrcodeRef" alt="QR Code" class="qrcode__img">
          </div>
          <div class="fields">
            <div class="field">
              <span class="field__label">{{ $t('vip.selectNetwork') }}</span>
              <span class="field__value text-caption-1 color-text-500">{{ orderInfo.chainShowName }}</span>
            </div>
            <div class="field field--address">
              <span class="field__label">{{ $t('vip.receiveAddress') }}</span>
              <div class="field__address">
                {{ orderInfo.walletAddress }}
                <div class="field__copy" @click="handleCopy">
                  <SvgIcon icon="Copy2" :size="18" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="payment-card__tip">
          {{ $t('vip.youNeedToPayTip', [orderInfo.payAmount, orderInfo.currency || 'USDT']) }}
        </div>

        <div class="payment-card__footer">
          <p class="payment-card__help">
            <span>{{ cancelPay ? $t('vip.transferAfterClickConfirm') : $t('vip.transferAfterClickConfirmToken') }}</span>
            <span class="payment-card__link" @click="handleContact">{{ $t('vip.contactService') }}</span>
          </p>
          <t-button
            class="payment-card__btn"
            theme="primary"
            :loading="buttonStatus === 'checking'"
            :disabled="buttonStatus === 'checking'"
            @click="handleCheckStatus"
          >
            {{ confirmButtonText() }}
          </t-button>
        </div>
      </div>

      <!-- 取消原因 -->
      <div v-show="cancelPay" class="reason-card">
        <div class="text-body-3b color-text-950">
          {{ $t('vip.payNoDoneInfoTips') }}
        </div>
        <t-radio-group v-model="payNodoneReason" class="reason-list">
          <div
            class="reason-item"
            :class="{ 'is-active': payNodoneReason === '支付流程太复杂' }"
            @click="payNodoneReason = '支付流程太复杂'"
          >
            <t-radio value="支付流程太复杂">
              <span class="text-body-3" :class="payNodoneReason === '支付流程太复杂' ? 'color-text-950' : 'color-text-500'">
                {{ $t('vip.payNoDoneReason1') }}
              </span>
            </t-radio>
          </div>

          <div
            class="reason-item"
            :class="{ 'is-active': payNodoneReason === '价格超出预期' }"
            @click="payNodoneReason = '价格超出预期'"
          >
            <t-radio value="价格超出预期">
              <span class="text-body-3" :class="payNodoneReason === '价格超出预期' ? 'color-text-950' : 'color-text-500'">
                {{ priceExceedReasonLabel }}
              </span>
            </t-radio>
            <div v-show="payNodoneReason === '价格超出预期'" class="reason-item__extra" @click.stop>
              <t-input
                v-model="payNodoneReasonTextPrice"
                clearable
                maxlength="500"
                :placeholder="$t('vip.payNoDonePrice')"
              />
              <span class="text-body-3 color-text-950">USDT</span>
            </div>
          </div>

          <div
            class="reason-item"
            :class="{ 'is-active': payNodoneReason === '随便看看' }"
            @click="payNodoneReason = '随便看看'"
          >
            <t-radio value="随便看看">
              <span class="text-body-3" :class="payNodoneReason === '随便看看' ? 'color-text-950' : 'color-text-500'">
                {{ $t('vip.payNoDoneReason3') }}
              </span>
            </t-radio>
          </div>

          <div
            class="reason-item"
            :class="{ 'is-active': payNodoneReason === '其他原因' }"
            @click="payNodoneReason = '其他原因'"
          >
            <t-radio value="其他原因">
              <span class="text-body-3" :class="payNodoneReason === '其他原因' ? 'color-text-950' : 'color-text-500'">
                {{ $t('vip.payNoDoneReason4') }}
              </span>
            </t-radio>
            <div v-show="payNodoneReason === '其他原因'" class="reason-item__extra" @click.stop>
              <t-input
                v-model="payNodoneReasonText"
                clearable
                maxlength="500"
                class="w-full"
                :placeholder="$t('vip.payNoDoneReasonText')"
              />
            </div>
          </div>
        </t-radio-group>
      </div>

      <div v-show="cancelPay" class="cancel-actions">
        <t-button theme="default" variant="outline" class="cancel-actions__btn" @click.stop="handleClose">
          {{ $t('vip.payNoDoneClose') }}
        </t-button>
        <div class="cancel-actions__link text-caption-1 color-text-brand-1 cursor-pointer" @click="goOrderCenter">
          {{ $t('vip.payNoDoneJumpLink') }}
        </div>
      </div>
    </template>

    <div v-else class="error-container">
      <p>{{ $t('vip.orderNotFound') }}</p>
    </div>
  </div>
</template>

<style lang="less" scoped>
@import '@valulu/style/mixins.less';
@import '@/styles/mixin.less';

.order-content {
  min-height: 320px;
  max-height: 70vh;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  background: var(--v-bg-50);
  overflow: auto;
  .scrollbar();
}

.loading-container,
.error-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 320px;
  color: var(--v-text-500);
}

.countdown {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 28px;

  &__time {
    .text-body-2b();
    color: var(--v-text-950);
  }
}

.amount-card {
  background: var(--v-bg-000);
  border: 1px solid var(--v-border-200);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__value {
    display: flex;
    align-items: flex-end;
    gap: 4px;
  }

  &__num {
    .text-headline-3();
    color: var(--v-text-950);
  }

  &__unit {
    .text-caption-1();
    color: var(--v-text-950);
    padding-bottom: 8px;
  }
}

.cancel-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px;
  background: var(--v-state-warning-50);

  &__left {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
}
.price-card {
  padding: 16px;
  background: var(--v-bg-000);
  border: 1px solid var(--v-border-200);
}
.payment-card {
  background: var(--v-bg-000);
  border: 1px solid var(--v-border-200);
  padding: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;

  &__tip {
    width: 100%;
    .text-caption-2();
    color: var(--v-state-error-500);
  }

  &__footer {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  &__help {
    .text-caption-2();
    color: var(--v-text-500);
  }

  &__link {
    color: var(--v-text-brand-1);
    cursor: pointer;

    &:hover {
      text-decoration: underline;
    }
  }

  &__btn {
    align-self: flex-end;
    width: 176px;
  }
}

.qrcode {
  width: 140px;
  height: 140px;
  border: 1px solid var(--v-border-200);
  padding: 4px;
  overflow: hidden;
  flex-shrink: 0;

  &__img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.fields {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;

  &__label {
    .text-caption-2();
    color: var(--v-text-500);
    width: 60px;
    flex-shrink: 0;
  }

  &__value {
    width: 100%;
    min-height: 36px;
    padding: 8px;
    background: var(--v-bg-50);
  }

  &--address {
    justify-content: flex-start;
  }

  &__address {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    .text-caption-1();
    flex: 1;
    min-width: 0;
    color: var(--v-text-950);
    word-break: break-all;
    padding: 4px 8px;
    background: var(--v-bg-50);
  }

  &__copy {
    flex-shrink: 0;
    cursor: pointer;
    display: flex;
    align-items: center;

    &:hover {
      opacity: 0.7;
    }
  }
}

.reason-card {
  background: var(--v-bg-000);
  border: 1px solid var(--v-border-200);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;

  .reason-list {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .reason-item {
    border: 1px solid var(--v-border-200);
    background: var(--v-bg-000);
    padding: 6px;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 100%;

    &.is-active {
      border-color: var(--v-border-brand-1);
    }

    &__extra {
      display: flex;
      align-items: center;
      gap: 4px;
      width: 100%;

      :deep(.t-input__wrap) {
        flex: 1;
      }
    }

    :deep(.t-radio) {
      width: 100%;
    }
  }
}

.cancel-actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;

  &__btn {
    width: 176px;
    color: var(--v-text-500);
    border-color: var(--v-border-200);
  }
}
</style>
