<script lang="ts" setup>
import type { Icon } from '@/components/SvgIcon'
import type { AiMarketDataPayload } from '@/types/aiMarketWs'
import type { TokenMarketSignalPresentation } from '@/utils/tokenMarketSignalPresentation'
import Bowser from 'bowser'
import { ChatMarkdownBubble } from '@/components/ChatMarkdownBubble'
import CoinImage from '@/components/CoinImage'
import { useAppStore } from '@/stores/app.ts'
import { $b, $t } from '@/utils'
import {
  isSameMarketAnalysisStreamSignal,
  normalizeMarketAnalysisStreamSignalFromApi
} from './marketAnalysisStreamSignal'

interface Props {
  symbol: 'BTC' | 'ETH'
  data: AiMarketDataPayload
  signalTheme: (signal: string) => string
  signalLabel: (signal: string) => TokenMarketSignalPresentation
  formatPrice: (value: number | string) => string
  formatSignedRate: (value: number | string) => string
  /** 为 true 时初始为展开 */
  defaultExpanded?: boolean
  previousSameSymbolSignal?: string | null
  /** 由 TimelineItem #actions 控制展开时设为 true */
  timelineMode?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  defaultExpanded: false,
  previousSameSymbolSignal: undefined,
  timelineMode: true
})

const expanded = defineModel<boolean>('expanded', { default: undefined })

const appStore = useAppStore()

const finalResultMarkdown = computed(() => props.data.finalResult[appStore.locale])

const parser = Bowser.getParser(navigator.userAgent)
const animationAble = ['Chrome', 'Microsoft Edge'].includes(parser.getBrowserName())

const internalExpanded = ref(props.defaultExpanded)

const isExpanded = computed({
  get() {
    return expanded.value ?? internalExpanded.value
  },
  set(value: boolean) {
    if (expanded.value !== undefined)
      expanded.value = value
    else
      internalExpanded.value = value
  }
})

watch(
  () => props.defaultExpanded,
  value => {
    if (expanded.value === undefined)
      internalExpanded.value = value
  }
)

function isContinuedStreamSignal(current: string | undefined, previous: string | undefined | null): boolean {
  if (previous === undefined || previous === null)
    return false
  return isSameMarketAnalysisStreamSignal(current, previous)
}

const tag = computed<{
  className: string
  icon: Icon
  text: string
  iconColor: string
}>(() => {
  void appStore.locale

  const continuation = isContinuedStreamSignal(props.data.signal, props.previousSameSymbolSignal)
  const signal = normalizeMarketAnalysisStreamSignalFromApi(props.data.signal)

  switch (signal) {
    case 'LONG':
      return {
        className: 'long',
        icon: 'GraphArrowIncrease',
        text: continuation
          ? $t('marketAnalysisDialog.streamSignalLongContinue')
          : $t('marketAnalysisDialog.streamSignalLong'),
        iconColor: appStore.semanticColor.state.success['500']
      }
    case 'SHORT':
      return {
        className: 'short',
        icon: 'GraphArrowDecrease',
        text: continuation
          ? $t('marketAnalysisDialog.streamSignalShortContinue')
          : $t('marketAnalysisDialog.streamSignalShort'),
        iconColor: appStore.semanticColor.state.error['500']
      }
    case 'SIDEWAYS':
      return {
        className: 'sideways',
        icon: 'Oscillation',
        text: continuation
          ? $t('marketAnalysisDialog.streamSignalSidewaysContinue')
          : $t('marketAnalysisDialog.streamSignalSideways'),
        iconColor: appStore.semanticColor.state.warning['500']
      }
    default:
      return {
        className: 'null',
        icon: 'Oscillation',
        text: continuation
          ? $t('marketAnalysisDialog.streamSignalSidewaysContinue')
          : $t('marketAnalysisDialog.streamSignalSideways'),
        iconColor: appStore.semanticColor.state.warning['500']
      }
  }
})

const changeText = computed(() => props.formatSignedRate(props.data.klineDiff))

const changeClass = computed(() => {
  const rate = $b(props.data.klineDiff)
  if (rate.comparedTo(0) > 0)
    return 'detail-card__change--up'
  if (rate.comparedTo(0) < 0)
    return 'detail-card__change--down'
  return 'detail-card__change--flat'
})

const supportLevels = computed(() => (props.data.supports ?? []).filter(Boolean).slice(0, 2))
const resistanceLevels = computed(() => (props.data.resistances ?? []).filter(Boolean).slice(0, 2))

function levelOffsetText(level: string): string {
  const price = $b(props.data.price)
  const levelPrice = $b(level)
  if (!price.isFinite() || !levelPrice.isFinite() || price.isZero())
    return '--'
  const pct = levelPrice.minus(price).div(price).times(100)
  const sign = pct.comparedTo(0) > 0 ? '+' : ''
  return `${sign}${pct.toFixed(2)}%`
}

