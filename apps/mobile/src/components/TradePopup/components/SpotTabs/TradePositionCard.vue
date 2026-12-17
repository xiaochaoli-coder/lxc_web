<script setup lang="ts">
import type { FuturesTokenPositionItem } from '@valulu/api/tradeApi'
import { useAppStore } from '@/stores/app'
import { $b } from '@/utils'
import PositionClosePopup from './PositionClosePopup.vue'
import PositionFlashClosePopup from './PositionFlashClosePopup.vue'
import PositionTakeProfitStopLossPopup from './PositionTakeProfitStopLossPopup.vue'
import {
  formatCurrentPositionLiquidationPrice,
  formatCurrentPositionPrice
} from './utils'

const props = defineProps<{
  position: FuturesTokenPositionItem
  credentialId: string
  vsTokenId?: number | string
}>()

const emit = defineEmits<{ success: [] }>()

const appStore = useAppStore()
const isExpanded = ref(false)
const closePopupVisible = ref(false)
const flashClosePopupVisible = ref(false)
const takeProfitStopLossPopupVisible = ref(false)

const sideClass = computed(() =>
  props.position.holdSide === 'long' ? 'is-long' : 'is-short'
)
const sideLabel = computed(() =>
  props.position.holdSide === 'long'
    ? $t('user.tradeApiFuturesHoldLong')
    : $t('user.tradeApiFuturesHoldShort')
)
const marginModeLabel = computed(() =>
  props.position.marginMode === 'crossed'
    ? $t('user.tradeDialogMarginCross')
    : $t('user.tradeDialogMarginIsolated')
)
const leverageLabel = computed(() =>
  props.position.leverage > 0 ? `${props.position.leverage}x` : '--'
)
const closeButtonLabel = computed(() =>
  props.position.holdSide === 'long'
    ? $t('user.tradeDialogCloseLong')
    : $t('user.tradeDialogCloseShort')
)
const canQuickClose = computed(() =>
  !!props.credentialId
  && !!props.position.available
  && $b(props.position.available).gt(0)
)

function hasNumericValue(value: string | null | undefined) {
  return (
    value !== null && value !== undefined && value !== '' && !$b(value).isNaN()
  )
}

function formatNumber(value: string | null | undefined) {
  return hasNumericValue(value) ? $b(value).toFormat(4) : '--'
}

function formatPositionSize() {
  const { total, positionValueUsdt } = props.position
  if (!hasNumericValue(total) || !hasNumericValue(positionValueUsdt))
    return '--'

  return `${$b(total).toFormat(4)} ~= ${$b(positionValueUsdt).toFormat(4)} USDT`
}

function formatPercent(value: string | null | undefined) {
  return hasNumericValue(value) ? `${$b(value).times(100).toFormat(2)}%` : '--'
}

function formatEntrustedAvailable() {
  const { entrusted, available } = props.position
  if (!hasNumericValue(entrusted) || !hasNumericValue(available)) return '--'

  return `${$b(entrusted).toFormat(4)} / ${$b(available).toFormat(4)}`
}

function formatSignedPnl(value: string | null | undefined) {
  if (!hasNumericValue(value)) return '--'

  const compared = $b(value).comparedTo(0)
  const prefix = compared > 0 ? '+' : compared < 0 ? '-' : ''
  return `${prefix}${$b(value).abs().toFormat(4)}`
}

function getPnlClass(value: string | null | undefined) {
  if (!hasNumericValue(value)) return ''

  const compared = $b(value).comparedTo(0)
  if (compared > 0) return 'is-profit'
  if (compared < 0) return 'is-loss'
  return ''
}

function openClosePopup() {
  closePopupVisible.value = true
}

function openFlashClosePopup() {
  flashClosePopupVisible.value = true
}

function openTakeProfitStopLossPopup() {
  takeProfitStopLossPopupVisible.value = true
}

const positionFields = computed(() => [
  {
    key: 'size',
    label: $t('token.contractPositionSize'),
    value: formatPositionSize()
  },
  {
    key: 'avg-price',
    label: $t('token.contractPositionAvgPrice'),
    value: formatCurrentPositionPrice(props.position.averageOpenPrice)
  },
  {
    key: 'margin',
    label: `${$t('token.contractPositionMargin')} (USDT)`,
    value: formatNumber(props.position.margin)
  },
  {
    key: 'realized-pnl',
    label: `${$t('token.contractPositionRealizedPnl')} (USDT)`,
    value: formatSignedPnl(props.position.realizedPnl),
    signedValue: props.position.realizedPnl
  },
  {
    key: 'unrealized-pnl',
    label: `${$t('token.contractPositionUnrealizedPnl')} (USDT)`,
    value: formatSignedPnl(props.position.unrealizedPnl),
    signedValue: props.position.unrealizedPnl
  },
  {
    key: 'mark-price',
    label: $t('token.contractPositionMarkPrice'),
    value: formatCurrentPositionPrice(props.position.markPrice)
  },
  {
    key: 'maintenance-margin-rate',
    label: $t('token.contractPositionMaintenanceMarginRate'),
    value: formatPercent(props.position.maintenanceMarginRate)
  },
  {
    key: 'break-even-price',
    label: $t('token.contractPositionBreakEvenPrice'),
    value: formatCurrentPositionPrice(props.position.breakEvenPrice)
  },
  {
    key: 'roi',
    label: $t('token.contractPositionRoi'),
    value: formatPercent(props.position.roi),
    signedValue: props.position.roi
  },
  {
    key: 'liquidation-price',
    label: $t('token.contractPositionLiquidationPrice'),
    value: formatCurrentPositionLiquidationPrice(
      props.position.liquidationPrice
    )
  },
  {
    key: 'entrusted-available',
    label: $t('token.contractPositionEntrustedAvailable'),
    value: formatEntrustedAvailable()
  }
])

