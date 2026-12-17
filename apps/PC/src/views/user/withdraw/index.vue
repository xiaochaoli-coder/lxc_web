<script lang="ts" setup>
import type { WithdrawChainItem } from '@valulu/api/withdraw'
import type { CustomValidator, FormInstanceFunctions, TdFormProps } from 'tdesign-vue-next'
import type { WithdrawChainOption } from './hooks/useWithdrawPointDeduct.ts'
import { api_getCommission } from '@valulu/api/commission'
import { api_findOneTokenAccount } from '@valulu/api/tokenAccount'
import { api_chain, api_create } from '@valulu/api/withdraw'
import { LocaleType } from '@valulu/enums'
import { useRequest } from 'alova/client'
import { MessagePlugin } from 'tdesign-vue-next'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { $b, $t } from '@/utils'
import { isETHAddress, isSOLAddress } from '@/utils/chainInfo.ts'
import History from './components/History.vue'
import { useWithdrawPointDeduct } from './hooks/useWithdrawPointDeduct.ts'

const options = ref<Array<WithdrawChainOption>>([])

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
  // 两位小数直接截断（非四舍五入），如 0.008 → 0、2.007 → 2
  maxAmount.value = $b(res.data?.balance || 0).decimalPlaces(2, $b.ROUND_DOWN).toNumber()
})

