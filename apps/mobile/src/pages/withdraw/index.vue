<script setup lang="ts">
import type { WithdrawChainItem } from '@valulu/api/withdraw'
import type { FormInstance } from '@wot-ui/ui/components/wd-form/types'
import type { WithdrawChainOption } from './hooks/useWithdrawPointDeduct'
import { api_getCommission } from '@valulu/api/commission'
import { api_findOneTokenAccount } from '@valulu/api/tokenAccount'
import { api_chain, api_create } from '@valulu/api/withdraw'
import { LocaleType } from '@valulu/enums'
import { zodAdapter } from '@wot-ui/ui'
import { useRequest } from 'alova/client'
import { z } from 'zod'
import SelectPopup from '@/components/SelectPopup'
import SvgIcon from '@/components/SvgIcon'
import { useGuide } from '@/hooks/useGuide'
import { useAppStore } from '@/stores/app'
import { $b, $t } from '@/utils'
import { isETHAddress, isSOLAddress } from '@/utils/chainInfo'
import { useWithdrawPointDeduct } from './hooks/useWithdrawPointDeduct'

const { openGuide } = useGuide()

function showGuide() {
  openGuide({
    [LocaleType.EN_US]: 'Withdrawals can only be made via on-chain transfers to external addresses. These transactions are processed on the blockchain, generate a transaction ID, and incur network fees.',
    [LocaleType.ZH_CN]: '您仅可通过链上转账提现至外部地址，此类转账将在区块链上完成，会生成交易 ID 并收取网络费用。',
    [LocaleType.ZH_TW]: '您僅可通過鏈上轉賬提現至外部地址，此類轉賬將在區塊鏈上完成，會生成交易 ID 並收取網絡費用。',
    [LocaleType.VI_VN]: 'Bạn chỉ có thể rút tiền thông qua chuyển khoản on-chain đến địa chỉ bên ngoài. Giao dịch sẽ được thực hiện trên blockchain, tạo mã giao dịch và phát sinh phí mạng.'
  })
}

definePage({
  layout: false
})

const options = ref<WithdrawChainOption[]>([])

const formData = reactive<{
  totalAmount?: number
  chain?: string
  toAddress?: string
}>({
  totalAmount: void 0,
  chain: void 0,
  toAddress: void 0
})

const TOKEN = 'USDT'
const maxAmount = ref(0)
const isFreeze = ref<boolean | string>('')

const { send: getMaxAmount } = useRequest(() => api_findOneTokenAccount({
  token: TOKEN
})).onSuccess(res => {
  maxAmount.value = res.data?.balance || 0
})

const { loading, send, abort } = useRequest(() => api_chain({
  totalAmount: formData.totalAmount || 0
})).onSuccess(res => {
  options.value = res.data.map((item: WithdrawChainItem) => ({
    label: item.showName,
    value: item.chain,
    chain: item.chain,
    showName: item.showName,
    fee: Number(item.fee),
    minWithdrawAmount: Number(item.minWithdrawAmount),
    pointBalance: Number(item.pointBalance) || 0,
    pointToUsdtRatio: Number(item.pointToUsdtRatio) || 0,
    maxDeductPercent: Number(item.maxDeductPercent) || 0,
    deductMinPercent: Number(item.deductMinPercent) || 0,
    pointStep: Number(item.pointStep) || 1
  }))
})

const { send: getStatus } = useRequest(() => api_getCommission()).onSuccess(res => {
  isFreeze.value = res.data.freeze
})

watch(() => formData.totalAmount, () => {
  abort()
  send()
})

const fee = computed(() => {
  if (!formData.chain || loading.value) return 0
  return Number(options.value.find(v => v.value === formData.chain)?.fee ?? 0)
})

const selectedChainRow = computed(() => {
  if (!formData.chain || loading.value) return undefined
  return options.value.find(option => option.value === formData.chain)
})

