<script setup lang="tsx">
import type { ExchangeCoinInfo } from '@valulu/api/track'
import type { EChartsOption } from 'echarts'
import type { UniEchartsInst } from 'uni-echarts/shared'
import type { Time } from '@/components/TimeSelectPopup'
import type { VIPMaskOption } from '@/components/VIPMask/types'
import { api_fundTradeHistoryTotal } from '@valulu/api/trade'
import { CapitalFlow, UserRole } from '@valulu/enums'
import { useWatcher } from 'alova/client'
import dayjs from 'dayjs'
import * as echarts from 'echarts/core'
import { provideEcharts } from 'uni-echarts/shared'
import VIPMask from '@/components/VIPMask'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $b } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics'
import { useTable } from './useTable'
import ViewChange from './ViewChange.vue'

const props = withDefaults(defineProps<{
  type: 'spot' | 'contract'
  coinInfo?: ExchangeCoinInfo
  trackPath?: string
}>(), {
  trackPath: '/Token'
})

const userStore = useUserStore()

provideEcharts(echarts)
const chartRef = useTemplateRef<UniEchartsInst>('chart')

const appStore = useAppStore()

const currentView = ref('chart')

const timeResolution = ref<Time>([UserRole.ANONYMOUS, UserRole.REGULAR].includes(userStore.userRole) ? 'm5' : 'H12')

const TimeResolutions: Time[] = [
  'm5',
  'm15',
  'm30',
  'H1',
  'H2',
  'H4',
  'H8',
  'H12',
  'H24',
  'D2',
  'D3',
  'D5',
  'D7',
  'D10',
  'D15',
  'D30',
  'D40',
  'D50',
  'D60',
  'D90'
]

const dataResolution = ref<Time>('H12')

const DataResolutions: Time[] = ['m5', 'm15', 'm30', 'H1', 'H2', 'H4', 'H6', 'H12', 'H24']

const { data, loading } = useWatcher(
  () => {
    // 兼容后端字段不统一
    const timeParticle = (dataResolution.value === 'H24' ? 'D1' : dataResolution.value)
      .toLocaleLowerCase()
      .replace(/(\D+)(\d+)/g, (match, p1, p2) => `${p2}${p1}`)

    return api_fundTradeHistoryTotal({
      timeParticle,
      limitSize: 100,
      flow: true,
      keyword: props.coinInfo?.keyword,
      type: props.type === 'spot' ? CapitalFlow.SPOT_AGGREGATION : CapitalFlow.FUTURES_AGGREGATION
    })
  },
  [() => props.coinInfo, dataResolution],
  {
    immediate: true,
    initialData: () => [],
    middleware: (context, next) => {
      if (!props.coinInfo?.keyword) return
      next()
    }
  }
).onSuccess(res => {
  trackAlovaHook(res, props.trackPath)
})

watch(data, val => {
  getChatOption()
})

watch(timeResolution, val => {
  if (DataResolutions.includes(val) && dataResolution.value !== val) {
    dataResolution.value = val
  } else if (val.startsWith('D') && dataResolution.value !== 'H24') {
    dataResolution.value = 'H24'
  } else {
    getChatOption()
  }
})

const barName = $t('token.fundAccumulation')
const lineNmae = $t('common.price')

const green = appStore.semanticColor.state.success['500']
const red = appStore.semanticColor.state.error['500']

const option = ref<EChartsOption>()

function getChatOption() {
  if (!data.value) return
  const sortedData = [...data.value].sort((a, b) => dayjs(a.date).valueOf() - dayjs(b.date).valueOf())

  const xData = sortedData.map(item => dayjs(item.date).format('MM/DD HH:mm:ss'))
  const barData = sortedData.map(item => item.timeParticleData[timeResolution.value])
  const lineData = sortedData.map(item => item.coinPrice)

  option.value = {
    backgroundColor: 'transparent',
    grid: {
      left: 0,
      right: 0,
      top: '60rpx',
      bottom: '80rpx'
    },
    legend: {
      top: '8rpx',
      itemWidth: 30,
      itemHeight: 3,
      textStyle: {
        rich: {
          green: {
            width: 15,
            height: 3,
            backgroundColor: green
          },
          red: {
            width: 15,
            height: 3,
            backgroundColor: red
          }
        }
      },
      formatter(name) {
        if (name === barName) {
          return `{green| }{red| } ${name}`
        }
        return `${name}`
      },
      data: [
        {
          name: barName,
          itemStyle: {
            opacity: 0
          }
        },
        {
          name: lineNmae
        }
      ]
    },
    tooltip: {
      trigger: 'axis',
      formatter(params: any) {
        const index = params[0].dataIndex
        const arr = [dayjs(sortedData[index].date).format('YYYY/MM/DD HH:mm:ss')]
        arr.push(`${barName}: ${$b(barData[index]).toFormatKMB()}`)
        arr.push(`${lineNmae}: ${$b(lineData[index]).toPrice()}`)
        return arr.join('\n')
      }
    },
    xAxis: {
      type: 'category',
      axisLine: {
        show: false
      },
      axisLabel: {
        color: appStore.semanticColor.text['400'],
        fontWeight: 400,
        fontSize: 10,
        alignMinLabel: 'left',
        alignMaxLabel: 'right'
      },
      data: xData
    },
    yAxis: [
      {
        type: 'value',
        name: barName,
        axisLabel: {
          inside: true,
          fontSize: 10,
          color: appStore.semanticColor.text['400'],
          formatter(value: any) {
            return $b(value).toFormatKMB()
          }
        },
        nameTextStyle: {
          align: 'left',
          fontSize: 10,
          color: appStore.semanticColor.text['400']
        },
        splitLine: {
          show: false
        },
        minInterval: 0.0001,
        z: 10
      },
      {
        type: 'value',
        name: lineNmae,
        axisLabel: {
          inside: true,
          fontSize: 10,
          color: appStore.semanticColor.text['400']
        },
        nameTextStyle: {
          align: 'right',
          fontSize: 10,
          color: appStore.semanticColor.text['400']
        },
        splitLine: {
          show: false
        },
        minInterval: 0.0001,
        scale: true,
        z: 10
      }
    ],
    series: [
      {
        name: barName,
        type: 'bar',
        itemStyle: {
          color: green,
          opacity: 1
        },
        yAxisIndex: 0,
        data: barData
      },
      {
        name: $t('common.price'),
        type: 'line',
        itemStyle: {
          color: appStore.semanticColor.state.yellow['500'],
          opacity: 1
        },
        symbolSize: 10,
        showSymbol: false,
        yAxisIndex: 1,
        data: lineData
      }
    ],
    visualMap: [
      {
        show: false,
        dimension: 1,
        seriesIndex: [0],
        pieces: [
          { lte: 0, color: red },
          { gt: Number.MIN_VALUE, color: green }
        ]
      }
    ],
    dataZoom: [
      {
        type: 'inside',
        start: ((lineData.length - 30) / lineData.length) * 100,
        end: 100
      }
    ]
  }
}