const { loading, send, abort } = useRequest(() => api_chain({
  totalAmount: formData.totalAmount || 0
})).onSuccess(res => {
  options.value = res.data.map((v: WithdrawChainItem) => ({
    label: v.showName,
    value: v.chain,
    chain: v.chain,
    showName: v.showName,
    fee: Number(v.fee),
    minWithdrawAmount: Number(v.minWithdrawAmount),
    pointBalance: Number(v.pointBalance) || 0,
    pointToUsdtRatio: Number(v.pointToUsdtRatio) || 0,
    maxDeductPercent: Number(v.maxDeductPercent) || 0,
    deductMinPercent: Number(v.deductMinPercent) || 0,
    pointStep: Number(v.pointStep) || 1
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
  const row = options.value.find(v => v.value === formData.chain)
  return Number(row?.fee ?? 0)
})

const selectedChainRow = computed(() => {
  if (!formData.chain || loading.value) return undefined
  return options.value.find(o => o.value === formData.chain)
})

const {
  pointDeductEnabled,
  selectedUsePoints,
  effectiveUsePoints,
  pointDeductContext,
  pointDeductUsdt,
  clampPoints
} = useWithdrawPointDeduct({
  chainRow: selectedChainRow,
  fee,
  loading
})

const pointDeductUi = computed(() => {
  const ctx = pointDeductContext.value
  return ctx.eligible ? ctx : null
})

/** 可交互：已选链、链数据已就绪且满足积分抵扣条件 */
const pointDeductControlsInteractive = computed(
  () => pointDeductContext.value.eligible === true && !loading.value
)

/** 滑块与数字输入不可用：未满足条件，或未勾选使用积分 */
const pointDeductSliderLocked = computed(
  () => !pointDeductControlsInteractive.value || !pointDeductEnabled.value
)

/** 置灰整个区域：不可交互时降低对比度 */
const pointDeductUiMuted = computed(() => !pointDeductControlsInteractive.value)

/** 勾选旁展示的可用积分：`/withdraw/chain` 各链 `pointBalance` 为用户维度，未选链时取列表任一项即可 */
const balanceForCheckbox = computed(() => {
  const opts = options.value
  if (!opts.length) return 0
  const bySelected = formData.chain
    ? opts.find(o => o.value === formData.chain)?.pointBalance
    : undefined
  const raw = bySelected ?? opts[0].pointBalance
  return Math.max(0, Math.floor(Number(raw) || 0))
})

/** 不可用时的占位范围，保证滑块仍可渲染 */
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

/** 强制刷新 TDesign InputNumber 内部展示（避免与 v-model 脱节） */
const withdrawPointsInputKey = ref(0)
const withdrawPointsNumberWrapRef = useTemplateRef<HTMLDivElement>('withdrawPointsNumberWrap')
const withdrawPointsInputFocused = ref(false)

function readPointsNumberFromWrap(): number | null {
  const wrap = withdrawPointsNumberWrapRef.value
  const el = wrap?.querySelector('input')
  if (!(el instanceof HTMLInputElement)) return null
  if (!el.value.trim()) return null
  const parsed = Number(String(el.value).replace(/,/g, ''))
  return Number.isFinite(parsed) ? parsed : null
}

async function commitWithdrawPointsNormalizedFromDomOrModel() {
  if (pointDeductSliderLocked.value || !pointDeductContext.value.eligible) return
  const fromDom = readPointsNumberFromWrap()
  const raw = fromDom !== null ? fromDom : Number(selectedUsePoints.value)
  const normalized = clampPoints(Number.isFinite(raw) ? raw : 0)
  selectedUsePoints.value = normalized
  await nextTick()
  withdrawPointsInputKey.value += 1
}

function onWithdrawPointsWrapFocusIn() {
  withdrawPointsInputFocused.value = true
}

async function onWithdrawPointsWrapFocusOut(evt: FocusEvent) {
  const wrap = withdrawPointsNumberWrapRef.value
  const nextTarget = evt.relatedTarget as Node | null
  if (wrap?.contains(nextTarget)) return
  withdrawPointsInputFocused.value = false
  await commitWithdrawPointsNormalizedFromDomOrModel()
}

watch(selectedUsePoints, val => {
  if (withdrawPointsInputFocused.value) return
  if (pointDeductSliderLocked.value || !pointDeductContext.value.eligible) return
  const clamped = clampPoints(Number(val) || 0)
  if (clamped !== val) {
    selectedUsePoints.value = clamped
    void nextTick(() => {
      withdrawPointsInputKey.value += 1
    })
  }
})

const addressValidator: CustomValidator = val => {
  switch (formData.chain) {
    case 'ETH':
      return isETHAddress(val)
    case 'SOL':
      return isSOLAddress(val)
    default:
      return true
  }
}

const rules = computed<TdFormProps['rules']>(() => ({
  chain: [{ required: true, message: $t('vip.pleaseSelectChain') }],
  toAddress: [
    { required: true, message: $t('user.withdrawAddressTip') },
    { validator: addressValidator, message: $t('user.invalidAddress') }
  ],
  totalAmount: [{ required: true, message: $t('common.inputPlaceholder') }]
}))

const formRef = useTemplateRef<FormInstanceFunctions>('form')

async function onChainChange() {
  formData.toAddress = void 0
  await nextTick()
  formRef.value?.reset({ fields: ['toAddress'] })
}

const confirmLoading = ref(false)

async function handleConfirm() {
  try {
    const valid = await formRef.value?.validate()
    if (valid !== true) return
    if (arrivalAmount.value.isLessThanOrEqualTo(0)) return MessagePlugin.error($t('user.withdrawAmountTip'))
    withdrawPointsInputFocused.value = false
    await commitWithdrawPointsNormalizedFromDomOrModel()
    confirmLoading.value = true
    await api_create({
      totalAmount: formData.totalAmount!,
      fee: fee.value,
      chain: formData.chain!,
      toAddress: formData.toAddress!,
      usePoints: effectiveUsePoints.value
    })
    await MessagePlugin.success($t('common.success'))
    reload()
  } catch (err) {
    console.error(err)
  } finally {
    confirmLoading.value = false
  }
}

const historyRef = useTemplateRef<InstanceType<typeof History>>('history')

function reload() {
  historyRef.value?.reload()
  getMaxAmount()
  send()
  getStatus()
  formRef.value?.reset()
}

const GuideDialog = defineAsyncComponent(() => import('@/components/Guide').then(module => module.GuideDialog))
const guideDialogRef = useTemplateRef<InstanceType<typeof GuideDialog>>('guideDialog')

function handleGuideModal() {
  guideDialogRef.value?.open({
    [LocaleType.EN_US]: 'Withdrawals can only be made via on-chain transfers to external addresses. These transactions are processed on the blockchain, generate a transaction ID, and incur network fees.',
    [LocaleType.ZH_CN]: '您仅可通过链上转账提现至外部地址，此类转账将在区块链上完成，会生成交易 ID 并收取网络费用。',
    [LocaleType.ZH_TW]: '您僅可通過鏈上轉賬提現至外部地址，此類轉賬將在區塊鏈上完成，會生成交易 ID 並收取網絡費用。',
    [LocaleType.VI_VN]: 'Bạn chỉ có thể rút tiền thông qua chuyển khoản on-chain đến địa chỉ bên ngoài. Giao dịch sẽ được thực hiện trên blockchain, tạo mã giao dịch và phát sinh phí mạng.'
  })
}

const appStore = useAppStore()

watch(() => appStore.locale, async value => {
  await nextTick()
  formRef.value?.validate()
})
</script>

<template>
  <div class="flex flex-col gap-16px">
    <v-card :title="$t('user.withdraw')" icon="CoinShare">
      <div class="flex flex-col gap-16px w-480px">
        <t-form
          ref="form"
          :data="formData"
          :required-mark="false"
          :rules="rules"
          class="steps"
          label-align="top"
        >
          <div class="steps-item">
            <div class="dot text-caption-2b">
              1
            </div>
            <div class="pb-16px flex-1">
              <div class="text-body-3b">
                {{ $t('user.network') }}
              </div>
              <t-form-item name="chain">
                <t-select
                  v-model="formData.chain"
                  :loading
                  :options
                  :placeholder="$t('vip.pleaseSelectChain')"
                  class="mt-8px"
                  size="large"
                  @change="onChainChange"
                />
              </t-form-item>
            </div>
          </div>
          <div class="steps-item">
            <div class="dot text-caption-2b">
              2
            </div>
            <div class="pb-16px flex-1">
              <div class="text-body-3b">
                {{ $t('user.withdrawAddress') }}
              </div>
              <t-form-item name="toAddress">
                <t-input
                  v-model="formData.toAddress"
                  :placeholder="$t('user.withdrawAddressTip')"
                  class="mt-8px"
                  size="large"
                />
                <template #help>
                  <div class="mt-8px text-caption-2 color-text-500">
                    {{ $t('user.networkTip') }}
                  </div>
                </template>
              </t-form-item>
            </div>
          </div>
          <div class="steps-item">
            <div class="dot text-caption-2b">
              3
            </div>
            <div class="pb-16px flex-1">
              <div class="text-body-3b">
                {{ $t('user.withdrawAmount') }}
              </div>
              <t-form-item name="totalAmount">
                <t-input-number
                  v-model="formData.totalAmount"
                  :max="maxAmount"
                  :min="minAmount"
                  :placeholder="$t('common.inputPlaceholder')"
                  size="large"
                  style="margin-top: 8px;"
                  theme="normal"
                >
                  <template #suffix>
                    <div class="flex items-center gap-16px text-caption-1">
                      {{ TOKEN }}
                      <div class="color-text-brand-1 cursor-pointer" @click="handleMax">
                        {{ $t('user.max') }}
                      </div>
                    </div>
                  </template>
                </t-input-number>
                <template #help>
                  <div class="mt-8px flex justify-between text-caption-2">
                    <span class="color-text-500">{{ $t('user.minWithdrawAmount') }}</span>
                    <span class="color-text-950">{{ minAmount }} {{ TOKEN }}</span>
                  </div>
                  <div class="mt-8px flex justify-between text-caption-2">
                    <span class="color-text-500">{{ $t('user.withdrawableAmount') }}</span>
                    <span class="color-text-950">{{ maxAmount }} {{ TOKEN }}</span>
                  </div>
                </template>
              </t-form-item>
              <div
                class="withdraw-point-deduct mt-16px pt-16px"
                :class="pointDeductUiMuted && 'withdraw-point-deduct--muted'"
              >
                <t-checkbox
                  v-model="pointDeductEnabled"
                  :disabled="!pointDeductControlsInteractive"
                >
                  <span class="text-caption-1 color-text-600">
                    {{ $t('user.withdrawPointDeductWithBalance', { n: balanceForCheckbox }) }}
                  </span>
                </t-checkbox>
                <div class="mt-12px text-caption-2 color-text-500">
                  {{ $t('user.withdrawPointDeductSliderLabel') }}
                  <span class="color-text-950 text-body-3b">{{ effectiveUsePoints }}</span>
                </div>
                <t-slider
                  v-model="selectedUsePoints"
                  class="mt-8px withdraw-point-deduct-slider"
                  :disabled="pointDeductSliderLocked"
                  :min="pointSliderBounds.min"
                  :max="pointSliderBounds.max"
                  :step="pointSliderBounds.step"
                />
                <div
                  ref="withdrawPointsNumberWrap"
                  class="mt-12px"
                  @focusin.capture="onWithdrawPointsWrapFocusIn"
                  @focusout.capture="onWithdrawPointsWrapFocusOut"
                >
                  <t-input-number
                    :key="`wpp-${withdrawPointsInputKey}`"
                    v-model="selectedUsePoints"
                    size="medium"
                    :allow-input-over-limit="true"
                    :disabled="pointDeductSliderLocked"
                    :min="pointSliderBounds.min"
                    :max="pointSliderBounds.max"
                    :step="pointSliderBounds.step"
                    class="w-200px"
                  />
                </div>
                <p class="withdraw-point-deduct-hint mt-8px text-caption-1 color-text-400 leading-snug m-0 max-w-full">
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
                </p>
              </div>
            </div>
          </div>
        </t-form>
        <div class="withdraw">
          <div class="flex flex-col gap-8px">
            <div class="text-caption-2 color-text-500">
              {{ $t('user.arrivalAmount') }}
            </div>
            <div class="text-body-3b color-text-950">
              {{ arrivalAmountDisplay }} {{ TOKEN }}
            </div>
            <div class="flex items-center gap-8px">
              <div class="text-caption-2 color-text-500">
                {{ $t('user.fee') }} {{ fee || '--' }} {{ TOKEN }}
              </div>
              <SvgIcon
                :color="appStore.semanticColor.icon['950']"
                class="cursor-pointer"
                icon="InformationCircle"
                size="20"
                @click="handleGuideModal"
              />
            </div>
            <div
              v-if="effectiveUsePoints > 0"
              class="text-caption-2 color-text-500"
            >
              {{ $t('user.withdrawPointDeductFeeCredit') }} {{ pointDeductUsdtDisplay }} {{ TOKEN }}
            </div>
            <div class="flex items-center gap-8px text-caption-2 color-text-500">
              {{ $t('user.arrivalDaysTip') }}
            </div>
          </div>
          <t-button
            v-if="!isFreeze || isFreeze === '0'"
            :loading="confirmLoading"
            style="flex-shrink: 0;"
            @click="handleConfirm"
          >
            {{ $t('user.withdraw') }}
          </t-button>
          <t-button
            v-else
            disabled
            style="flex-shrink: 0;"
          >
            {{ $t('user.freeze') }}
          </t-button>
        </div>
      </div>
    </v-card>
    <History ref="history" />
    <GuideDialog ref="guideDialog" />
  </div>
</template>

<style lang="less" scoped>
.steps {
  display: flex;
  flex-direction: column;
  gap: 16px;

  &-item {
    width: 100%;
    position: relative;
    display: flex;
    gap: 8px;

    &::before {
      content: '';
      position: absolute;
      left: 10px;
      top: 0;
      width: 2px;
      height: 100%;
      transform: translate(-50%);
      background: var(--v-bg-brand-1-light);
    }

    .dot {
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--v-text-static-0);
      background: var(--v-icon-brand-1);
      /* 把正方形裁剪成菱形（上、右、下、左） */
      clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);
    }
  }
}

.withdraw {
  border-top: 1px solid var(--v-border-200);
  padding: 16px 0;
  gap: 8px;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.withdraw-point-deduct {
  border-top: 1px solid var(--v-border-200);
}

.withdraw-point-deduct-hint {
  white-space: normal;
  word-break: break-word;
}

.withdraw-point-deduct--muted {
  opacity: 0.52;
}
</style>
