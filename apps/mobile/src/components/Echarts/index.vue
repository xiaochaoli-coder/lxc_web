<script setup lang="ts">
import type { EChartsOption } from 'echarts'
import type { UniEchartsInst } from 'uni-echarts/shared'
import { BarChart, CandlestickChart, GaugeChart, LineChart, PieChart } from 'echarts/charts'
import {
  DatasetComponent,
  GridComponent,
  LegendComponent,
  TooltipComponent
} from 'echarts/components'
import * as echarts from 'echarts/core'
import { LabelLayout } from 'echarts/features'
import { CanvasRenderer } from 'echarts/renderers'
import UniEcharts from 'uni-echarts'
import { provideEcharts } from 'uni-echarts/shared'
import Watermark from '@/components/Watermark'

defineOptions({
  name: 'Echarts'
})

const props = withDefaults(
  defineProps<{
    option: EChartsOption
    empty?: ConstrainBoolean
    watermark?: boolean
  }>(),
  {
    option: () => ({}),
    empty: false,
    watermark: true
  }
)

echarts.use([
  LineChart,
  BarChart,
  PieChart,
  CandlestickChart,
  GaugeChart,
  GridComponent,
  LegendComponent,
  TooltipComponent,
  DatasetComponent,
  LabelLayout,
  CanvasRenderer
])

provideEcharts(echarts)
const chartRef = useTemplateRef<UniEchartsInst>('chart')

defineExpose({
  getInstance: () => chartRef.value
})
</script>

<template>
  <view class="echarts">
    <template v-if="!empty">
      <Watermark v-if="watermark" class="w-full h-full">
        <UniEcharts ref="chart" :option="option" v-bind="$attrs" class="w-full h-full" v-on="$attrs" />
      </Watermark>
      <UniEcharts v-else ref="chart" :option="option" v-bind="$attrs" class="w-full h-full" v-on="$attrs" />
    </template>
    <v-empty v-else />
  </view>
</template>

<style scoped lang="less">
.echarts {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
