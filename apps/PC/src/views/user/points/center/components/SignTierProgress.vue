<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
import giftClose from '@/assets/images/points/gift-close.png'
import giftOpen from '@/assets/images/points/gift-open.png'
import { $t } from '@/utils'

export interface SignTierProgressTier {
  requiredDays: number
  rewardPoints: number
  achieved?: boolean
}

const props = withDefaults(
  defineProps<{
    /** 连续 / 累计，用于副标题与「再签N天」 */
    variant?: 'continuous' | 'cumulative'
    current?: number
    tiers?: SignTierProgressTier[]
  }>(),
  { variant: 'continuous', current: 0, tiers: () => [] }
)

/** 与 <style> 中 @track-pad-l / @track-pad-r 一致，供气泡与节点层对齐 */
const TRACK_PAD_L = 8
const TRACK_PAD_R = 24

/** 相邻两档「中心点」之间最小水平间距（px，4 的倍数），避免早期密集档位图标/标签重叠 */
const MIN_TIER_CENTER_GAP_PX = 56

/** 单档或无法计算Δ时，轨道内容区兜底最小宽度（px） */
const STRIP_CONTENT_MIN_FALLBACK_PX = 216

const maxRequired = computed(() => {
  if (!props.tiers.length) return 1
  return Math.max(...props.tiers.map(t => Number(t.requiredDays) || 0), 1)
})

const maxRewardSum = computed(() =>
  props.tiers.reduce((sum, t) => sum + (Number(t.rewardPoints) || 0), 0)
)

const sortedTiers = computed(() =>
  [...props.tiers].sort((a, b) => Number(a.requiredDays) - Number(b.requiredDays))
)

const fillPercent = computed(() => {
  const max = maxRequired.value
  if (max <= 0) return 0
  return Math.min(100, (Math.max(0, Number(props.current) || 0) / max) * 100)
})

function dayLeftPercent(day: number) {
  const max = maxRequired.value
  if (max <= 0) return 0
  return (day / max) * 100
}

function tierTooltip(tier: SignTierProgressTier) {
  return $t('points.tierTooltip', { days: tier.requiredDays, points: tier.rewardPoints })
}

function isNodeClaimed(tier: SignTierProgressTier) {
  if (tier.achieved === true) return true
  if (tier.achieved === false) return false
  return (Number(props.current) || 0) >= Number(tier.requiredDays)
}

const subtitleLine = computed(() => {
  const sum = maxRewardSum.value
  if (props.variant === 'cumulative') {
    return $t('points.tierSubtitleCumulative', { sum })
  }
  return $t('points.tierSubtitleContinuous', { sum })
})

const nextUnreachedTier = computed(() =>
  sortedTiers.value.find(t => (Number(props.current) || 0) < Number(t.requiredDays))
)

const floatingHint = computed(() => {
  const next = nextUnreachedTier.value
  if (!next) return ''
  const need = Number(next.requiredDays) - (Number(props.current) || 0)
  if (need <= 0) return ''
  const extra = Math.max(0, Math.round(Number(next.rewardPoints) || 0))
  if (props.variant === 'cumulative') {
    return need === 1
      ? $t('points.tierNeedOneCumulative', { extra })
      : $t('points.tierNeedNCumulative', { n: need, extra })
  }
  return need === 1
    ? $t('points.tierNeedOneContinuous', { extra })
    : $t('points.tierNeedNContinuous', { n: need, extra })
})

const tierDaysSortedAsc = computed(() =>
  [...sortedTiers.value]
    .map(t => Number(t.requiredDays) || 0)
    .filter(n => Number.isFinite(n) && n > 0)
    .sort((a, b) => a - b)
)

/** 轨道两 padding 之间的内容宽度至少为 W，使得任意相邻档位 (Δ 天) 的中心距 ≥ MIN_TIER_CENTER_GAP：(Δ/max)×W ≥ gap → W ≥ gap×max/Δ */
const minInnerWidthByTierGapPx = computed(() => {
  const days = tierDaysSortedAsc.value
  const maxDays = Math.max(maxRequired.value, 1)
  let inner = STRIP_CONTENT_MIN_FALLBACK_PX
  if (days.length <= 1) return inner
  for (let i = 1; i < days.length; i++) {
    const delta = days[i] - days[i - 1]
    if (delta <= 0) continue
    inner = Math.max(inner, Math.ceil((MIN_TIER_CENTER_GAP_PX * maxDays) / delta))
  }
  return Math.ceil(inner / 4) * 4
})

const trackViewportRef = useTemplateRef<HTMLDivElement>('signTierViewport')
const signTierRootRef = useTemplateRef<HTMLDivElement>('signTierRoot')
const { width: trackViewportWidth } = useElementSize(trackViewportRef)

