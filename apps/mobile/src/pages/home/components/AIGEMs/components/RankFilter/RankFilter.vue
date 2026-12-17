<script setup lang="ts">
import type { FilterParams } from './useFilter'
import type { Time } from '@/components/TimeSelectPopup'
import { api_getTradePageTime } from '@valulu/api/trade'
import { toRef } from 'vue'
import CollapseItem from '../CollapseItem/collapse.vue'
import RankFilterItem from './RankFilterItem.vue'
import { getDefaultQueryParams } from './useFilter'
import { useRanks } from './useRanks'

const props = withDefaults(
  defineProps<{
    filterData?: FilterParams
    readonly?: boolean
  }>(),
  {
    filterData: () => getDefaultQueryParams(),
    readonly: false
  }
)

const emit = defineEmits(['change'])

const {
  marketRankings,
  fluctuationRankings,
  deviationRankings,
  inflowRankings,
  volumeRankings,
  parseRankingValue,
  formatRankingValue,
  getLabelByValue
} = useRanks()

const filter = toRef(props, 'filterData')

function handleRadioChange(value: any, keys: Array<[string, string]>) {
  const newFilter = { ...filter.value }

  if (!value) {
    keys.forEach(([key]) => {
      newFilter[key] = undefined
    })
  } else {
    const payload = parseRankingValue(value)
    if (payload) {
      keys.forEach(([key, payloadKey]) => {
        if (Object.prototype.hasOwnProperty.call(payload, payloadKey)) {
          newFilter[key] = payload[payloadKey]
        }
      })
    }
  }

  emit('change', newFilter)
}

function handleSelectChange(val: string, key: string) {
  const newFilter = { ...filter.value, [key]: val }
  emit('change', newFilter)
}

const timeList = ref<any[]>([])
const isLoading = ref(true)

async function fetchTradePageTime() {
  try {
    const res = await api_getTradePageTime({ type: 1 })
    timeList.value = res.reverse()
    // .map(v => ({
    //   text: formatTime(v),
    //   value: v
    // }))
  } catch (error) {
    console.error('获取时间列表失败', error)
  } finally {
    isLoading.value = false
  }
}

// 涨跌幅 时间选择
const percentChangeTimeList: { time: Time, value: string }[] = [
  { time: 'H1', value: 'percentChange1h' },
  { time: 'H24', value: 'percentChange24h' },
  { time: 'D7', value: 'percentChange7d' },
  { time: 'D30', value: 'percentChange30d' },
  { time: 'D60', value: 'percentChange60d' },
  { time: 'D90', value: 'percentChange90d' }
]

const filters = [
  {
    title: `${$t('common.marketCap')}`,
    getDateOptions: [],
    rankOptions: marketRankings,
    getSelectValue: () => undefined,
    getRadioValue: () => formatRankingValue(props.filterData.marketCapCount!, props.filterData.marketCapAcs),
    onSelectChange: () => undefined,
    onRadioChange: (val: any) => {
      handleRadioChange(val, [
        ['marketCapCount', 'value'],
        ['marketCapAcs', 'direction']
      ])
    },
    getLabel: getLabelByValue
  },
  {
    title: $t('common.riseAndFall'),
    getDateOptions: percentChangeTimeList,
    rankOptions: fluctuationRankings,
    getSelectValue: () => props.filterData.percentChange,
    getRadioValue: () => formatRankingValue(props.filterData.percentChangeCount!, props.filterData.percentChangeAcs),
    onSelectChange: (val: any) => handleSelectChange(val, 'percentChange'),
    onRadioChange: (val: any) =>
      handleRadioChange(val, [
        ['percentChangeCount', 'value'],
        ['percentChangeAcs', 'direction']
      ]),
    getLabel: getLabelByValue
  },
  {
    title: $t('common.deviation'),
    getDateOptions: [],
    rankOptions: deviationRankings,
    getSelectValue: () => undefined,
    getRadioValue: () =>
      formatRankingValue({
        startVal: props.filterData.deviationBegin,
        endVal: props.filterData.deviationEnd
      }),
    onSelectChange: () => undefined,
    onRadioChange: (val: any) =>
      handleRadioChange(val, [
        ['deviationBegin', 'startVal'],
        ['deviationEnd', 'endVal']
      ]),
    getLabel: getLabelByValue
  },
  {
    title: `${$t('common.netInflow')}`,
    getDateOptions: timeList.value,
    rankOptions: inflowRankings,
    getSelectValue: () => props.filterData.inflow,
    getRadioValue: () => formatRankingValue(props.filterData.inflowCount!, props.filterData.inflowAcs),
    onSelectChange: (val: any) => handleSelectChange(val, 'inflow'),
    onRadioChange: (val: any) =>
      handleRadioChange(val, [
        ['inflowCount', 'value'],
        ['inflowAcs', 'direction']
      ]),
    getLabel: getLabelByValue
  },
  {
    title: `${$t('common.volume')}`,
    getDateOptions: timeList.value,
    rankOptions: volumeRankings,
    getSelectValue: () => props.filterData.volume,
    getRadioValue: () => formatRankingValue(props.filterData.volumeCount!, props.filterData.volumeAcs),
    onSelectChange: (val: any) => handleSelectChange(val, 'volume'),
    onRadioChange: (val: any) =>
      handleRadioChange(val, [
        ['volumeCount', 'value'],
        ['volumeAcs', 'direction']
      ]),
    getLabel: getLabelByValue
  }
]

const collapseValue = ref<string[]>(['0'])

onMounted(() => {
  fetchTradePageTime()
})
</script>

<template>
  <view class="rank-filter">
    <wd-collapse v-model="collapseValue">
      <CollapseItem v-for="(item, index) in filters" :key="item.title" :title="item.title" :name="String(index)">
        <template #title>
          <view class="flex flex-wrap items-center justify-between gap-16rpx">
            <view class="flex-shrink-0 text-body-3 color-text-950">
              {{ item.title }}
            </view>
            <view class="text-caption-1 color-text-500 flex-1 text-right pr-20rpx line-clamp-1">
              {{ item.getLabel(item.rankOptions, item.getRadioValue()!) }}
            </view>
          </view>
        </template>

        <RankFilterItem
          :title="item.title"
          :select-value="item.getSelectValue()"
          :radio-value="item.getRadioValue()"
          :select-options="item.getDateOptions"
          :radio-options="item.rankOptions"
          @select-change="item.onSelectChange"
          @radio-change="item.onRadioChange"
        />
      </CollapseItem>
    </wd-collapse>
  </view>
</template>

<style lang="less" scoped>
// .rank-filter {
// }
</style>
