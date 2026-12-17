<script setup lang="ts">
import TVChart from '@/components/TVChart/index.vue'
import * as InjectionKeys from '../injectionKeys'

const coinInfo = inject(InjectionKeys.coinInfo)

const tradeVsTokenId = computed(() => coinInfo?.value?.keyword ?? '')
</script>

<template>
  <div class="tv-chart">
    <TVChart
      v-if="coinInfo?.keyword"
      :keyword="coinInfo.keyword"
      :trade-vs-token-id="tradeVsTokenId"
    />
  </div>
</template>

<style scoped lang="scss">
.tv-chart {
  height: 100%;
}
</style>
