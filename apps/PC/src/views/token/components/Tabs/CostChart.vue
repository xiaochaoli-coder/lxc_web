<script setup lang="ts">
import type { ECharts } from 'echarts'
import type { VIPMaskOption } from '@/components/VIPMask'
import { api_getHoldCost } from '@valulu/api/track'
import { UserRole } from '@valulu/enums'
import { useWatcher } from 'alova/client'
import Color from 'color'
import dayjs from 'dayjs'
import * as echarts from 'echarts'
import { getDataZoomSlider } from '@/components/Echarts/charts'
import VIPMask from '@/components/VIPMask'
import Watermark from '@/components/Watermark'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $b, $t } from '@/utils'
import * as InjectionKeys from '../../injectionKeys'
import CostChartDialog from './CostChartDialog.vue'

const coinInfo = inject(InjectionKeys.coinInfo)

const appStore = useAppStore()
const userStore = useUserStore()

const costChartDialogRef
  = useTemplateRef<typeof CostChartDialog>('costChartDialog')

enum Time {
  ALL,
  Y1,
  M6,
  M3,
  M1
}

const time = ref<Time>([UserRole.ANONYMOUS, UserRole.REGULAR].includes(userStore.userRole) ? Time.Y1 : Time.M3)

const timeOptions = [
  { label: `1${$t('time.M')}`, value: Time.M1 },
  { label: `3${$t('time.M')}`, value: Time.M3 },
  { label: `6${$t('time.M')}`, value: Time.M6 },
  { label: `1${$t('time.Y')}`, value: Time.Y1 },
  { label: $t('common.all'), value: Time.ALL }
]

const dateRange = computed(() => {
  if (time.value === Time.ALL) return

  let begin = dayjs().valueOf()
  const end = dayjs().valueOf()
  if (time.value === Time.M1) {
    begin = dayjs().subtract(1, 'month').valueOf()
  } else if (time.value === Time.M3) {
    begin = dayjs().subtract(3, 'month').valueOf()
  } else if (time.value === Time.M6) {
    begin = dayjs().subtract(6, 'month').valueOf()
  } else if (time.value === Time.Y1) {
    begin = dayjs().subtract(1, 'year').valueOf()
  }

  return {
    begin,
    end
  }
})

const { data } = useWatcher<any>(
  () =>
    api_getHoldCost({
      keyword: coinInfo?.value?.keyword,
      ...dateRange.value
    }),
  [() => coinInfo?.value, dateRange],
  {
    immediate: true,
    middleware: (context, next) => {
      if (!coinInfo?.value) return
      next()
    }
  }
)

const option = ref()

watchEffect(() => {
  if (!data.value) return
  option.value = getChartOption(data.value)
})