/** 整条轨道内容（含两端 padding）：至少满足档位间距下限，且铺满当前视口可见区，避免节点少时缩成一截 */
const stripOuterWidthPx = computed(() => {
  const vw = trackViewportWidth.value || 0
  const innerFromViewport = Math.max(0, vw - TRACK_PAD_L - TRACK_PAD_R)
  const inner = Math.max(minInnerWidthByTierGapPx.value, innerFromViewport)
  const innerRounded = Math.ceil(inner / 4) * 4
  return TRACK_PAD_L + innerRounded + TRACK_PAD_R
})

let firstScrollCenterDone = false

function scrollAnchorTierIntoView() {
  const root = trackViewportRef.value
  if (!root) return
  const next = nextUnreachedTier.value
  const days = tierDaysSortedAsc.value
  const anchorDay = next?.requiredDays ?? days[days.length - 1]
  if (anchorDay === undefined) return
  const el = root.querySelector(`[data-tier-anchor="${anchorDay}"]`)
  if (!(el instanceof HTMLElement)) return
  el.scrollIntoView({
    inline: 'center',
    block: 'nearest',
    behavior: firstScrollCenterDone ? 'smooth' : 'auto'
  })
  firstScrollCenterDone = true
}

watch(
  [sortedTiers, stripOuterWidthPx, nextUnreachedTier, () => props.current],
  () => {
    nextTick(() => {
      scrollAnchorTierIntoView()
      setTimeout(scheduleHintMeasure, 360)
    })
  },
  { flush: 'post' }
)

let viewportScrollCleanup: (() => void) | null = null

watch(
  () => trackViewportRef.value,
  el => {
    viewportScrollCleanup?.()
    viewportScrollCleanup = null
    if (!el) return
    el.addEventListener('scroll', scheduleHintMeasure, { passive: true })
    viewportScrollCleanup = () => el.removeEventListener('scroll', scheduleHintMeasure)
  },
  { flush: 'post' }
)

/** 与.less 中 @hint-bubble-gift-gap / @hint-bubble-outer-h 量级一致；用于 fixed 气泡 top，避免被 overflow 裁剪时仍对准礼物中心 */
const HINT_ABOVE_GIFT_GAP_PX = 8
const HINT_FLOAT_OUTER_APPROX_PX = 36

const hintFixedStyle = shallowRef<Record<string, string>>({})

function measureHintFixedPosition() {
  if (!floatingHint.value) {
    hintFixedStyle.value = {}
    return
  }
  const nextTier = nextUnreachedTier.value
  if (!nextTier) {
    hintFixedStyle.value = {}
    return
  }
  requestAnimationFrame(() => {
    const root = signTierRootRef.value
    if (!root) return
    const anchor = root.querySelector(`[data-tier-anchor="${nextTier.requiredDays}"]`)
    if (!(anchor instanceof HTMLElement)) return
    const gift = anchor.querySelector('.sign-tier-progress__gift-wrap')
    if (!(gift instanceof HTMLElement)) return
    const r = gift.getBoundingClientRect()
    const centerX = r.left + r.width / 2
    const top = r.top - HINT_FLOAT_OUTER_APPROX_PX - HINT_ABOVE_GIFT_GAP_PX
    hintFixedStyle.value = {
      left: `${Math.round(centerX)}px`,
      top: `${Math.round(top)}px`,
      transform: 'translateX(-50%)'
    }
  })
}

let measureRafId = 0
function scheduleHintMeasure() {
  if (measureRafId) cancelAnimationFrame(measureRafId)
  measureRafId = requestAnimationFrame(() => {
    measureRafId = 0
    measureHintFixedPosition()
  })
}

watch([floatingHint, nextUnreachedTier, stripOuterWidthPx, () => props.current, sortedTiers], scheduleHintMeasure, {
  flush: 'post'
})

onMounted(() => {
  nextTick(() => {
    scrollAnchorTierIntoView()
    scheduleHintMeasure()
    setTimeout(scheduleHintMeasure, 400)
  })
  window.addEventListener('scroll', scheduleHintMeasure, true)
  window.addEventListener('resize', scheduleHintMeasure)
})

onUnmounted(() => {
  viewportScrollCleanup?.()
  viewportScrollCleanup = null
  window.removeEventListener('scroll', scheduleHintMeasure, true)
  window.removeEventListener('resize', scheduleHintMeasure)
  if (measureRafId) cancelAnimationFrame(measureRafId)
})
</script>

