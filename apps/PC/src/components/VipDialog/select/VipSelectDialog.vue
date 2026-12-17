<script setup lang="ts">
import type { OpenApiProduct } from '@valulu/api/openApi'
import type { CreateOrderParams, PayChain, ValueClawCreditCreateOrderParams, ValueClawCreditProduct, VipProduct } from '@valulu/api/order'
import type { PointDeductConfig } from '@valulu/api/point'
import { api_createOpenApiOrder, api_getOpenApiProducts } from '@valulu/api/openApi'
import { api_createOrder, api_createValueClawCreditOrder, api_getPayChain, api_getValueClawCreditProducts, api_getVipProducts } from '@valulu/api/order'
import { api_pointDeductConfig } from '@valulu/api/point'
import { api_getReceivedBenefits } from '@valulu/api/vipBenefit'
import { PermissionType, PointBizType, UserPermissionType } from '@valulu/enums'
import { useRequest } from 'alova/client'
import { MessagePlugin } from 'tdesign-vue-next'
import SvgIcon from '@/components/SvgIcon'
import { router } from '@/plugins/router'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $b, $t } from '@/utils'
import {
  estimateDiyOrderAmount,
  getDiyMaxCreditForQuantity,
  getDiyMinCreditCount,
  isDiyCreditValid,
  isValueClawDiyProduct,
  normalizeDiyCreditCount
} from '@/utils/valueClawDiyCredit'
import { useVip } from '../composables/useVip'
import DialogContainer from '../DialogContainer.vue'
import $payDialog from '../pay/payDialog'

const props = defineProps<{
  productId: string
  type?: 'vip' | 'openApi' | 'valueClawCredit'
  /** DIY ValueClaw：从商品卡带入的每件额度 */
  creditCount?: number
}>()

const emit = defineEmits(['open', 'close', 'jump'])

const appStore = useAppStore()
const userStore = useUserStore()

const orderParams = reactive<CreateOrderParams>({
  vipProductId: props.productId,
  promotionsId: undefined,
  chain: undefined,
  fullCurrType: undefined,
  currency: 'USDT'
})

const isLoading = ref(false)
const products = ref<VipProduct[] | OpenApiProduct[] | ValueClawCreditProduct[]>([])

const selectedProduct = ref<VipProduct | OpenApiProduct | ValueClawCreditProduct>()
const { icon, unit, name, showOriginalPrice } = useVip(selectedProduct)

async function fetchProducts() {
  isLoading.value = true
  try {
    let res: any
    if (props.type === 'vip') {
      res = await api_getVipProducts()
    } else if (props.type === 'openApi') {
      res = await api_getOpenApiProducts()
    } else if (props.type === 'valueClawCredit') {
      res = await api_getValueClawCreditProducts()
    }
    products.value = res.productList || []
    selectedProduct.value = products.value.find(p => p.id === props.productId)
  } catch (error) {
    console.error('获取会员产品失败:', error)
  } finally {
    isLoading.value = false
  }
}

function handleAgreement() {
  const url = router.resolve('/vipAgreement').href
  window.open(url, '_blank')
}

function handleValueClawAgreement() {
  const url = router.resolve('/valueClawAgreement').href
  window.open(url, '_blank')
}

watch(selectedProduct, newValue => {
  if (newValue) {
    orderParams.vipProductId = newValue.id
    orderParams.promotionsId = newValue.promotionsId
  }

  fetchPayChainList()
  void loadDeductConfig()
})

const openApiProducts = computed(() => {
  if (props.type !== 'openApi') return []
  return (products.value as OpenApiProduct[]).filter(product => product.durationType === selectedProduct.value?.durationType).sort((a, b) => a.creditCount - b.creditCount).map((product, index) => ({
    label: `${product.creditCount} ${$t('openApi.token')}`,
    value: product.id
  }))
})

const valueClawCreditProducts = computed(() => {
  if (props.type !== 'valueClawCredit') return []
  return (products.value as ValueClawCreditProduct[]).filter(product => product.durationType === selectedProduct.value?.durationType).sort((a, b) => a.creditCount - b.creditCount).map((product, index) => ({
    label: `${product.creditCount} Token`,
    value: product.id
  }))
})

