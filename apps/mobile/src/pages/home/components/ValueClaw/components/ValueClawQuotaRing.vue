<script setup lang="ts">
/** 与 PC ValueClaw header 环形额度一致：细灰底轨 + 品牌色弧（SVG） */

interface Props {
  percentage?: number
}

const props = withDefaults(defineProps<Props>(), {
  percentage: 0
})

const VIEW = 36
const STROKE = 3
const R = (VIEW - STROKE) / 2
const cx = VIEW / 2
const cy = VIEW / 2

const circumference = 2 * Math.PI * R

const dashOffset = computed(() => {
  const pct = Math.min(100, Math.max(0, props.percentage))
  return circumference * (1 - pct / 100)
})
</script>

<template>
  <view class="quota-ring flex-shrink-0">
    <svg
      class="quota-ring-svg"
      :width="VIEW"
      :height="VIEW"
      :viewBox="`0 0 ${VIEW} ${VIEW}`"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle
        class="quota-ring-track"
        :cx="cx"
        :cy="cy"
        :r="R"
        fill="none"
        :stroke-width="STROKE"
      />
      <circle
        class="quota-ring-bar"
        :cx="cx"
        :cy="cy"
        :r="R"
        fill="none"
        :stroke-width="STROKE"
        stroke-linecap="round"
        :stroke-dasharray="`${circumference}`"
        :stroke-dashoffset="dashOffset"
        :transform="`rotate(-90 ${cx} ${cy})`"
      />
    </svg>
  </view>
</template>

<style scoped lang="less">
.quota-ring-svg {
  width: 32rpx;
  height: 32rpx;
  display: block;
}

.quota-ring-track {
  stroke: var(--v-border-300);
}

.quota-ring-bar {
  stroke: var(--v-text-brand-1);
}
</style>