function getChartOption(data: {
  holdingPrice: any[]
  price: any[]
  balance: any[]
  escape: any[]
  newcomers: any[]
}) {
  const {
    holdingPrice = [],
    price = [],
    balance = [],
    escape = [],
    newcomers = []
  } = data
  const dateList = holdingPrice.map(item => item.key)
  const holdingList = holdingPrice.map(item => item.val)
  const pricelist = price.map(item => item.val)
  const balanceList = balance.map(item => item.val)

  const markList = []
  for (const [index, value] of holdingPrice.entries()) {
    if (Number(escape[index]?.val) || Number(newcomers[index]?.val)) {
      markList.push({
        coord: [index, value.val],
        value: '!',
        itemStyle: {
          color: Number(escape[index].val)
            ? appStore.semanticColor.state.error['500']
            : appStore.semanticColor.state.success['500']
        }
      })
    }
  }

  return {
    backgroundColor: 'transparent',
    legend: {
      top: '16rpx',
      textStyle: {
        color: appStore.semanticColor.text['950']
      }
    },
    grid: {
      left: 0,
      right: 0,
      top: '60rpx',
      bottom: '80rpx'
    },
    tooltip: {
      trigger: 'axis',
      padding: 16,
      confine: true
    },
    xAxis: {
      type: 'category',
      data: dateList,
      axisLine: {
        show: false,
        onZero: false
      },
      axisLabel: {
        color: appStore.semanticColor.text['950'],
        fontWeight: '400',
        fontSize: 12,
        alignMinLabel: 'left',
        alignMaxLabel: 'right'
      }
    },
    yAxis: [
      {
        type: 'value',
        position: 'right',
        scale: true,
        axisLabel: {
          fontSize: 12,
          color: appStore.semanticColor.text['950'],
          formatter: (value: number) => {
            return $b(value).toFormatKMB()
          }
        },
        splitLine: {
          show: false
        }
      },
      {
        type: 'value',
        position: 'left',
        scale: true,
        axisLabel: {
          fontSize: 12,
          color: appStore.semanticColor.text['950'],
          formatter: (value: number) => {
            return $b(value).toFormatKMB()
          }
        },
        splitLine: {
          show: false
        }
      }
    ],
    series: [
      {
        name: $t('common.price'),
        type: 'line',
        smooth: 0.3,
        yAxisIndex: 0,
        symbol: 'none',
        itemStyle: {
          color: appStore.semanticColor.state.yellow['500']
        },
        data: pricelist,
        tooltip: {
          valueFormatter(value: any) {
            return `$ ${$b(value).toPrice({ ellipsis: false })}`
          }
        },
        lineStyle: {
          width: 1.5
        }
      },
      {
        name: $t('token.averageCost'),
        type: 'line',
        smooth: true,
        yAxisIndex: 0,
        symbol: 'none',
        itemStyle: {
          color: appStore.semanticColor.state['brand-1']['500']
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: Color(appStore.semanticColor.state['brand-1']['500'])
                .alpha(0.6)
                .toString()
            },
            {
              offset: 0.5,
              color: Color(appStore.semanticColor.state['brand-1']['500'])
                .alpha(0.2)
                .toString()
            },
            {
              offset: 1,
              color: Color(appStore.semanticColor.state['brand-1']['500'])
                .alpha(0)
                .toString()
            }
          ])
        },
        data: holdingList,
        tooltip: {
          valueFormatter(value: any) {
            return `$ ${$b(value).toPrice({ ellipsis: false })}`
          }
        },
        lineStyle: {
          width: 2
        },
        markPoint: {
          data: markList,
          symbolSize: 32,
          label: {
            color: appStore.semanticColor.bg['000']
          }
        }
      },
      {
        name: $t('common.holdingsBalance'),
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        symbol: 'none',
        data: balanceList,
        itemStyle: {
          color: appStore.semanticColor.state.teal['500']
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: Color(appStore.semanticColor.state.teal['500'])
                .alpha(0.6)
                .toString()
            },
            {
              offset: 0.5,
              color: Color(appStore.semanticColor.state.teal['500'])
                .alpha(0.2)
                .toString()
            },
            {
              offset: 1,
              color: Color(appStore.semanticColor.state.teal['500'])
                .alpha(0)
                .toString()
            }
          ])
        },
        tooltip: {
          valueFormatter(value: any) {
            return `$ ${$b(value).toPrice({ ellipsis: false })}`
          }
        },
        lineStyle: {
          width: 2
        }
      }
    ],
    dataZoom: [getDataZoomSlider()]
  }
}

function chartInit(instance: ECharts) {
  instance.on('click', (params: any) => {
    if (params.componentType !== 'markPoint') return
    const item = data.value.holdingPrice[params.data.coord[0]]
    costChartDialogRef.value!.open(item.key)
  })
}

const mockPosition = ref<VIPMaskOption['position']>(null)

watch(data, value => {
  mockPosition.value = null
  if ([UserRole.VIP, UserRole.VIP_PRO].includes(userStore.userRole)) return
  if (!value) return
  if (value.price.length) return
  mockPosition.value = {
    top: '0',
    right: '0',
    bottom: '0',
    left: '0'
  }
}, { immediate: true, deep: true })
</script>

<template>
  <div class="h-full flex flex-col">
    <div class="time-select">
      <div
        v-for="item in timeOptions"
        :key="item.value"
        class="time-select-item text-caption-1"
        :class="{ active: time === item.value }"
        @click="time = item.value"
      >
        {{ item.label }}
      </div>
    </div>

    <div class="scroll min-h-360px">
      <VIPMask :position="mockPosition">
        <Watermark class="h-full">
          <v-echarts :option="option" style="height: 100%" @init="chartInit" />
        </Watermark>
      </VIPMask>
    </div>
    <CostChartDialog ref="costChartDialog" />
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.time-select {
  display: flex;
  align-items: center;
  &-item {
    padding: 8px 10px;
    border: solid 1px var(--v-border-200);
    cursor: pointer;
    &:not(:last-child) {
      border-right: none;
    }
    &.active {
      background-color: var(--v-bg-brand-1-light);
      color: var(--v-text-brand-1);
    }
  }
}

.scroll {
  flex: 1;
  overflow-y: auto;
  .scrollbar();

  .vip-mask {
    height: 100%;
  }
}
</style>
