<script setup lang="ts">
import type { ECharts, EChartsOption } from 'echarts'
import { useElementSize } from '@vueuse/core'
import * as echarts from 'echarts'
import Watermark from '@/components/Watermark/index.vue'

defineOptions({
  name: 'Echarts'
})

const props = withDefaults(
  defineProps<{
    option?: EChartsOption
    empty?: boolean
    notMerge?: boolean
    watermark?: boolean
  }>(),
  {
    empty: false,
    watermark: true
  }
)

const emit = defineEmits(['init'])

const chart = useTemplateRef('chartRef')
const chartInstance = shallowRef<ECharts | null>(null)

async function init() {
  nextTick(() => {
    chartInstance.value = echarts.init(chart.value!)
    emit('init', chartInstance.value)
  })
}

watch(
  [chartInstance, () => props.option],
  ([chartInstance, option]) => {
    if (chartInstance && option) {
      chartInstance.setOption(option, props.notMerge)
    }
  },
  { immediate: true }
)

const { width, height } = useElementSize(chart)

watch([width, height], () => {
  if (chartInstance.value) {
    chartInstance.value.resize()
  }
})

onMounted(() => {
  init()
})
</script>

<template>
  <div class="echarts">
    <Watermark v-if="watermark" class="w-100% h-100%">
      <div v-if="!empty" ref="chartRef" class="w-full h-full" />
    </Watermark>
    <div v-else ref="chartRef" class="w-full h-full" />
  </div>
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
