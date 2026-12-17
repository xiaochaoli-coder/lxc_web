<script lang="ts" setup>
import type { EChartsOption } from 'echarts'
import type { Time } from '@/components/TimeSelect'
import { api_getHeatMap } from '@valulu/api/account'
import { useRequest } from 'alova/client'
import Echarts from '@/components/Echarts/index.vue'
import TimeSelect from '@/components/TimeSelect/index.vue'
import { useAppStore } from '@/stores/app.ts'
import { $t, echartsFont } from '@/utils'
import Card from '@/views/alerts/components/Card.vue'

const queryParams = reactive<{
  interval: Time
}>({
  interval: 'H1'
})

const times: Array<Time> = ['H1', 'H4', 'H12', 'D1']

const { loading, data, send } = useRequest(() => api_getHeatMap({
  ...queryParams,
  interval: queryParams.interval.toLowerCase().replace(/(\D+)(\d+)/g, (match, p1, p2) => `${p2}${p1}`)
}), {
  initialData: () => []
})

watch(queryParams, send, {
  deep: true
})

const appStore = useAppStore()

const option = computed<EChartsOption>(() => {
  const seriesData = data.value.map(v => ({
    name: v.coin,
    value: v.totalVol,
    content: v,
    itemStyle: {
      color: v.longVol - v.shortVol >= 0
        ? appStore.semanticColor.state.success['500']
        : appStore.semanticColor.state.error['500']
    }
  }))

  return {
    tooltip: {
      borderWidth: 0,
      borderRadius: 0,
      padding: 8,
      formatter: (params: any) => {
        const { content } = params.data
        if (!content) return ''
        const longVol = $b(content.longVol).toFormatKMB()
        const shortVol = $b(content.shortVol).toFormatKMB()
        const totalVol = $b(content.totalVol).toFormatKMB()

        return `
              <div class="flex flex-col gap-4px">
                <div class="text-caption-1b color-text-static-950">${params.name}</div>
                <div class="text-caption-1 color-text-static-950">${$t('signal.longLiquidation')}: <span class="color-state-success-500">$${longVol}</span></div>
                <div class="text-caption-1 color-text-static-950">${$t('signal.shortLiquidation')}: <span class="color-state-error-500">$${shortVol}</span></div>
                <div class="text-caption-1 color-text-static-950">${$t('signal.totalLiquidation')}: <span>$${totalVol}</span></div>
              </div>
            `
      }
    },
    series: [
      {
        type: 'treemap',
        left: 0,
        top: 0,
        right: 0,
        bottom: 0,
        data: seriesData,
        label: {
          formatter(params: any) {
            const name = params.name
            if (!name) return ''
            const value = $b(params.value).toFormatKMB()

            return `${name}\n$${value}`
          },
          color: appStore.semanticColor.text['static-0'],
          ...echartsFont('text-caption-1b')
        },
        breadcrumb: {
          show: false
        },
        itemStyle: {
          borderWidth: 1,
          borderColor: appStore.semanticColor.bg['000']
        },
        roam: false,
        nodeClick: false
      }
    ]
  } as EChartsOption
})
</script>

<template>
  <Card :title="$t('alerts.liquidationHeatMap')" icon="MachineLearning" chart>
    <template #actions>
      <TimeSelect v-model="queryParams.interval" class="flex-1" :options="times" align="right" />
    </template>
    <Echarts :option />
  </Card>
</template>

<style lang="less" scoped>

</style>
