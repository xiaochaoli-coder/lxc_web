<script setup lang="ts">
import type { Time } from '@/components/TimeSelectPopup'
import { api_getTradePageTime } from '@valulu/api/trade'
import CollapseItem from '../CollapseItem/collapse.vue'
import FreeFilterItem from './FreeFilterItem.vue'
import {
  circulationRateOptions,
  costChangeOptions,
  deviationOptions,
  inflowOptions,
  marketOptions,
  percentChangeOptions,
  priceOptions,
  volumeOptions
} from './options'

const props = withDefaults(
  defineProps<{
    filterData?: any
    readonly?: boolean
  }>(),
  {
    filterData: () => ({}),
    readonly: false
  }
)

const emit = defineEmits<{
  change: [data: any]
}>()

const localFilterData = ref({ ...props.filterData })

const isUpdatingFromProps = ref(false)

watch(
  () => props.filterData,
  newVal => {
    isUpdatingFromProps.value = true
    localFilterData.value = { ...newVal }
    nextTick(() => {
      isUpdatingFromProps.value = false
    })
  },
  { deep: true }
)

watch(
  localFilterData,
  newVal => {
    if (!isUpdatingFromProps.value) {
      emit('change', newVal)
    }
  },
  { deep: true }
)

const percentChangeTimeList: { time: Time, value: string }[] = [
  { time: 'H1', value: 'percentChange1h' },
  { time: 'H24', value: 'percentChange24h' },
  { time: 'D7', value: 'percentChange7d' },
  { time: 'D30', value: 'percentChange30d' },
  { time: 'D60', value: 'percentChange60d' },
  { time: 'D90', value: 'percentChange90d' }
]

function getResult(
  startValue: number | string | null | undefined,
  endValue: number | string | null | undefined,
  unit = '',
  unitPosition: 'prefix' | 'suffix' = 'prefix'
): string {
  const formatValue = (value: number | string) => {
    return unitPosition === 'prefix' ? `${unit}${value}` : `${value}${unit}`
  }

  if (!startValue && !endValue) {
    return ''
  }

  if (startValue && !endValue) {
    return `> ${formatValue(startValue)}`
  }

  if (!startValue && endValue) {
    return `< ${formatValue(endValue)}`
  }

  if (startValue && endValue) {
    return `${formatValue(startValue)} ${$t('common.to')} ${formatValue(endValue)}`
  }

  return ''
}

const timeList = ref<string[]>([])
const isLoading = ref(true)

async function fetchTradePageTime() {
  try {
    const res = await api_getTradePageTime({ type: 1 })
    timeList.value = res.reverse()
  } catch (error) {
    console.error('获取时间列表失败', error)
  } finally {
    isLoading.value = false
  }
}

const filters = computed(() => [
  {
    title: `${$t('common.marketCap')}`,
    selectKey: '',
    startKey: 'marketCapBegin',
    endKey: 'marketCapEnd',
    selectedOptions: marketOptions,
    getLabel: () => getResult(localFilterData.value.marketCapBegin, localFilterData.value.marketCapEnd, '$', 'prefix')
  },
  {
    title: `${$t('common.tokenPrice')}`,
    selectKey: '',
    startKey: 'priceBegin',
    endKey: 'priceEnd',
    min: 0,
    selectedOptions: priceOptions,
    getLabel: () => getResult(localFilterData.value.priceBegin, localFilterData.value.priceEnd, '$', 'prefix')
  },
  {
    title: `${$t('common.riseAndFall')}`,
    selectKey: 'percentChange',
    startKey: 'percentChangeBegin',
    endKey: 'percentChangeEnd',
    selectedOptions: percentChangeOptions,
    dateOptions: percentChangeTimeList,
    getLabel: () => getResult(localFilterData.value.percentChangeBegin, localFilterData.value.percentChangeEnd, '%', 'suffix')
  },
  {
    title: `${$t('common.holdingCost')}`,
    selectKey: '',
    startKey: 'costBegin',
    endKey: 'costEnd',
    min: 0,
    selectedOptions: priceOptions,
    getLabel: () => getResult(localFilterData.value.costBegin, localFilterData.value.costEnd, '$', 'prefix')
  },
  {
    title: `${$t('common.costChange')}`,
    selectKey: '',
    startKey: 'costChangeBegin',
    endKey: 'costChangeEnd',
    selectedOptions: costChangeOptions,
    getLabel: () => getResult(localFilterData.value.costChangeBegin, localFilterData.value.costChangeEnd, '%', 'suffix')
  },
  {
    title: `${$t('common.deviation')}`,
    selectKey: '',
    startKey: 'deviationBegin',
    endKey: 'deviationEnd',
    selectedOptions: deviationOptions,
    getLabel: () => getResult(localFilterData.value.deviationBegin, localFilterData.value.deviationEnd, '%', 'suffix')
  },
  {
    title: `${$t('common.netInflow')}`,
    selectKey: 'inflow',
    startKey: 'inflowBegin',
    endKey: 'inflowEnd',
    selectedOptions: inflowOptions,
    dateOptions: timeList.value,
    getLabel: () => getResult(localFilterData.value.inflowBegin, localFilterData.value.inflowEnd, '$', 'prefix')
  },
  {
    title: $t('common.volume'),
    selectKey: 'volume',
    startKey: 'volumeBegin',
    endKey: 'volumeEnd',
    min: 0,
    selectedOptions: volumeOptions,
    dateOptions: timeList.value,
    getLabel: () => getResult(localFilterData.value.volumeBegin, localFilterData.value.volumeEnd, '$', 'prefix')
  },
  {
    title: `${$t('common.circulationRate')}`,
    selectKey: '',
    startKey: 'circulationRateBegin',
    endKey: 'circulationRateEnd',
    min: 0,
    max: 100,
    selectedOptions: circulationRateOptions,
    getLabel: () => getResult(localFilterData.value.circulationRateBegin, localFilterData.value.circulationRateEnd, '%', 'suffix')
  }
])

const collapseValue = ref<string[]>(['0'])

onMounted(() => {
  fetchTradePageTime()
})
</script>

<template>
  <view class="free-filter">
    <wd-collapse v-model="collapseValue">
      <CollapseItem v-for="(item, index) in filters" :key="item.title" :title="item.title" :name="String(index)">
        <template #title>
          <view class="flex flex-wrap items-center justify-between gap-16rpx">
            <view class="flex-shrink-0 text-body-3 color-text-950">
              {{ item.title }}
            </view>
            <view class="text-caption-1 color-text-500 flex-1 text-right pr-20rpx line-clamp-1">
              {{ item.getLabel() }}
            </view>
          </view>
        </template>

        <FreeFilterItem
          v-if="timeList.length"
          v-model:selected="localFilterData[item.selectKey]"
          v-model:start="localFilterData[item.startKey]"
          v-model:end="localFilterData[item.endKey]"
          :title="item.title"
          :select-options="item.selectedOptions"
          :date-options="item.dateOptions"
        />
      </CollapseItem>
    </wd-collapse>
  </view>
</template>

<style lang="less" scoped>
// .free-filter {
// }
</style>
