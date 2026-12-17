<script setup lang="ts">
import type { EChartsOption } from 'echarts'
import { api_getNewFearGreed } from '@valulu/api/account'
import { useRequest } from 'alova/client'
import Echarts from '@/components/Echarts'
import { useAppStore } from '@/stores/app.ts'
import { $t, echartsFont } from '@/utils'
import Card from './Card.vue'

const appStore = useAppStore()

const data = ref(0)
const { loading, send } = useRequest(api_getNewFearGreed).onSuccess(res => {
  const now = res.data?.now || 0
  data.value = Math.min(Math.max(now, 0), 100)
})

const sentimentState = computed(() => {
  if (data.value < 24) {
    return $t('signal.extremeFear')
  } else if (data.value < 49) {
    return $t('signal.fear')
  } else if (data.value < 50) {
    return $t('signal.neutral')
  } else if (data.value < 74) {
    return $t('signal.greedy')
  } else {
    return $t('signal.extremeGreedy')
  }
})

const option = computed<EChartsOption>(() => {
  const width = 18
  let level: number
  if (data.value > 80) {
    level = 5
  } else if (data.value > 60) {
    level = 4
  } else if (data.value > 40) {
    level = 3
  } else if (data.value > 20) {
    level = 2
  } else {
    level = 1
  }

  const getColor = (highlight: number) => level === highlight ? '500' : '200'

  return {
    series: [
      {
        type: 'gauge',
        center: ['50%', 134 - 16], // 134px 为图表高度 16px 为下边距。此处如此设置是需要在极限情况如 0 或 100 时也能显示完整的指针
        radius: 120 - (width / 2),
        startAngle: 180,
        endAngle: 0,
        splitNumber: 5,
        axisLine: {
          lineStyle: {
            width,
            color: [
              [0.2, appStore.semanticColor.state.error[getColor(1)]],
              [0.4, appStore.semanticColor.state.warning[getColor(2)]],
              [0.6, appStore.semanticColor.state.yellow[getColor(3)]],
              [0.8, appStore.semanticColor.state.success[getColor(4)]],
              [1, appStore.semanticColor.state.teal[level === 5 ? '600' : '300']]
            ]
          }
        },
        pointer: {
          icon: 'path://M12.8,0.7l12,40.1H0.7L12.8,0.7z',
          length: 16,
          width: 20,
          offsetCenter: [0, -72],
          itemStyle: {
            color: 'auto'
          }
        },
        axisTick: {
          show: false
        },
        splitLine: {
          distance: -1 * width,
          length: width,
          lineStyle: {
            color: appStore.semanticColor.bg['000'],
            width: 4
          }
        },
        axisLabel: {
          show: false
        },
        title: {
          offsetCenter: [0, -12],
          color: appStore.semanticColor.text['950'],
          ...echartsFont('text-body-2b')
        },
        detail: {
          offsetCenter: [0, -40],
          color: appStore.semanticColor.text['950'],
          ...echartsFont('text-headline-4')
        },
        data: [
          {
            value: data.value,
            name: sentimentState.value
          }
        ]
      }
    ]
  }
})
</script>

<template>
  <Card :title="$t('alerts.marketSentiment')" icon="WatchLookReaction" chart>
    <Echarts :option />
  </Card>
</template>

<style scoped lang="less">
.card {
  padding-bottom: 0;
}
</style>
