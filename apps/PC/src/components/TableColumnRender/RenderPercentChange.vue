<script setup lang="ts">
import type { Change } from './types'
import { $b } from '@/utils'

interface Props {
  percent: number | string
  type?: Change
}

const props = defineProps<Props>()

const className = computed<Change>(() => {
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
</script>

<template>
  <span class="render-percent-change" :class="props.type || className">
    {{ $b(props.percent).abs().toFixed(2) }}%
  </span>
</template>

<style scoped lang="scss">
.render-percent-change {
  &.gain {
    color: var(--v-state-success-500);
  }

  &.loss {
    color: var(--v-state-error-500);
  }

  &.none {
  }
}
</style>
