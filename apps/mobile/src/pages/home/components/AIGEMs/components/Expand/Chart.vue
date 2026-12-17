<script setup lang="ts">
import type { EChartsOption } from 'echarts'
import type { UniEchartsInst } from 'uni-echarts/shared'
import { api_coinTrackingLog } from '@valulu/api/chance'
import { useRequest } from 'alova/client'
import dayjs from 'dayjs'
import * as echarts from 'echarts/core'
import UniEcharts from 'uni-echarts'
import { provideEcharts } from 'uni-echarts/shared'
import { useOption } from '@/pages/home/components/AIGEMs/components/Expand/hooks'
import 'echarts'

interface Props {
  data: any
  startTime?: number
  endTime?: number
  delay?: number
}

const props = withDefaults(defineProps<Props>(), {
  startTime: 0,
  endTime: 0,
  delay: 0
})

const option = ref<EChartsOption | undefined>(void 0)

provideEcharts(echarts)
const chartRef = useTemplateRef<UniEchartsInst>('chart')

const { getOption, onLegendSelectChanged } = useOption()

const { loading, send } = useRequest(api_coinTrackingLog, {
  immediate: false
}).onSuccess(({ data }) => {
  option.value = getOption(data)
})

send({
  keyword: props.data.keyword,
  begin: props.startTime || dayjs().subtract(1, 'month').valueOf(),
  end: props.endTime || dayjs().valueOf()
})

const id = useId()
const show = ref(props.delay <= 0)

onMounted(() => {
  setTimeout(() => {
    show.value = true
  }, props.delay)
})
</script>

<template>
  <view :id="id" class="chart">
    <UniEcharts
      v-if="show"
      ref="chart"
      class="h-full"
      :loading
      :option="option"
      autoresize
      @legendselectchanged="params => onLegendSelectChanged(params, chartRef!.setOption)"
    />
  </view>
</template>

<style scoped lang="less">
.chart {
  height: 100%;
}
</style>
