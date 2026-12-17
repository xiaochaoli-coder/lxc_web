<script setup lang="ts">
import type * as Types from '@valulu/api/order'
import { LocaleType } from '@valulu/enums'
import { MessagePlugin } from 'tdesign-vue-next'
import { useVip } from '@/components/VipDialog/composables/useVip'
import { useAppStore } from '@/stores/app'
import { $t, checkLogin } from '@/utils'
import {
  estimateDiyOrderAmount,
  getDiyCreditStep,
  getDiyMaxCreditForQuantity,
  getDiyMinCreditCount,
  isDiyCreditValid,
  normalizeDiyCreditCount
} from '@/utils/valueClawDiyCredit'

const props = defineProps<{
  product: Types.ValueClawCreditProduct
}>()

const emit = defineEmits<{
  buy: [payload: { id: number, creditCount: number }]
}>()

const { discount } = useVip(toRef(props, 'product'))
const appStore = useAppStore()

const quantity = 1
const creditCount = ref(getDiyMinCreditCount(props.product))
/** 输入框草稿：编辑中可清空，仅失焦/步进/滑块时写回 creditCount */
const creditInputValue = ref<number | string>(creditCount.value)
const creditInputKey = ref(0)

const creditStep = computed(() => getDiyCreditStep(props.product))
const minCredit = computed(() => getDiyMinCreditCount(props.product))
const maxCredit = computed(() => getDiyMaxCreditForQuantity(props.product, quantity))
const canSubmit = computed(() =>
  maxCredit.value >= minCredit.value
  && isDiyCreditValid(props.product, creditCount.value, quantity)
)

const estimated = computed(() =>
  estimateDiyOrderAmount(props.product, creditCount.value, quantity)
)

const showOriginalPrice = computed(() =>
  Number(estimated.value.origin) > Number(estimated.value.pay)
)

function syncInputFromCredit() {
  creditInputValue.value = creditCount.value
}

watch(
  () => props.product,
  product => {
    creditCount.value = normalizeDiyCreditCount(product, creditCount.value, quantity)
    syncInputFromCredit()
  },
  { immediate: true }
)

function commitCredit(raw: unknown) {
  const parsed = Number(raw)
  const next = normalizeDiyCreditCount(
    props.product,
    Number.isFinite(parsed) ? parsed : creditCount.value,
    quantity
  )
  const rawNumber = Number.isFinite(parsed) ? parsed : Number.NaN
  const needsForce = next === creditCount.value && rawNumber !== next
  creditCount.value = next
  syncInputFromCredit()
  if (needsForce)
    creditInputKey.value += 1
}

/** 输入过程不归一化，允许删空后重输；加减按钮 / blur 触发的 change 立即归一化 */
function handleInputChange(value: unknown, context?: { type?: string }) {
  if (context?.type === 'add' || context?.type === 'reduce' || context?.type === 'blur') {
    commitCredit(value)
    return
  }
  if (value === '' || value === undefined || value === null) {
    creditInputValue.value = ''
    return
  }
  creditInputValue.value = value as number | string
}

function handleCreditBlur(value: unknown, context?: { e?: FocusEvent }) {
  const target = context?.e?.target as HTMLInputElement | undefined
  const inputValue = target?.tagName === 'INPUT' ? target.value : value
  const raw = inputValue === '' || inputValue === undefined || inputValue === null
    ? creditCount.value
    : inputValue
  commitCredit(raw)
}

function handleSliderChange(value: unknown) {
  commitCredit(value)
}

function handleBuy() {
  if (!checkLogin())
    return
  commitCredit(creditInputValue.value === '' ? creditCount.value : creditInputValue.value)
  if (!canSubmit.value) {
    MessagePlugin.warning($t('valueClawCredit.diyQuantityTooHigh'))
    return
  }
  emit('buy', {
    id: props.product.id,
    creditCount: creditCount.value
  })
}

const isHovering = ref(false)
function handleMouseEnter() {
  isHovering.value = true
}
function handleMouseLeave() {
  isHovering.value = false
}
</script>