const creditProducts = computed(() => {
  if (props.type === 'openApi') return openApiProducts.value
  if (props.type === 'valueClawCredit') return valueClawCreditProducts.value
  return []
})

const convertNumber = ref<number>(0)
const { send: getConvertNumber } = useRequest(() => api_getReceivedBenefits()).onSuccess(res => {
  convertNumber.value = Number(res.data) || 0
})

const typeToName: { [key: number]: string } = {
  [UserPermissionType.VIP]: $t('user.permissionVip'),
  [UserPermissionType.VIP_PRO]: $t('user.permissionVipPro')
}
const convertTips = computed(() => {
  if ([UserPermissionType.NORMAL, UserPermissionType.VIP_EXPERIENCE, UserPermissionType.VIP_PRO_EXPERIENCE].includes(userStore.userInfo?.permissionType as number)) {
    return ''
  }
  if (userStore.userInfo?.permissionType === UserPermissionType.VIP && selectedProduct.value?.permissionType === PermissionType.BASIC) {
    return ''
  }
  if (userStore.userInfo?.permissionType === UserPermissionType.VIP_PRO && selectedProduct.value?.permissionType === PermissionType.PRO) {
    return ''
  }
  const permissionType = userStore.userInfo?.permissionType
  const userTypeName = permissionType !== undefined ? typeToName[permissionType] : ''
  const targetType = permissionType === UserPermissionType.VIP ? UserPermissionType.VIP_PRO : UserPermissionType.VIP
  const convert = permissionType === UserPermissionType.VIP ? `${convertNumber.value} : 1` : `1 : ${convertNumber.value}`
  return $t('vip.upgradeTipsVipUser', { a: userTypeName, b: userTypeName, c: convert, d: typeToName[targetType] })
})

const chainType = ref<string>('USDT')
const chains = ref<PayChain[]>([])

async function fetchPayChainList() {
  try {
    chains.value = await api_getPayChain(selectedProduct.value?.id || '', chainType.value)
  } catch (error: any) {
    MessagePlugin.error(error?.message || $t('vip.getPayChainFailed'))
  }
}

const chainTypeOptions = [
  {
    label: 'USDT',
    value: 'USDT',
    icon: new URL('@/assets/images/chainIcon/usdt.svg', import.meta.url).href
  },
  {
    label: 'USDC',
    value: 'USDC',
    icon: new URL('@/assets/images/chainIcon/usdc.svg', import.meta.url).href
  }
]
const chainValue = ref<string>()

watch(chainValue, newValue => {
  const chain = chains.value.find(option => option.chain === newValue)
  if (chain) {
    orderParams.chain = chain.chain
    orderParams.fullCurrType = chain.fullCurrType
  }
})
watch(chainType, () => {
  fetchPayChainList()
  chainValue.value = ''
  orderParams.chain = ''
  orderParams.fullCurrType = ''
  orderParams.currency = chainType.value
})

const orderLoading = ref(false)
const orderCode = ref<string>()
const VALUE_CLAW_CREDIT_MIN_QUANTITY = 1
const VALUE_CLAW_CREDIT_MAX_QUANTITY = 1000
const quantity = ref(VALUE_CLAW_CREDIT_MIN_QUANTITY)

const POINT_DEDUCT_U_STEP = 0.1

const deductConfig = ref<PointDeductConfig | null>(null)
/** 用户选择的抵扣金额（U），步长见 POINT_DEDUCT_U_STEP */
const selectedDeductU = ref(0)

interface PointDeductBoundsState {
  eligible: boolean
  /** 滑块上限（U），已按步长向下取整，且不超过订单比例上限与余额可抵上限 */
  maxU: number
  pointToUsdtRatio: number
  balance: number
}

function normalizeValueClawCreditQuantity(value: number) {
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) return VALUE_CLAW_CREDIT_MIN_QUANTITY
  const integer = Math.trunc(parsed)
  return Math.min(VALUE_CLAW_CREDIT_MAX_QUANTITY, Math.max(VALUE_CLAW_CREDIT_MIN_QUANTITY, integer))
}

