<script setup lang="ts">
import type { ExchangeCoinInfo } from '@valulu/api/track'
import { formatTime } from '@/utils'

import * as InjectionKeys from '../../injectionKeys'

const coinInfo = inject(InjectionKeys.coinInfo)

const dateList: Array<{ title: string, prop: keyof ExchangeCoinInfo }> = [
  { title: formatTime('H1'), prop: 'percentChange1h' },
  { title: formatTime('H24'), prop: 'percentChange24h' },
  { title: formatTime('D7'), prop: 'percentChange7d' },
  { title: formatTime('D30'), prop: 'percentChange30d' },
  { title: formatTime('D60'), prop: 'percentChange60d' },
  { title: formatTime('D90'), prop: 'percentChange90d' }
]

const currentDateTitle = ref(formatTime('H24'))

const currentDate = computed(() => {
  return dateList.find(item => item.title === currentDateTitle.value)!
})
</script>

<template>
  <t-popup placement="bottom-left">
    <template #default>
      <div>
        <div class="text-caption-2 color-text-500" style="border-bottom: 1px dashed var(--v-border-200)">
          {{ $t('token.riseAndFall', [currentDate.title]) }}
        </div>
        <div class="mt-8px text-caption-2" :class="$b(coinInfo?.[currentDate.prop] as string).gte(0) ? 'color-state-success-500' : 'color-state-error-500'">
          {{
            $b(coinInfo?.[currentDate.prop] as string)
              .abs()
              .toFixed(2)
          }}%
        </div>
      </div>
    </template>
    <template #content>
      <div class="popup-content">
        <div v-for="item in dateList" :key="item.title" class="text-center">
          <div class="text-caption-1b color-text-600">
            {{ item.title }}
          </div>
          <v-percent-change class="mt-4px text-caption-1b" :percent="(coinInfo?.[item.prop] as string) || 0" icon-size="18" />
        </div>
      </div>
    </template>
  </t-popup>
</template>

<style scoped lang="less">
.popup-content {
  padding: 4px 0;
  width: 216px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  row-gap: 12px;
}
</style>
