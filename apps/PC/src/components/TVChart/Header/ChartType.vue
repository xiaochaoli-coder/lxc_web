<script setup lang="ts">
import type { Icon } from '@valulu/svg-library'
import { useAppStore } from '@/stores/app'
import { SeriesType } from '../../../../public/charting_library'
import IconBtn from './IconBtn.vue'

interface ChartTypeOption {
  label: string
  value: SeriesType
  icon: Icon
}

const appStore = useAppStore()

const chartTypes = ref<ChartTypeOption[]>([
  { label: $t('tv.bars'), value: SeriesType.Bars, icon: 'TheUsLine' },
  { label: $t('tv.candles'), value: SeriesType.Candles, icon: 'Kline' },
  { label: $t('tv.hollowCandles'), value: SeriesType.HollowCandles, icon: 'HollowKlineDiagram' },
  { label: $t('tv.line'), value: SeriesType.Line, icon: 'LineChart' },
  { label: $t('tv.area'), value: SeriesType.Area, icon: 'AreaChart' },
  { label: $t('tv.heikinAshi'), value: SeriesType.HeikenAshi, icon: 'AverageKlineChart' },
  { label: $t('tv.baseline'), value: SeriesType.Baseline, icon: 'Baseline' },
  { label: $t('tv.renko'), value: SeriesType.Column, icon: 'NewPriceLine' }
])

const currentChartType = defineModel<SeriesType>({
  default: SeriesType.Candles
})

const currentChart = computed(() => chartTypes.value.find(item => item.value === currentChartType.value)!)

const popupVisible = ref(false)

function handleSelect(item: ChartTypeOption) {
  currentChartType.value = item.value
  popupVisible.value = false
}
</script>

<template>
  <t-popup v-model:visible="popupVisible" placement="bottom-left" trigger="click">
    <template #default>
      <IconBtn :icon="currentChart.icon" :tooltip="currentChart.label" />
    </template>
    <template #content>
      <div class="t-select__dropdown-inner t-select__dropdown-inner--size-m">
        <ul class="t-select__list">
          <li
            v-for="item in chartTypes"
            :key="item.value"
            class="t-select-option t-size-m"
            :class="{ 't-is-selected': item.value === currentChartType }"
            @click="handleSelect(item)"
          >
            <div class="flex items-center gap-8px">
              <v-svg-icon :icon="item.icon" size="20px" :color="appStore.semanticColor.icon['950']" />
              {{ item.label }}
            </div>
          </li>
        </ul>
      </div>
    </template>
  </t-popup>
</template>

<style scoped lang="less"></style>