<template>
  <div
    v-if="tiers.length"
    ref="signTierRoot"
    class="sign-tier-progress"
  >
    <p class="mt-8px text-body-3 color-text-600">
      {{ subtitleLine }}
    </p>

    <div class="sign-tier-progress__body">
      <div ref="signTierViewport" class="sign-tier-progress__viewport">
        <div
          class="sign-tier-progress__track"
          :style="{ width: `${stripOuterWidthPx}px` }"
        >
          <div class="sign-tier-progress__rail">
            <div
              class="sign-tier-progress__fill"
              :style="{ width: `${fillPercent}%` }"
            />
          </div>

          <div class="sign-tier-progress__nodes">
            <div
              v-for="(tier, tierIndex) in sortedTiers"
              :key="`tier-${tier.requiredDays}-${tierIndex}`"
              class="sign-tier-progress__node"
              :data-tier-anchor="tier.requiredDays"
              :style="{ left: `${dayLeftPercent(Number(tier.requiredDays))}%` }"
            >
              <div class="sign-tier-progress__gift-wrap">
                <img
                  :src="isNodeClaimed(tier) ? giftOpen : giftClose"
                  class="sign-tier-progress__gift-img"
                  alt=""
                >
              </div>
              <t-tooltip
                placement="bottom"
                :content="tierTooltip(tier)"
              >
                <span class="sign-tier-progress__day-label">{{ $t('points.tierDayLabel', { n: tier.requiredDays }) }}</span>
              </t-tooltip>
            </div>
          </div>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="floatingHint"
        class="sign-tier-progress__hint-float"
        :style="hintFixedStyle"
      >
        {{ floatingHint }}
      </div>
    </Teleport>
  </div>
  <p v-else class="sign-tier-progress__empty">
    {{ $t('points.tierEmpty') }}
  </p>
</template>

<style scoped lang="less">
@import '../../../../../../node_modules/@valulu/style/mixins.less';

@gift-w: 32px;
@gift-h: 32px;
@rail-h: 6px;
@rail-top: 32px;
/**
 * 与 script 中 TRACK_PAD_L / TRACK_PAD_R 同步
 * 末档在 100% 处，右侧多留以免贴边
 */
@track-pad-l: 8px;
@track-pad-r: 24px;
@hint-h: 32px;
@hint-gap: 8px;
/** 礼物中心与轨道中心重合；标签在礼物之下留 8px 间距 */
@gift-top: ((@rail-top) + (@rail-h / 2) - (@gift-h / 2));
@label-top: @gift-top + @gift-h + 8px;
.sign-tier-progress {
  position: relative;
  margin: 0;
  overflow: visible;

  &__body {
    position: relative;
    box-sizing: border-box;
    padding: (@hint-h + @hint-gap) 0 0;
    min-height: (@hint-h + @hint-gap + @label-top + 24px);
  }

  &__viewport {
    width: 100%;
    overflow-x: auto;
    overflow-y: visible;
    scrollbar-width: none;
    -ms-overflow-style: none;

    &::-webkit-scrollbar {
      display: none;
      width: 0;
      height: 0;
    }
  }

  &__track {
    position: relative;
    margin-top: 0;
    min-height: (@label-top + 20px);
  }

  &__rail {
    position: absolute;
    z-index: 0;
    left: @track-pad-l;
    right: @track-pad-r;
    top: @rail-top;
    height: @rail-h;
    border-radius: 3px;
    background: var(--v-border-200);
    overflow: hidden;
  }

  &__fill {
    height: 100%;
    border-radius: 3px;
    background: var(--v-bg-brand-1);
    transition: width 0.4s cubic-bezier(0.34, 1.02, 0.32, 1);
  }

  &__nodes {
    position: absolute;
    z-index: 1;
    top: 0;
    left: @track-pad-l;
    right: @track-pad-r;
    min-height: (@label-top + 20px);
  }

  &__node {
    position: absolute;
    top: 0;
    width: 0;
    min-height: (@label-top + 20px);
    transform: translateX(-50%);
  }

  /** 与轨道同一条竖直中线对齐，使图标纵轴中点落在轨道中心线上 */
  &__gift-wrap {
    position: absolute;
    top: @gift-top;
    left: 50%;
    z-index: 1;
    display: block;
    line-height: 0;
    transform: translateX(-50%);
  }

  &__gift-img {
    display: block;
    width: @gift-w;
    height: @gift-h;
    object-fit: contain;
    user-select: none;
    -webkit-user-drag: none;
  }

  &__day-label {
    position: absolute;
    top: @label-top;
    left: 50%;
    margin: 0;
    transform: translateX(-50%);
    display: inline-block;
    padding: 4px 0;
    .text-caption-2();
    color: var(--v-text-600);
    white-space: nowrap;
    cursor: default;
  }

  &__empty {
    margin: 0;
    .text-body-3();
    color: var(--v-text-500);
  }
}
</style>

<style lang="less">
@import '../../../../../../node_modules/@valulu/style/mixins.less';

@hint-bubble-tail-float: 8px;

.sign-tier-progress__hint-float {
  box-sizing: border-box;
  position: fixed;
  z-index: 30;
  max-width: min(92vw, 360px);
  padding: 6px 12px;
  border-radius: 4px;
  .text-caption-2();
  background: var(--v-bg-brand-1-light);
  color: var(--v-text-brand-1);
  text-align: center;
  white-space: nowrap;
  pointer-events: none;
  user-select: none;
  box-shadow: none;

  &::after {
    content: '';
    position: absolute;
    left: 50%;
    bottom: (-@hint-bubble-tail-float);
    transform: translateX(-50%);
    border-width: @hint-bubble-tail-float @hint-bubble-tail-float 0 @hint-bubble-tail-float;
    border-style: solid;
    border-color: var(--v-bg-brand-1-light) transparent transparent transparent;
  }
}
</style>