function onLegendSelectChanged(params: any) {
  const instance = chartRef.value?.getInstance()

  if (!instance) return

  const inactiveColor = instance?.getOption().legend[0]?.inactiveColor
  instance.setOption({
    legend: {
      textStyle: {
        rich: {
          green: {
            backgroundColor: params.selected[barName] ? appStore.semanticColor.state.success['500'] : inactiveColor
          },
          red: {
            backgroundColor: params.selected[barName] ? appStore.semanticColor.state.error['500'] : inactiveColor
          }
        }
      }
    }
  })
}

const { columns, data: tableData } = useTable(data, TimeResolutions)

const mockPosition = computed<VIPMaskOption['position']>(() => {
  if ([UserRole.VIP, UserRole.VIP_PRO].includes(userStore.userRole)) return null
  if (loading.value) return null
  if (~data.value.findIndex((v: any) => v.timeParticleData[timeResolution.value])) return null
  return {
    top: '0',
    right: '0',
    bottom: '0',
    left: '0'
  }
})

const VIPMaskProps = reactive<VIPMaskOption>({
  position: null,
  opacity: 64
})

const mockNumber = computed(() => {
  switch (userStore.userRole) {
    case UserRole.VIP_PRO:
    case UserRole.VIP:
      return 0
    case UserRole.ANONYMOUS:
    case UserRole.REGULAR:
      return columns.value.length - 4
    default:
      return columns.value.length - 1
  }
})

watch([() => columns, mockNumber, loading], async () => {
  VIPMaskProps.position = null
  if (loading.value) return
  await nextTick()
  if (!mockNumber.value) return
  VIPMaskProps.position = {
    top: '0',
    right: '0',
    bottom: '0',
    width: `${200 * mockNumber.value}rpx`
  }
}, { immediate: true })
</script>

<template>
  <view class="fund-history">
    <view class="flex items-center justify-between m-b-28rpx">
      <view class="flex items-center gap-16rpx">
        <view v-if="currentView === 'chart'" class="flex items-center gap-16rpx text-caption-1">
          <v-time-select-popup v-model="timeResolution" :options="TimeResolutions">
            <template #activator="{ props: activatorProps, option }">
              <view class="p-12rpx flex items-center gap-8rpx" style="border: 2rpx solid var(--v-border-200)" v-bind="activatorProps">
                <view class="w-100rpx color-text-950">
                  {{ option?.label || $t('message.timePeriod') }}
                </view>
                <v-svg-icon icon="TaillessLineArrowDown1" size="40rpx" :color="appStore.semanticColor.icon['300']" />
              </view>
            </template>
          </v-time-select-popup>
        </view>
        <view class="flex items-center gap-16rpx text-caption-1">
          <v-time-select-popup v-model="dataResolution" :options="DataResolutions" :title="$t('message.dataDensity')">
            <template #activator="{ props: activatorProps, option }">
              <view class="p-12rpx flex items-center gap-8rpx" style="border: 2rpx solid var(--v-border-200)" v-bind="activatorProps">
                <view class="w-100rpx color-text-950">
                  {{ option?.label || $t('message.dataDensity') }}
                </view>
                <v-svg-icon icon="TaillessLineArrowDown1" size="40rpx" :color="appStore.semanticColor.icon['300']" />
              </view>
            </template>
          </v-time-select-popup>
        </view>
      </view>
      <ViewChange v-model="currentView" />
    </view>

    <VIPMask v-if="currentView === 'chart'" :position="mockPosition">
      <v-Echarts
        ref="chart"
        style="height: 680rpx"
        :option="option"
        autoresize
        @legendselectchanged="onLegendSelectChanged"
      />
    </VIPMask>

    <v-table
      v-else
      :data="tableData"
      :columns
      :loading
      :pagination="false"
      :VIPMaskProps="VIPMaskProps"
      class="custom-table"
      data-key="date"
    />
  </view>
</template>

<style scoped lang="scss">
.fund-history {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.custom-table {
  flex: 1;
  overflow: hidden;

  :deep(.base-table_body_tr_td) {
    padding: 1rpx !important;
  }
}
</style>