const {
  pointDeductEnabled,
  selectedUsePoints,
  effectiveUsePoints,
  pointDeductContext,
  pointDeductUsdt
} = useWithdrawPointDeduct({
  chainRow: selectedChainRow,
  fee,
  loading
})

const pointDeductUi = computed(() => {
  const ctx = pointDeductContext.value
  return ctx.eligible ? ctx : null
})

const pointDeductControlsInteractive = computed(
  () => pointDeductContext.value.eligible === true && !loading.value
)

const pointDeductSliderLocked = computed(
  () => !pointDeductControlsInteractive.value || !pointDeductEnabled.value
)

const pointDeductUiMuted = computed(() => !pointDeductControlsInteractive.value)

const balanceForCheckbox = computed(() => {
  if (!options.value.length) return 0
  const bySelected = formData.chain
    ? options.value.find(option => option.value === formData.chain)?.pointBalance
    : undefined
  const raw = bySelected ?? options.value[0].pointBalance
  return Math.max(0, Math.floor(Number(raw) || 0))
})

const POINT_SLIDER_PLACEHOLDER_MAX = 1000
const POINT_SLIDER_PLACEHOLDER_STEP = 50

const pointSliderBounds = computed(() => {
  const ui = pointDeductUi.value
  if (ui) {
    return {
      min: ui.minPoints,
      max: ui.maxPoints,
      step: ui.step
    }
  }
  return {
    min: 0,
    max: POINT_SLIDER_PLACEHOLDER_MAX,
    step: POINT_SLIDER_PLACEHOLDER_STEP
  }
})

const pointDeductUsdtDisplay = computed(() =>
  effectiveUsePoints.value > 0 ? pointDeductUsdt.value.toPrice() : ''
)

const minAmount = computed(() => {
  if (!formData.chain || loading.value) return 0
  return Number(options.value.find(v => v.value === formData.chain)?.minWithdrawAmount ?? 0)
})

const arrivalAmount = computed(() => {
  if (!formData.totalAmount) return $b(0)
  return $b(formData.totalAmount).minus($b(fee.value)).plus(pointDeductUsdt.value)
})

const arrivalAmountDisplay = computed(() => {
  if (!formData.totalAmount) return '0'
  return arrivalAmount.value.toPrice()
})

function handleMax() {
  formData.totalAmount = maxAmount.value
}

function addressValidator(val: string) {
  switch (formData.chain) {
    case 'ETH':
      return isETHAddress(val)
    case 'SOL':
      return isSOLAddress(val)
    default:
      return true
  }
}

const schema = computed(() => zodAdapter(
  z.object({
    chain: z.string().min(1, $t('vip.pleaseSelectChain')),
    toAddress: z
      .string()
      .min(1, $t('user.withdrawAddressTip'))
      .refine(value => addressValidator(value), $t('common.networkInputPlaceholder')),
    totalAmount: z.union([z.number(), z.string()]).refine(value => {
      if (value == null || value === '') return false
      return true
    }, $t('common.inputPlaceholder'))
  }),
  {
    isRequired(path: string) {
      return ['chain', 'toAddress', 'totalAmount'].includes(path)
    }
  }
))

const formRef = useTemplateRef<FormInstance>('form')

async function onChainChange() {
  formData.toAddress = void 0
  await nextTick()
  formRef.value?.reset()
}

const confirmLoading = ref(false)

const toast = useToast()

async function handleConfirm() {
  try {
    const { valid } = await formRef.value?.validate() || {}
    if (valid !== true) return
    if (arrivalAmount.value.isLessThanOrEqualTo(0)) return toast.error($t('user.withdrawAmountTip'))
    confirmLoading.value = true
    await api_create({
      totalAmount: formData.totalAmount!,
      fee: fee.value,
      chain: formData.chain!,
      toAddress: formData.toAddress!,
      usePoints: effectiveUsePoints.value
    })
    toast.success($t('common.success'))
    reload()
  } catch (err) {
    console.error(err)
  } finally {
    confirmLoading.value = false
  }
}