const effectiveQuantity = computed(() =>
  props.type === 'valueClawCredit' ? normalizeValueClawCreditQuantity(quantity.value) : 1
)

const diyCreditCount = ref(0)

const selectedValueClawProduct = computed(() => {
  if (props.type !== 'valueClawCredit' || !selectedProduct.value)
    return null
  return selectedProduct.value as ValueClawCreditProduct
})

const isDiyProduct = computed(() => isValueClawDiyProduct(selectedValueClawProduct.value))

const diyMinCredit = computed(() => {
  const product = selectedValueClawProduct.value
  return product ? getDiyMinCreditCount(product) : 0
})

const diyMaxCredit = computed(() => {
  const product = selectedValueClawProduct.value
  if (!product)
    return 0
  return getDiyMaxCreditForQuantity(product, effectiveQuantity.value)
})

const diyEstimatedAmount = computed(() => {
  const product = selectedValueClawProduct.value
  if (!product || !isDiyProduct.value)
    return null
  return estimateDiyOrderAmount(product, diyCreditCount.value, effectiveQuantity.value)
})

const orderBasePayPrice = computed(() => {
  if (diyEstimatedAmount.value)
    return diyEstimatedAmount.value.pay
  const p = selectedProduct.value
  if (!p)
    return 0
  return Number($b(p.payPrice).times(effectiveQuantity.value).toPrice())
})

const orderBaseOriginPrice = computed(() => {
  if (diyEstimatedAmount.value)
    return diyEstimatedAmount.value.origin
  const p = selectedProduct.value
  if (!p)
    return 0
  return Number($b(p.price).times(effectiveQuantity.value).toPrice())
})

const showOrderOriginalPrice = computed(() =>
  Number(orderBaseOriginPrice.value) > Number(orderBasePayPrice.value)
)

/** DIY 额度仅在商品卡选定，弹窗内只同步/校验，不可改 */
function syncDiyCreditFromProduct() {
  const product = selectedValueClawProduct.value
  if (!product || !isDiyProduct.value) {
    diyCreditCount.value = 0
    return
  }
  const initial = props.creditCount ?? getDiyMinCreditCount(product)
  diyCreditCount.value = normalizeDiyCreditCount(product, initial, effectiveQuantity.value)
}

watch(
  [selectedProduct, effectiveQuantity, () => props.creditCount],
  () => {
    if (isDiyProduct.value)
      syncDiyCreditFromProduct()
  },
  { immediate: true }
)

const pointBizType = computed(() => {
  if (props.type === 'vip') return PointBizType.VIP
  if (props.type === 'openApi') return PointBizType.OPEN_API
  if (props.type === 'valueClawCredit') return PointBizType.VALUE_CLAW_CREDIT
  return null
})

const pointDeductBounds = computed((): PointDeductBoundsState | null => {
  const product = selectedProduct.value
  const cfg = deductConfig.value
  if (!product || !cfg) return null
  const ratio = Number(cfg.pointToUsdtRatio) || 0
  const maxPct = Number(cfg.maxDeductPercent) || 0
  const balance = Math.max(0, Math.floor(Number(cfg.balance) || 0))
  if (ratio <= 0 || maxPct <= 0) {
    return { eligible: false, maxU: 0, pointToUsdtRatio: ratio, balance }
  }
  const payU = $b(orderBasePayPrice.value)
  if (payU.lte(0)) return null
  const maxByOrderU = payU.times(maxPct).div(100)
  const maxByBalanceU = $b(balance).div(ratio)
  const maxUraw = maxByOrderU.lte(maxByBalanceU) ? maxByOrderU : maxByBalanceU
  const stepCount = Math.floor(Number(maxUraw) / POINT_DEDUCT_U_STEP + 1e-9)
  const maxU = $b(stepCount).times(POINT_DEDUCT_U_STEP).toNumber()
  if (maxU < POINT_DEDUCT_U_STEP) {
    return { eligible: false, maxU: 0, pointToUsdtRatio: ratio, balance }
  }
  return { eligible: true, maxU, pointToUsdtRatio: ratio, balance }
})