<template>
  <div class="diy-card" :class="[LocaleType.EN_US, LocaleType.VI_VN].includes(appStore.locale) ? 'is-compact' : ''" @mouseenter="handleMouseEnter" @mouseleave="handleMouseLeave">
    <div class="diy-card__header">
      <h3 class="diy-card__title">
        {{ $t('valueClawCredit.diyTitle') }}
      </h3>
      <p class="diy-card__desc">
        {{ $t('valueClawCredit.diyDescription') }}
      </p>
    </div>

    <div class="diy-card__body">
      <div class="diy-card__controls">
        <t-input-number
          :key="creditInputKey"
          v-model="creditInputValue"
          class="diy-card__input"
          :class="{ 'is-hovering': isHovering }"
          size="medium"
          theme="row"
          status="default"
          :min="minCredit"
          :max="maxCredit"
          :step="creditStep"
          :decimal-places="0"
          :allow-input-over-limit="true"
          :disabled="maxCredit < minCredit"
          @change="handleInputChange"
          @blur="handleCreditBlur"
        />
        <t-slider
          :value="creditCount"
          class="diy-card__slider"
          :min="minCredit"
          :max="Math.max(minCredit, maxCredit)"
          :step="creditStep"
          :disabled="maxCredit < minCredit"
          @change="handleSliderChange"
        />
      </div>

      <div class="diy-card__price-row">
        <span class="diy-card__price">{{ estimated.pay }}</span>
        <span class="diy-card__unit">U</span>
        <span v-if="showOriginalPrice" class="diy-card__original">{{ estimated.origin }}U</span>
      </div>

      <t-button
        class="diy-card__buy"
        theme="primary"
        :variant="isHovering ? undefined : 'outline'"
        size="large"
        block
        :disabled="!canSubmit"
        @click.stop="handleBuy"
      >
        {{ $t('valueClawCredit.buyNow') }}
      </t-button>
    </div>

    <div v-if="discount" class="diy-card__hot-icon flex items-center justify-center">
      <span class="ml-5px text-caption-2 color-text-static-0">{{ discount }}</span>
      <span class="text-caption-2 color-text-static-0 ml-5px">OFF</span>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.diy-card {
  position: relative;
  width: 285px;
  border: 1px solid var(--v-border-200);
  background: var(--v-bg-000);
  will-change: transform;
  transition: transform 0.3s ease;

  &.is-compact {
    .diy-card__title {
      font-size: 18px;
    }
    .diy-card__desc {
      font-size: 13px;
    }
  }

  &:hover {
    transform: translateY(-10px);
    border: 1px solid var(--v-border-brand-1);
    background-color: var(--v-bg-brand-1-light) !important;
  }

  &__header {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 10px 16px;
  }

  &__title {
    margin: 0;
    .text-body-1b();
    color: var(--v-text-950);
  }

  &__desc {
    margin: 0;
    .text-caption-1();
    color: var(--v-text-600);
  }

  &__body {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding: 12px 16px 16px;
  }

  &__controls {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding-bottom: 30px;
    border-bottom: 1px solid var(--v-border-200);
  }

  &__input {
    width: 100%;

    &.is-hovering {
      :deep(.t-input) {
        background-color: var(--v-bg-brand-1-light) !important;
      }
      :deep(.t-input.t-is-focused) {
        background-color: var(--v-bg-brand-1-light) !important;
      }
      :deep(.t-input.t-is-error.t-is-focused) {
        background-color: var(--v-bg-brand-1-light) !important;
      }
    }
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

    /* 编辑中允许空值/越界，不展示 InputNumber 的错误态 */
    :deep(.t-input.t-is-error),
    :deep(.t-input--error),
    :deep(.t-is-error) {
      border-color: var(--v-border-200) !important;
      background-color: var(--v-bg-000) !important;
      box-shadow: none !important;
    }

    :deep(.t-input.t-is-error:hover),
    :deep(.t-input.t-is-focused),
    :deep(.t-input.t-is-error.t-is-focused) {
      border-color: var(--v-border-brand-1) !important;
      background-color: var(--v-bg-000) !important;
      box-shadow: none !important;
    }
  }

  &__slider {
    width: 100%;
  }

  &__price-row {
    display: flex;
    align-items: flex-end;
    gap: 2px;
    margin-bottom: 16px;
  }

  &__price {
    .text-headline-3();
    color: var(--v-text-950);
  }

  &__unit {
    .text-caption-1b();
    color: var(--v-text-950);
    padding-bottom: 6px;
  }

  &__original {
    .text-caption-1();
    color: var(--v-text-500);
    text-decoration: line-through;
    padding-bottom: 6px;
  }

  &__buy {
    :deep(.t-button) {
      width: 100%;
    }

    &:hover:not(.t-is-disabled) {
      background-color: var(--v-bg-brand-1) !important;
      color: rgba(255, 255, 255, 0.9) !important;
    }
  }

  &__hot-icon {
    position: absolute;
    top: 0;
    right: 0;
    width: 80px;
    height: 26px;
    background-color: var(--v-bg-brand-1);
    clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 10% 100%);
  }
}
</style>
