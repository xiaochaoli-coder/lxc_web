<script setup lang="ts">
import type { Change } from '@/components/TableColumnRender'
import { NativeSvgIcon } from '@/components/SvgIcon'
import { RenderPercentChange } from '@/components/TableColumnRender'
import { $b } from '@/utils'

interface Props {
  percent: number | string
  type?: Change
  iconSize?: number | string
}

const props = withDefaults(defineProps<Props>(), {
  iconSize: 16
})

const className = computed<Change>(() => {
  if (props.type) return props.type
  const result = $b(props.percent).comparedTo(0)
  switch (result) {
    case 1:
      return 'gain'
    case -1:
      return 'loss'
    default:
      return 'none'
  }
})

const iconName = computed(() => {
  if (className.value === 'gain') return 'GraphArrowIncrease'
  if (className.value === 'loss') return 'GraphArrowDecrease'
  return null
})
</script>

<template>
  <span class="percent-change" :class="className">
    <NativeSvgIcon v-if="iconName" :icon="iconName" :size="props.iconSize" />
    <RenderPercentChange :percent="props.percent" :type="className" />
  </span>
</template>

<style scoped lang="scss">
.percent-change {
  display: inline-flex;
  align-items: center;

  &.gain {
    color: var(--v-state-success-500);
  }

  &.loss {
    color: var(--v-state-error-500);
  }

  &.none {
    color: var(--v-text-500);
  }
}
</style>
