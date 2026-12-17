<script setup lang="ts">
import type { EChartsOption } from 'echarts'
import { api_getExchangeAssetsList } from '@valulu/api/analysis'
import { useRequest } from 'alova/client'
import Color from 'color'
import Echarts from '@/components/Echarts'
import { useAppStore } from '@/stores/app.ts'
import { $t, echartsFont } from '@/utils'
import Card from './Card.vue'

const { loading, data, send } = useRequest(api_getExchangeAssetsList, {
  initialData: () => []
})

const typeOptions = computed(() => [
  { label: $t('common.all'), value: 'countAssets' },
  { label: 'BTC', value: 'btcAssets' },
  { label: 'ETH', value: 'ethAssets' },
  { label: 'USDT', value: 'usdtAssets' },
  { label: 'USDC', value: 'usdcAssets' },
  { label: 'Other', value: 'otherAssets' }
])

const type = ref('countAssets')

const appStore = useAppStore()

const option = computed<EChartsOption>(() => {
  const chartData = data.value.map((v: any) => {
    return {
      name: v.exchangeName,
      value: Number(v[type.value]),
      exchangeIcon: v.exchangeIcon
    }
  }).sort((a: any, b: any) => a.value - b.value).slice(-10)

  const seriesData = [...chartData]

  const yData = Array.from({ length: chartData.length }).map(() => chartData.at(-1)!.name)

  const locale = appStore.locale

  return {
    grid: {
      left: 16,
      right: -16,
      top: 0,
      bottom: 0,
      containLabel: true // grid 区域是否包含坐标轴的刻度标签
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
        shadowStyle: {
          color: Color(appStore.semanticColor.state['brand-1']['500']).alpha(0.08).string()
        }
      },
      formatter: (params: any) => {
        const data = params[0].data as typeof chartData[number]
        return `
            <div class="flex flex-items-center gap-8px">
                <img class="w-16px h-16px" src="${data.exchangeIcon}" alt=""/>
                <div class="text-caption-1 color-text-500">${data.name}: ${$b(data.value).toFormatKMB({ locale })}<div/>
            </div>
        `
      }
    },
    xAxis: {
      type: 'value',
      splitLine: {
        show: false
      },
      axisLabel: {
        formatter: (value: number) => $b(value).toFormatKMB({ decimalPlaces: 0 }),
        color: appStore.semanticColor.text['500'],
        ...echartsFont('text-caption-2')
      }
    },
    yAxis: {
      show: false,
      type: 'category',
      position: 'right',
      data: yData
    },
    series: [
      {
        type: 'bar',
        data: seriesData,
        itemStyle: {
          color: appStore.semanticColor.bg['brand-1']
        },
        label: {
          show: true,
          formatter: '{b}',
          position: 'right',
          color: appStore.semanticColor.text['500'],
          ...echartsFont('text-caption-1')
        }
      }
    ]
  } as unknown as EChartsOption
})
</script>

<template>
  <Card :title="`${$t('alerts.realTimeHolding')}(TOP10)`" icon="TradingPlatform" chart>
    <template #actions>
      <t-select v-model="type" style="width: 88px;" :options="typeOptions" :placeholder="$t('common.select')" />
    </template>
    <Echarts :option />
  </Card>
</template>

<style scoped lang="less">
.card {
  padding-left: 0;

  :deep(.card_header) {
    padding-left: 16px;
  }
}
</style>