const pointDeductUsePoints = computed(() => {
  const bounds = pointDeductBounds.value
  if (!bounds?.eligible || selectedDeductU.value <= 0) return 0
  const raw = $b(selectedDeductU.value).times(bounds.pointToUsdtRatio)
  const points = Math.round(Number(raw))
  return Math.min(Math.max(0, points), bounds.balance)
})

const pointDeductEnabled = ref(true)

const pointMaxPoints = computed(() => {
  const bounds = pointDeductBounds.value
  if (!bounds?.eligible) return 0
  return Math.min(
    Math.floor($b(bounds.maxU).times(bounds.pointToUsdtRatio).toNumber() + 1e-9),
    bounds.balance
  )
})

/** 每 0.1U 对应的积分数，与滑块步长一致 */
const pointDeductPointStep = computed(() => {
  const bounds = pointDeductBounds.value
  if (!bounds?.eligible) return 1
  const pointsPer01U = $b(bounds.pointToUsdtRatio).times(POINT_DEDUCT_U_STEP)
  return Math.max(1, Math.round(Number(pointsPer01U)))
})

function normalizeDeductU(value: number) {
  const steps = Math.round(value / POINT_DEDUCT_U_STEP)
  return $b(steps).times(POINT_DEDUCT_U_STEP).toNumber()
}

function onInputPointsChange(raw: number) {
  const bounds = pointDeductBounds.value
  if (!bounds?.eligible || !pointDeductEnabled.value) return
  const step = pointDeductPointStep.value
  let p = Math.floor(Number(raw) || 0)
  p = Math.min(p, bounds.balance, pointMaxPoints.value)
  p = Math.max(0, p)
  p = Math.round(p / step) * step
  p = Math.min(p, pointMaxPoints.value)
  const u = $b(p).div(bounds.pointToUsdtRatio)
  selectedDeductU.value = normalizeDeductU(Number(u))
}

const pointsForInput = computed({
  get: () => (pointDeductEnabled.value ? pointDeductUsePoints.value : 0),
  set: (v: number) => onInputPointsChange(Number(v) || 0)
})

const orderPayPriceDisplay = computed(() => {
  return $b(orderBasePayPrice.value).toPrice()
})

const pointsDeductUAmount = computed(() => {
  if (!pointDeductEnabled.value) return $b(0)
  const bounds = pointDeductBounds.value
  if (!bounds?.eligible || pointDeductUsePoints.value <= 0) return $b(0)
  return $b(pointDeductUsePoints.value).div(bounds.pointToUsdtRatio)
})

const orderPayableAfterPointsDisplay = computed(() => {
  return $b(orderBasePayPrice.value).minus(pointsDeductUAmount.value).toPrice()
})

const pointsDeductUAmountDisplay = computed(() => pointsDeductUAmount.value.toFixed(2))

const selectedCreditProductLabel = computed(() => {
  const p = selectedProduct.value
  if (!p || (props.type !== 'openApi' && props.type !== 'valueClawCredit')) return ''
  if (props.type === 'valueClawCredit') {
    if (isDiyProduct.value)
      return `${$b(diyCreditCount.value).times(effectiveQuantity.value).toNumber()} Token`
    return `${$b((p as ValueClawCreditProduct).creditCount).times(effectiveQuantity.value).toNumber()} Token`
  }
  return creditProducts.value.find(item => item.value === p.id)?.label ?? ''
})

watch(quantity, value => {
  const normalized = normalizeValueClawCreditQuantity(value)
  if (value !== normalized) {
    quantity.value = normalized
  }
})

watch(pointDeductBounds, bounds => {
  if (!bounds) return
  if (!bounds.eligible) {
    pointDeductEnabled.value = false
    selectedDeductU.value = 0
    return
  }
  if (selectedDeductU.value > bounds.maxU) {
    selectedDeductU.value = bounds.maxU
  }
}, { immediate: true })

watch(pointDeductEnabled, en => {
  if (!en) {
    selectedDeductU.value = 0
  }
})

watch(selectedDeductU, value => {
  const bounds = pointDeductBounds.value
  if (!bounds?.eligible) {
    if (value !== 0) {
      selectedDeductU.value = 0
    }
    return
  }
  const normalized = normalizeDeductU(value)
  const clamped = Math.min(Math.max(0, normalized), bounds.maxU)
  if (clamped !== value) {
    selectedDeductU.value = clamped
  }
})

