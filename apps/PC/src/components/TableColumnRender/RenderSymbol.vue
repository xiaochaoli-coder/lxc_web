<script setup lang="ts">
import CoinImage from '@/components/CoinImage'

interface Props {
  src: string | symbol
  symbol: string
  alpha?: boolean
  fomo?: boolean
  fomoEscalation?: boolean
}

const props = defineProps<Props>()
</script>

<template>
  <div class="render-symbol">
    <CoinImage :src="props.src" size="32" />
    <div class="max-w-60px ml-8px text-body-3 overflow-hidden text-ellipsis" :class="props.fomoEscalation && 'color-state-warning-500'">
      {{ props.symbol }}
    </div>
    <t-tag v-if="props.alpha" size="small" class="mark">
      Alpha
    </t-tag>
    <img v-if="props.fomo" class="w-16px h-16px" src="@/assets/images/common/fomo.png" alt="">
  </div>
</template>

<style scoped lang="less">
.render-symbol {
  display: flex;
  align-items: center;
  gap: 8px;

  .mark {
    background: var(--v-alpha-yellow);
    color: var(--v-state-yellow-500);
  }
}
</style>
