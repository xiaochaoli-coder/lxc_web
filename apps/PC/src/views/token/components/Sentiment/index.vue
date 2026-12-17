<script setup lang="ts">
import { api_getAiCoinSummarize } from '@valulu/api/ai'
import { useWatcher } from 'alova/client'
import { NativeSvgIcon } from '@/components/SvgIcon'
import * as InjectionKeys from '../../injectionKeys'
import List from './List.vue'
import Progress from './Progress.vue'

const coinInfo = inject(InjectionKeys.coinInfo)

const { loading, data } = useWatcher(
  () => api_getAiCoinSummarize(coinInfo!.value!.keyword),
  [() => coinInfo?.value],
  {
    middleware: (context, next) => {
      if (!coinInfo?.value?.keyword) return
      next()
    },
    immediate: true
  }
)

const tabs = computed(() => [
  {
    type: 'bullish',
    name: $t('signal.long'),
    list: data.value?.bullishContents || []
  },
  {
    type: 'neutral',
    name: $t('signal.neutral2'),
    list: data.value?.neutralContents || []
  },
  {
    type: 'bearish',
    name: $t('signal.short'),
    list: data.value?.bearishContents || []
  }
])

const activeTab = ref('bullish')
</script>

<template>
  <v-card>
    <template #title>
      <div
        class="w-100% flex justify-between items-center text-body-3b gap-4px"
      >
        {{ $t("signal.publicSentiment") }}

        <t-tooltip
          :content="$t('signal.publicSentimentTip')"
          placement="top"
          :show-arrow="false"
        >
          <NativeSvgIcon class="cursor-pointer" icon="InformationCircle" :size="16" />
        </t-tooltip>
      </div>
    </template>
    <div v-if="data" class="flex-1 flex flex-col min-h-0">
      <Progress
        :bullish-ratio="data.bullishRatio"
        :bullish-ratio-chance="data.bullishRatioChance"
        :neutral-ratio="data.neutralRatio"
        :neutral-ratio-chance="data.neutralRatioChance"
        :bearish-ratio="data.bearishRatio"
        :bearish-ratio-chance="data.bearishRatioChance"
      />

      <div class="m-y-16px flex items-center gap-8px">
        <t-button
          v-for="item in tabs"
          :key="item.type"
          class="mr-12px cursor-pointer"
          size="small"
          :variant="activeTab === item.type ? 'base' : 'outline'"
          @click="activeTab = item.type"
        >
          {{ item.name }}
        </t-button>
      </div>

      <List
        :data="tabs.find((item) => item.type === activeTab)!.list || []"
        :loading="loading"
      />
    </div>

    <div v-else class="flex-1 flex items-center justify-center">
      <t-empty />
    </div>
  </v-card>
</template>

<style scoped lang="less"></style>