function reload() {
  getMaxAmount()
  send()
  getStatus()
  Object.assign(formData, {
    totalAmount: void 0,
    chain: void 0,
    toAddress: void 0
  })
  formRef.value?.reset()
}

const router = useRouter()

function handleToHistory() {
  router.push({
    path: '/pages/withdraw/record'
  })
}

const appStore = useAppStore()

const safeAreaBottom = `${uni.getWindowInfo().safeAreaInsets.bottom}px`
</script>

<template>
  <uni-layout name="default" :refresh="false">
    <template #title>
      {{ $t('user.withdraw') }}
    </template>
    <template #navbar.options>
      <text class="text-body-3 color-text-brand-1" @click="handleToHistory">
        {{ $t('user.withdrawRecord') }}
      </text>
    </template>
    <view class="withdraw">
      <wd-form
        ref="form"
        :model="formData"
        :schema="schema"
      >
        <view class="text-body-3 color-text-950">
          {{ $t('user.network') }}
        </view>
        <wd-form-item prop="chain" class="mt-16rpx">
          <SelectPopup
            v-model="formData.chain"
            :options
            :placeholder="$t('vip.pleaseSelectChain')"
            size="large"
            @change="onChainChange"
          />
        </wd-form-item>
        <view class="mt-32rpx text-body-3 color-text-950">
          {{ $t('user.withdrawAddress') }}
        </view>
        <wd-form-item prop="toAddress" class="mt-16rpx">
          <wd-input
            v-model="formData.toAddress"
            :placeholder="$t('user.withdrawAddressTip')"
            size="large"
          />
        </wd-form-item>
        <view class="mt-16rpx text-caption-2 color-text-500">
          {{ $t('user.networkTip') }}
        </view>
        <view class="mt-32rpx text-body-3 color-text-950">
          {{ $t('user.withdrawAmount') }}
        </view>
        <wd-form-item prop="totalAmount" class="mt-16rpx">
          <wd-input
            v-model="formData.totalAmount"
            :placeholder="$t('common.inputPlaceholder')"
            type="digit"
            size="large"
          >
            <template #suffix>
              <view class="flex items-center gap-16rpx text-caption-1">
                {{ TOKEN }}
                <view class="color-text-brand-1 cursor-pointer" @click="handleMax">
                  {{ $t('user.max') }}
                </view>
              </view>
            </template>
          </wd-input>
        </wd-form-item>
        <view class="mt-16rpx flex justify-between text-caption-2">
          <view class="color-text-500">
            {{ $t('user.minWithdrawAmount') }}
          </view>
          <view class="color-text-950">
            {{ minAmount }} {{ TOKEN }}
          </view>
        </view>
        <view class="mt-16rpx flex justify-between text-caption-2">
          <view class="color-text-500">
            {{ $t('user.withdrawableAmount') }}
          </view>
          <view class="color-text-950">
            {{ maxAmount }} {{ TOKEN }}
          </view>
        </view>
        <view class="mt-16rpx flex items-center gap-16rpx text-caption-2 color-text-500">
          {{ $t('user.arrivalDaysTip') }}
        </view>

        <view
          class="withdraw-point-deduct mt-32rpx pt-32rpx"
          :class="pointDeductUiMuted && 'withdraw-point-deduct--muted'"
        >
          <view class="withdraw-point-deduct__header">
            <wd-checkbox
              v-model="pointDeductEnabled"
              type="square"
              size="large"
              :disabled="!pointDeductControlsInteractive"
              class="flex-shrink-0"
            />
            <text class="text-caption-1 color-text-600">
              {{ $t('user.withdrawPointDeductWithBalance', { n: balanceForCheckbox }) }}
            </text>
          </view>
          <view class="mt-24rpx text-caption-2 color-text-500">
            {{ $t('user.withdrawPointDeductSliderLabel') }}
            <text class="color-text-950 text-body-3b">
              {{ effectiveUsePoints }}
            </text>
          </view>
          <wd-slider
            v-model="selectedUsePoints"
            class="withdraw-point-deduct__slider mt-16rpx"
            :disabled="pointDeductSliderLocked"
            :min="pointSliderBounds.min"
            :max="pointSliderBounds.max"
            :step="pointSliderBounds.step"
            hide-label
            hide-min-max
            :active-color="appStore.semanticColor.text['brand-1']"
            inactive-color="var(--v-bg-100)"
            custom-style="--wot-slider-bar-bg: var(--v-bg-100); --wot-slider-line-bg: var(--v-text-brand-1);"
          />
          <wd-input-number
            v-model="selectedUsePoints"
            class="withdraw-point-deduct__input-number mt-24rpx"
            theme="outline"
            step-strictly
            :disabled="pointDeductSliderLocked"
            :min="pointSliderBounds.min"
            :max="pointSliderBounds.max"
            :step="pointSliderBounds.step"
            input-width="200rpx"
          />
          <text class="withdraw-point-deduct__hint mt-16rpx text-caption-1 color-text-400">
            <template v-if="pointDeductUi">
              {{
                $t('user.withdrawPointDeductRuleHint', {
                  ratio: pointDeductUi.ratio,
                  maxPct: pointDeductUi.maxDeductPercent,
                  maxPts: pointDeductUi.maxPoints,
                })
              }}
            </template>
            <template v-else>
              {{ $t('user.withdrawPointDeductUnavailableHint') }}
            </template>
          </text>
        </view>

        <view class="h-200rpx" />
      </wd-form>
      <view class="footer">
        <view>
          <view class="text-caption-2 color-text-500">
            {{ $t('user.arrivalAmount') }}
          </view>
          <view class="mt-8rpx color-text-950 flex flex-items-baseline gap-1em">
            <text class="text-body-2b">
              {{ arrivalAmountDisplay }}
            </text>
            <text class="text-caption-1b">
              {{ TOKEN }}
            </text>
          </view>
          <view class="mt-8rpx flex flex-items-center gap-16rpx">
            <view class="text-caption-2 color-text-500">
              {{ $t('user.fee') }} {{ fee || '--' }} {{ TOKEN }}
            </view>
            <SvgIcon
              icon="WarningCircle"
              size="32"
              class="cursor-pointer"
              :color="appStore.semanticColor.icon['950']"
              @click.stop="showGuide"
            />
          </view>
          <view
            v-if="effectiveUsePoints > 0"
            class="mt-8rpx text-caption-2 color-text-500"
          >
            {{ $t('user.withdrawPointDeductFeeCredit') }} {{ pointDeductUsdtDisplay }} {{ TOKEN }}
          </view>
        </view>
        <wd-button v-if="!isFreeze || isFreeze === '0'" :loading="confirmLoading" style="min-width: 312rpx;" size="large" @click="handleConfirm">
          {{ $t('user.withdraw') }}
        </wd-button>
        <wd-button v-else style="min-width: 312rpx;" size="large" disabled>
          {{ $t('user.freeze') }}
        </wd-button>
      </view>
    </view>
  </uni-layout>
</template>

<style scoped lang="less">
.withdraw {
  padding: 32rpx;
  padding-bottom: 64rpx;

  .footer {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 32rpx 32rpx calc(v-bind(safeAreaBottom) + 32rpx);
    border-top: 2rpx solid var(--v-border-200);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16rpx;
    background-color: var(--v-bg-000);
  }
}

.withdraw-point-deduct {
  border-top: 2rpx solid var(--v-border-200);

  &__header {
    display: flex;
    align-items: flex-start;
    gap: 16rpx;
  }

  &__hint {
    display: block;
    line-height: 36rpx;
    word-break: break-word;
  }

  &__slider {
    :deep(.wd-slider__bar) {
      background-color: var(--v-bg-100) !important;
    }

    :deep(.wd-slider__bar-inner) {
      background-color: var(--v-text-brand-1) !important;
    }
  }

  &--muted {
    opacity: 0.52;
  }
}
</style>