async function loadDeductConfig() {
  if (!userStore.isLogin) {
    deductConfig.value = null
    return
  }
  const productId = selectedProduct.value?.id ?? props.productId
  if (!productId) {
    deductConfig.value = null
    return
  }
  try {
    deductConfig.value = await api_pointDeductConfig(pointBizType.value ?? PointBizType.VIP, productId)
  } catch {
    deductConfig.value = null
  }
}

async function handleCreateOrder() {
  quantity.value = normalizeValueClawCreditQuantity(quantity.value)
  if (!orderParams.chain || !orderParams.fullCurrType) {
    MessagePlugin.error($t('vip.pleaseSelectChain'))
    return
  }

  if (props.type === 'valueClawCredit' && isDiyProduct.value) {
    const product = selectedValueClawProduct.value!
    if (diyMaxCredit.value < diyMinCredit.value) {
      MessagePlugin.warning($t('valueClawCredit.diyQuantityTooHigh'))
      return
    }
    diyCreditCount.value = normalizeDiyCreditCount(product, diyCreditCount.value, effectiveQuantity.value)
    if (!isDiyCreditValid(product, diyCreditCount.value, effectiveQuantity.value)) {
      MessagePlugin.warning($t('valueClawCredit.diyCreditInvalid'))
      return
    }
  }

  orderLoading.value = true
  // 开放API和ValueClawCredit商品ID和会员商品ID是同一个ID，名称不同
  if (props.type === 'openApi' || props.type === 'valueClawCredit') {
    orderParams.productId = orderParams.vipProductId
    delete orderParams.vipProductId
  }
  if (props.type === 'valueClawCredit') {
    orderParams.quantity = effectiveQuantity.value
    if (isDiyProduct.value)
      orderParams.creditCount = diyCreditCount.value
    else
      delete orderParams.creditCount
  } else {
    delete orderParams.quantity
    delete orderParams.creditCount
  }
  orderParams.usePoints = pointDeductEnabled.value ? pointDeductUsePoints.value : 0
  try {
    const res = props.type === 'vip' ? await api_createOrder(orderParams) : props.type === 'openApi' ? await api_createOpenApiOrder(orderParams) : await api_createValueClawCreditOrder(orderParams as ValueClawCreditCreateOrderParams)
    orderCode.value = res.orderCode
    $payDialog({
      orderCode: res.orderCode,
      payType: selectedProduct.value?.permissionType === PermissionType.PRO ? 'SVIP' : 'VIP'
    })
    emit('close')
  } catch (error: any) {
    MessagePlugin.error({
      content: error?.message || $t('vip.orderCreatedFailed'),
      duration: 2000
    })
  } finally {
    orderLoading.value = false
  }
}

onMounted(() => {
  fetchProducts()
  loadDeductConfig()
})
</script>