defineExpose({
  toggleExpanded: () => {
    isExpanded.value = !isExpanded.value
  }
})
</script>

<template>
  <div class="detail-card">
    <div class="detail-card__price-row flex flex-items-center flex-wrap gap-8px">
      <div class="flex flex-items-center gap-4px shrink-0">
        <CoinImage :src="props.data.icon" size="16" />
        <span class="text-caption-1b color-text-950">{{ props.symbol }}</span>
      </div>
      <span class="detail-card__price text-body-1b color-text-950">
        ${{ formatPrice(props.data.price) }}
      </span>
      <span class="detail-card__change text-caption-1b" :class="changeClass">
        {{ changeText }}
      </span>
    </div>

    <div class="detail-card__tag-row mt-8px">
      <div :class="tag.className" class="detail-card__tag">
        <span class="text-caption-2">{{ tag.text }}</span>
      </div>
    </div>

    <div
      v-if="animationAble"
      class="detail-card__expand"
      :class="isExpanded && 'detail-card__expand--open'"
    >
      <div class="detail-card__expand-inner mt-8px flex flex-col gap-8px">
        <div
          v-if="supportLevels.length || resistanceLevels.length"
          class="detail-card__levels grid grid-cols-2 gap-8px"
        >
          <div v-if="supportLevels.length" class="flex flex-col gap-4px">
            <span class="text-caption-2 color-text-500">{{ $t('marketAnalysisDialog.supports') }}</span>
            <div
              v-for="(level, index) in supportLevels"
              :key="`s-${index}-${level}`"
              class="text-caption-2 color-text-600"
            >
              S{{ index + 1 }} {{ formatPrice(level) }}
              <span class="color-text-500">({{ levelOffsetText(level) }})</span>
            </div>
          </div>
          <div v-if="resistanceLevels.length" class="flex flex-col gap-4px">
            <span class="text-caption-2 color-text-500">{{ $t('marketAnalysisDialog.resistances') }}</span>
            <div
              v-for="(level, index) in resistanceLevels"
              :key="`r-${index}-${level}`"
              class="text-caption-2 color-text-600"
            >
              R{{ index + 1 }} {{ formatPrice(level) }}
              <span class="color-text-500">({{ levelOffsetText(level) }})</span>
            </div>
          </div>
        </div>
        <div class="detail-card__markdown mas-surface">
          <ChatMarkdownBubble :markdown="finalResultMarkdown" />
        </div>
      </div>
    </div>
    <div v-else-if="isExpanded" class="detail-card__expand-inner mt-8px flex flex-col gap-8px">
      <div
        v-if="supportLevels.length || resistanceLevels.length"
        class="detail-card__levels grid grid-cols-2 gap-8px"
      >
        <div v-if="supportLevels.length" class="flex flex-col gap-4px">
          <span class="text-caption-2 color-text-500">{{ $t('marketAnalysisDialog.supports') }}</span>
          <div
            v-for="(level, index) in supportLevels"
            :key="`s-${index}-${level}`"
            class="text-caption-2 color-text-600"
          >
            S{{ index + 1 }} {{ formatPrice(level) }}
            <span class="color-text-500">({{ levelOffsetText(level) }})</span>
          </div>
        </div>
        <div v-if="resistanceLevels.length" class="flex flex-col gap-4px">
          <span class="text-caption-2 color-text-500">{{ $t('marketAnalysisDialog.resistances') }}</span>
          <div
            v-for="(level, index) in resistanceLevels"
            :key="`r-${index}-${level}`"
            class="text-caption-2 color-text-600"
          >
            R{{ index + 1 }} {{ formatPrice(level) }}
            <span class="color-text-500">({{ levelOffsetText(level) }})</span>
          </div>
        </div>
      </div>
      <div class="detail-card__markdown mas-surface">
        <ChatMarkdownBubble :markdown="finalResultMarkdown" />
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
@import '@valulu/style/mixins.less';
@import './_section.less';

.detail-card {
  &__price {
    font-weight: 600;
  }

  &__change {
    font-weight: 600;

    &--up {
      color: var(--v-state-success-500);
    }

    &--down {
      color: var(--v-state-error-500);
    }

    &--flat {
      color: var(--v-text-500);
    }
  }

  &__tag {
    display: inline-flex;
    align-items: center;
    padding: 4px 8px;

    &.long {
      background: var(--v-state-success-100);
      color: var(--v-state-success-500);
    }

    &.short {
      background: var(--v-state-error-100);
      color: var(--v-state-error-500);
    }

    &.sideways {
      background: var(--v-state-warning-100);
      color: var(--v-state-warning-500);
    }

    &.null {
      background: var(--v-state-warning-100);
      color: var(--v-state-warning-500);
    }
  }

  &__expand {
    height: 0;
    overflow: hidden;
    interpolate-size: allow-keywords;
    transition: height 0.3s;

    &--open {
      height: calc-size(auto, size);
    }
  }

  &__markdown {
    color: var(--v-text-500);
  }
}
</style>
