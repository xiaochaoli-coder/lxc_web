<script setup lang="ts">
import { guideChartOperation } from '@valulu/guide'
import HistoryChart from '@/components/HistoryChart/index.vue'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { useHistoryChart } from './useHistoryChart'

const {
  typeOptions,
  type,
  time,
  timeOptions,
  dataTime,
  dataTimeOptions,
  data,
  loading
} = useHistoryChart(false)

const GuideDialog = defineAsyncComponent(() => import('@/components/Guide').then(module => module.GuideDialog))
const guideDialogRef = useTemplateRef<InstanceType<typeof GuideDialog>>('guideDialog')

function handleGuide() {
  guideDialogRef.value?.open(guideChartOperation)
}

const appStore = useAppStore()
</script>

<template>
  <div class="h-full flex flex-col">
    <div class="mb-16px flex items-center justify-between">
      <v-time-select v-model="time" :options="timeOptions" />
      <div class="flex gap-16px items-center">
        <v-toggle-button v-model="type" :options="typeOptions" />
        <t-select
          v-model="dataTime"
          :options="dataTimeOptions"
          class="w-120px!"
          :placeholder="$t('common.select')"
        />
      </div>
    </div>

    <div class="scroll">
      <HistoryChart :time-particle="time" :data="data" :loading="loading" :flow="false" />
    </div>
    <div class="flex">
      <span class="text-caption-2 color-text-600">{{ $t('fundFlow.operationTip') }}</span>
      <SvgIcon
        class="cursor-pointer"
        icon="InformationCircle"
        size="16"
        :color="appStore.semanticColor.icon['950']"
        @click="handleGuide"
      />
    </div>
    <GuideDialog ref="guideDialog" />
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.scroll {
  flex: 1;
  overflow-y: auto;
  .scrollbar();
}
</style>