<template>
  <DialogContainer :title="$t('vip.confirmPay')" @open="emit('open')" @close="emit('close')">
    <div class="vip-container">
      <div v-if="isLoading" class="loading-container">
        <t-loading size="large" />
      </div>

      <template v-else-if="products.length">
        <div class="order-card">
          <div class="order-card__label">
            {{ $t('vip.orderDetailLabel') }}
          </div>

          <div v-if="props.type === 'vip'" class="order-card__product">
            <div class="order-card__name text-body-2b color-text-950">
              {{ name }}
            </div>
            <div class="order-card__price">
              <span class="text-body-2b color-text-950">{{ selectedProduct?.payPrice }}&nbsp;</span>
              <span class="text-caption-1 color-text-950">U/{{ unit }}&nbsp;</span>
              <span
                v-if="showOriginalPrice"
                class="text-caption-1 color-text-400 decoration-line-through"
              >{{ selectedProduct?.price }}U</span>
            </div>
          </div>

          <div v-else class="credit-products-content">
            <div
              class="credit-products-selected-product mb-16px"
              :class="{ 'credit-products-selected-product--with-quantity': props.type === 'valueClawCredit' }"
            >
              <div class="credit-products-selected-product__quantity-label">
                {{ $t('valueClawCredit.creditQuantityLabel', { creditCount: props.creditCount || selectedProduct?.creditCount }) }}
              </div>
              <t-input-number
                v-if="props.type === 'valueClawCredit'"
                v-model="quantity"
                class="credit-products-selected-product__quantity"
                size="medium"
                theme="row"
                style="width: 100%;"
                :min="VALUE_CLAW_CREDIT_MIN_QUANTITY"
                :max="VALUE_CLAW_CREDIT_MAX_QUANTITY"
                :decimal-places="0"
                :step="1"
                :allow-input-over-limit="false"
                :placeholder="$t('user.tradeDialogAmountRequired')"
              />
            </div>
            <div class="order-card__product">
              <div class="order-card__name flex items-center gap-6px text-body-2b color-text-950">
                <SvgIcon :icon="icon" :size="28" :color="appStore.semanticColor.icon['brand-1']" />
                {{ selectedCreditProductLabel }}
              </div>
              <div class="order-card__price">
                <span class="text-body-2b color-text-950">{{ orderPayPriceDisplay }}&nbsp;</span>
                <span class="text-caption-1 color-text-950 mr-4px">U</span>
                <span
                  v-if="showOrderOriginalPrice"
                  class="text-caption-1 color-text-400 decoration-line-through"
                >{{ orderBaseOriginPrice }}U</span>
              </div>
            </div>
          </div>

          <template v-if="pointDeductBounds && selectedProduct">
            <div class="order-card__deduct">
              <t-checkbox
                v-model="pointDeductEnabled"
                :disabled="!pointDeductBounds.eligible"
              >
                <span class="color-text-500 text-caption-1">
                  {{ $t('points.vipPayDeductWithBalance', { n: pointDeductBounds.balance, ratio: pointDeductBounds.pointToUsdtRatio }) }}
                </span>
              </t-checkbox>
              <template v-if="pointDeductBounds.eligible">
                <t-input-number
                  v-model="pointsForInput"
                  class="w-full order-card__deduct-input"
                  size="medium"
                  theme="row"
                  style="width: 100%;"
                  :min="0"
                  :max="pointMaxPoints"
                  :step="pointDeductPointStep"
                  :disabled="!pointDeductEnabled"
                />
                <div
                  v-if="pointDeductEnabled && Number(pointsDeductUAmountDisplay) > 0"
                  class="order-card__deduct-amount"
                >
                  -{{ pointsDeductUAmountDisplay }}&nbsp;USDT
                </div>
              </template>
              <div v-else class="text-caption-2 color-text-400">
                {{ $t('points.vipPayDeductInsufficient') }}
              </div>
            </div>
          </template>
        </div>

        <div class="pay-method-card">
          <div class="pay-method-block">
            <div class="text-caption-1 color-text-500">
              {{ $t('vip.paymentMethod') }}
            </div>
            <div class="selector">
              <div
                v-for="item in chainTypeOptions"
                :key="item.value"
                class="selector_item color-text-950 text-caption-1b"
                :class="chainType === item.value && 'active'"
                @click="chainType = item.value"
              >
                <img :src="item.icon" class="w-24px h-24px" alt="">
                {{ item.label }}
              </div>
            </div>
          </div>
          <div class="pay-method-block">
            <div class="text-caption-1 color-text-500">
              {{ $t('vip.selectNetwork') }}
            </div>
            <div class="selector">
              <div
                v-for="item in chains"
                :key="item.chain"
                class="selector_item color-text-950 text-caption-1b"
                :class="chainValue === item.chain && 'active'"
                @click="chainValue = item.chain"
              >
                {{ item.showName }}
              </div>
            </div>
          </div>
        </div>

        <t-alert v-if="type === 'vip' && convertTips" theme="warning" class="convert-alert">
          <template #icon />
          <template #message>
            <div class="flex flex-items-center gap-8px">
              <SvgIcon
                class="line-height-0"
                icon="WarningTriangle"
                size="20"
                :color="appStore.semanticColor.state.warning['500']"
                :fixed-color="false"
              />
              <span class="text-caption-1b">{{ convertTips }}</span>
            </div>
          </template>
        </t-alert>

        <div class="vip-footer">
          <div class="vip-footer__total">
            <div class="text-caption-1b color-text-950">
              {{ $t('vip.payableTotal') }}
            </div>
            <div class="vip-footer__amount">
              <span class="vip-footer__amount-num">{{ orderPayableAfterPointsDisplay }}</span>
              <span class="text-caption-1b color-text-950 pb-4px">U</span>
            </div>
            <p v-if="type === 'vip'" class="vip-footer__tips">
              {{ $t('vip.paymentImpliesConsent') }}
              <span class="color-text-brand-1 cursor-pointer whitespace-nowrap" @click.stop="handleAgreement">
                {{ $t('vip.agreement') }}
              </span>
            </p>
            <p v-else-if="type === 'valueClawCredit'" class="vip-footer__tips">
              {{ $t('vip.paymentImpliesConsent') }}
              <span class="color-text-brand-1 cursor-pointer whitespace-nowrap" @click.stop="handleValueClawAgreement">
                {{ $t('vip.valueClawAgreement') }}
              </span>
            </p>
          </div>
          <t-button
            class="vip-footer__btn"
            theme="primary"
            size="large"
            :loading="orderLoading"
            @click="handleCreateOrder"
          >
            {{ $t('welcome.nextStep') }}
          </t-button>
        </div>
      </template>
      <div v-else class="error-container">
        <p>{{ $t('vip.productNotFound') }}</p>
      </div>
    </div>
  </DialogContainer>
