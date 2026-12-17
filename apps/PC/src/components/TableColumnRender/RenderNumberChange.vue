<script setup lang="ts">
import type { Change } from './types'
import { $b } from '@/utils'

interface Props {
  number: number | string
}

const props = defineProps<Props>()

const className = computed<Change>(() => {
  const result = $b(props.number).comparedTo(0)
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
  <span class="render-number-change" :class="className">
    {{ $b(props.number).toFormatKMB() }}
  </span>
</template>

<style scoped lang="scss">
.render-number-change {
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