const visiblePositionFields = computed(() =>
  isExpanded.value ? positionFields.value : positionFields.value.slice(0, 7)
)
</script>

<template>
  <view class="trade-position-card">
    <view class="trade-position-card__header">
      <text class="text-body-3b color-text-950 text-ellipsis overflow-hidden">
        {{ position.symbol }}
      </text>
    </view>

    <view class="trade-position-card__meta mt-32rpx">
      <text class="trade-position-card__tag text-caption-1 color-text-950">
        {{ marginModeLabel }}
      </text>
      <text class="trade-position-card__tag text-caption-1" :class="sideClass">
        {{ sideLabel }}
      </text>
      <text class="trade-position-card__tag text-caption-1 color-text-950">
        {{ leverageLabel }}
      </text>
    </view>

    <view class="trade-position-card__grid mt-32rpx">
      <view
        v-for="field in visiblePositionFields"
        :key="field.key"
        class="trade-position-card__field"
        :class="[
          field.key === 'size' && 'is-full-row',
          !isExpanded && field.key === 'mark-price' && 'has-expand-control',
        ]"
      >
        <text class="text-caption-2 color-text-500">
          {{ field.label }}
        </text>
        <text
          class="trade-position-card__value mt-8rpx text-caption-1 color-text-950"
          :class="getPnlClass(field.signedValue)"
        >
          {{ field.value }}
        </text>
      </view>

      <view
        class="trade-position-card__expand"
        role="button"
        :aria-label="isExpanded ? $t('layout.collapse') : $t('layout.expand')"
        @click.stop="isExpanded = !isExpanded"
      >
        <v-svg-icon
          :icon="isExpanded ? 'TaillessLineArrowUp1' : 'TaillessLineArrowDown1'"
          size="32rpx"
          :fixed-color="false"
          :color="appStore.semanticColor.icon['500']"
        />
      </view>
    </view>

    <view v-if="canQuickClose" class="trade-position-card__actions mt-32rpx">
      <wd-button
        class="trade-position-card__action"
        type="info"
        variant="plain"
        size="small"
        @click="openClosePopup"
      >
        {{ closeButtonLabel }}
      </wd-button>
      <wd-button
        class="trade-position-card__action"
        type="info"
        variant="plain"
        size="small"
        @click="openFlashClosePopup"
      >
        {{ $t("user.tradeApiFlashClose") }}
      </wd-button>
      <wd-button
        class="trade-position-card__action"
        type="info"
        variant="plain"
        size="small"
        @click="openTakeProfitStopLossPopup"
      >
        {{ $t("user.tradeApiTakeProfitStopLoss") }}
      </wd-button>
    </view>

    <PositionClosePopup
      v-model="closePopupVisible"
      :position="position"
      :credential-id="credentialId"
      :vs-token-id="vsTokenId"
      @success="emit('success')"
    />
    <PositionFlashClosePopup
      v-model="flashClosePopupVisible"
      :position="position"
      :credential-id="credentialId"
      :vs-token-id="vsTokenId"
      @success="emit('success')"
    />
    <PositionTakeProfitStopLossPopup
      v-model="takeProfitStopLossPopupVisible"
      :position="position"
      :credential-id="credentialId"
      :vs-token-id="vsTokenId"
      @success="emit('success')"
    />
  </view>
</template>

<style scoped lang="less">
.trade-position-card {
  padding: 24rpx 0 32rpx;
  border-bottom: 1rpx solid var(--v-border-200);

  &__header,
  &__meta,
  &__actions {
    display: flex;
    align-items: center;
  }

  &__meta {
    gap: 16rpx;
  }

  &__tag {
    padding: 2rpx 10rpx;
    background: var(--v-bg-100);

    &.is-long {
      color: var(--v-state-success-500);
      background: var(--v-state-success-50);
    }

    &.is-short {
      color: var(--v-state-error-500);
      background: var(--v-state-error-50);
    }
  }

  &__grid {
    position: relative;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    row-gap: 32rpx;
    column-gap: 24rpx;
  }

  &__field {
    min-width: 0;
    display: flex;
    flex-direction: column;

    &.has-expand-control {
      padding-right: 48rpx;
    }

    &.is-full-row {
      grid-column: 1 / -1;
    }
  }

  &__value {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;

    &.is-profit {
      color: var(--v-state-success-500);
    }

    &.is-loss {
      color: var(--v-state-error-500);
    }
  }

  &__expand {
    position: absolute;
    right: 0;
    bottom: -8rpx;
    width: 48rpx;
    height: 48rpx;
    display: flex;
    align-items: center;
    justify-content: flex-end;
  }

  &__actions {
    gap: 12rpx;
  }

  &__action {
    flex: 1;
    color: var(--v-text-950) !important;
  }
}
</style>