</template>

<style lang="less" scoped>
@import '@valulu/style/mixins.less';

.vip-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 320px;
  padding: 16px;

  .loading-container,
  .error-container {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 320px;
  }

  .order-card,
  .pay-method-card {
    background: var(--v-bg-000);
    border: 1px solid var(--v-border-200);
    padding: 16px;
  }

  .order-card {
    display: flex;
    flex-direction: column;
    gap: 16px;

    &__label {
      .text-caption-1();
      color: var(--v-text-400);
      text-align: left;
      width: 100%;
    }

    &__product {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    &__name {
      flex: 1;
      min-width: 0;
    }

    &__price {
      flex-shrink: 0;
      text-align: right;
      white-space: nowrap;
    }

    &__deduct {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding-top: 16px;
      border-top: 1px solid var(--v-border-200);
    }
    &__deduct-input {
      :deep(.t-button) {
        &.t-is-disabled {
          svg {
            color: var(--v-text-300);
          }
        }
        border-color: var(--v-border-200) !important;
        svg {
          color: var(--v-bg-brand-1);
        }
      }
    }

    &__deduct-amount {
      .text-body-3b();
      color: var(--v-state-warning-500);
      text-align: right;
    }
  }

  .credit-products-content {
    .credit-products-selected-product {
      &--with-quantity {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }

      &__select {
        flex: 1;
      }

      &__quantity {
        width: 100%;
        :deep(.t-button) {
          &.t-is-disabled {
            svg {
              color: var(--v-text-300);
            }
          }
          border-color: var(--v-border-200) !important;
          svg {
            color: var(--v-bg-brand-1);
          }
        }
      }
    }
  }

  .pay-method-card {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .pay-method-block {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .selector {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;

    &_item {
      padding: 8px 16px;
      border: 1px solid var(--v-border-200);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      gap: 8px;
      background: var(--v-bg-000);
      transition: all 0.2s;

      &:hover {
        background: var(--v-bg-brand-1-light);
        border-color: var(--v-bg-brand-1-light);
      }

      &.active {
        background: var(--v-bg-brand-1-light);
        border-color: var(--v-bg-brand-1-light);
        color: var(--v-text-brand-1);
      }
    }
  }

  .vip-footer {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;

    &__total {
      flex: 1;
      min-width: 0;
    }

    &__amount {
      display: flex;
      align-items: flex-end;
      gap: 8px;
    }

    &__amount-num {
      .text-headline-4();
      color: var(--v-text-brand-1);
      letter-spacing: -0.32px;
    }

    &__tips {
      margin-top: 4px;
      .text-caption-2();
      color: var(--v-text-600);
    }

    &__btn {
      flex-shrink: 0;
      width: 160px;
    }
  }
}
</style>
