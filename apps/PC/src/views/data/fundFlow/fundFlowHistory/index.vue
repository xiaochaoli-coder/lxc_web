<script lang="tsx" setup>
import type { Time } from '@/components/TimeSelect'
import type { VIPMaskOption } from '@/components/VIPMask'
import { guideFundFlowHistory } from '@valulu/guide'
import { useWindowSize } from '@vueuse/core'
import { useId } from 'vue'
import Header from '@/components/Header'
import HistoryChart from '@/components/HistoryChart/index.vue'
import Page from '@/components/Page'
import SvgIcon from '@/components/SvgIcon'
import TimeSelect from '@/components/TimeSelect'
import ToggleButton from '@/components/ToggleButton'
import TokenSelect from '@/components/TokenSelect'
import { FadeTransition } from '@/components/Transition'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'
import { ShowType, useHistory } from '../useHistory'

const {
  typeOptions,
  type,
  time,
  timeOptions,
  vsTokenId,
  currentCoin,
  data,
  tableData,
  loading,
  columns,
  showTypeOptions,
  showType,
  timeParticle,
  tagList,
  chartTypeOptions,
  chartType,
  mockNumber,
  onEmptyToken
} = useHistory(true)

const LayoutDialog = defineAsyncComponent(() => import('@/views/data/fundFlow/components/LayoutDialog.vue'))
const layoutDialogRef = useTemplateRef<InstanceType<typeof LayoutDialog>>('layoutDialog')

function handleLayoutDialog() {
  layoutDialogRef.value?.open([...tagList.value])
}

function onLayoutChange(list: Array<Time>) {
  tagList.value = list
  if (list.includes(timeParticle.value)) return
  timeParticle.value = list[0]
}

const timeFilter = {
  target: 'D90'
}

const id = useId()
const VIPMaskProps = reactive<VIPMaskOption>({
  position: null,
  opacity: 64
})

const { width } = useWindowSize()

watch([tagList, mockNumber, width, loading], async () => {
  VIPMaskProps.position = null
  if (loading.value || !tableData.value.length) return
  await nextTick()
  if (!mockNumber.value) return
  const getWidth = (key: string) => {
    const th = document.querySelector(`#${id} [data-colkey="${key}"]`)
    if (!th) return 0
    const rect = th.getBoundingClientRect()
    return rect.width
  }
  VIPMaskProps.position = {
    top: '0',
    right: '0',
    bottom: '0',
    left: `${['date', 'm5', 'm15', 'm30'].map(getWidth).reduce((a, b) => a + b, 0)}px`
  }
}, { immediate: true })

const tokenSelectQueryParams = computed(() => ({
  isBinance: true,
  hasBinanceType: true,
  tradeType: type.value
}))

const appStore = useAppStore()
</script>

<template>
  <Page :id="id" max-width="100%">
    <Header :guide="guideFundFlowHistory" />
    <div class="mt-16px flex flex-items-center flex-justify-between">
      <span class="text-body-3 color-text-600">
        <a :href="`/token?keyword=${currentCoin?.vsTokenId}`" class="text-body-3b decoration-none color-text-brand-1">{{ currentCoin?.symbol }} </a>
        {{ $t('fund.netInflowStatisticHistory') }} ($)
      </span>
      <div class="flex flex-items-center gap-16px">
        <TokenSelect
          v-model="vsTokenId"
          :query-params="tokenSelectQueryParams"
          :clearable="false"
          init-on-first-load
          @change="coin => (currentCoin = coin)"
          @empty="onEmptyToken"
        />
        <ToggleButton v-model="type" :options="typeOptions" />
        <SvgIcon :color="appStore.semanticColor.icon['950']" class="cursor-pointer" icon="TimeSet3" size="28" @click="handleLayoutDialog" />
        <t-select v-model="time" :options="timeOptions" style="width: 96px" :placeholder="$t('common.select')" />
        <ToggleButton v-model="showType" :options="showTypeOptions" />
      </div>
    </div>
    <div v-if="showType === ShowType.CHART" class="mt-16px flex flex-items-center flex-justify-between">
      <TimeSelect v-model="timeParticle" :options="tagList" />
      <ToggleButton v-model="chartType" :options="chartTypeOptions" />
    </div>
    <FadeTransition>
      <v-table
        v-if="showType === ShowType.TABLE"
        :columns="columns"
        :data="tableData"
        :loading
        :pagination="false"
        :water-mark="!mockNumber"
        water-mark-repeat
        :VIPMaskProps="VIPMaskProps"
        class="mt-16px custom-table"
        data-key="date"
      />
      <HistoryChart v-if="showType === ShowType.CHART" :data="data" :loading="loading" :time-particle="timeParticle" :chart-type="chartType" flow class="mt-16px h-650px" />
    </FadeTransition>
    <LayoutDialog ref="layoutDialog" :time-filter="timeFilter" @change="onLayoutChange" />
  </Page>
</template>

<style lang="less" scoped>

</style>
