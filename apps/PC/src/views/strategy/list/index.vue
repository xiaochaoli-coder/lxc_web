<script setup lang="ts">
import { api_getStrategyPage } from '@valulu/api/strategy'
import { useElementSize, useIntersectionObserver } from '@vueuse/core'
import { usePagination } from 'alova/client'
import Empty from '@/components/Empty'
import Header from '@/components/Header'
import Page from '@/components/Page'
import Tabs from '@/components/Tabs'
import { useAppStore } from '@/stores/app'
import Card from './components/Card.vue'
import CardSkeleton from './components/CardSkeleton.vue'
import { riskLabelI18nKey } from './riskLabelI18nKey'

const MIN_CARD_WIDTH = 436
const GAP = 16
const PAGE_SIZE = 30

const containerRef = useTemplateRef<HTMLDivElement>('containerRef')
const loadMoreTriggerRef = useTemplateRef<HTMLDivElement>('loadMoreTrigger')
const { width: containerWidth } = useElementSize(containerRef)
const cols = computed(() => {
  const width = containerWidth.value
  if (width <= 0) return 1
  return Math.max(1, Math.floor((width + GAP) / (MIN_CARD_WIDTH + GAP)))
})

const currentRiskLabel = ref('')
const loadFailed = ref(false)
const isReloading = ref(true)
const appStore = useAppStore()

const options = computed(() => {
  return [
    {
      label: $t('common.all'),
      value: ''
    },
    {
      label: $t(riskLabelI18nKey.low),
      value: 'low'
    },
    {
      label: $t(riskLabelI18nKey.medium),
      value: 'medium'
    },
    {
      label: $t(riskLabelI18nKey.high),
      value: 'high'
    }
  ]
})

const paginationRequest = usePagination(
  (page, pageSize) =>
    api_getStrategyPage({
      pageNum: page,
      pageSize,
      riskLabel: currentRiskLabel.value
    }),
  {
    initialData: {
      records: [],
      total: 0,
      size: PAGE_SIZE,
      current: 1,
      pages: 0
    },
    initialPageSize: PAGE_SIZE,
    append: true,
    preloadPreviousPage: false,
    preloadNextPage: false,
    data: response => response.records,
    total: response => response.total
  }
)

const {
  data: strategies,
  loading,
  error,
  page,
  isLastPage,
  reload
} = paginationRequest

useIntersectionObserver(loadMoreTriggerRef, ([entry]) => {
  if (!entry?.isIntersecting) return
  loadNextPage()
})

paginationRequest
  .onSuccess(() => {
    loadFailed.value = false
  })
  .onError(() => {
    if (isReloading.value || strategies.value.length === 0) {
      loadFailed.value = true
    }
  })
  .onComplete(() => {
    isReloading.value = false
  })

const skeletonCount = computed(() => cols.value * 2)
const gridStyle = computed(() => ({
  gridTemplateColumns: `repeat(${cols.value}, minmax(0, 1fr))`
}))

function loadStrategies() {
  isReloading.value = true
  loadFailed.value = false
  reload().catch(() => {})
}

function loadNextPage() {
  if (
    strategies.value.length === 0
    || loading.value
    || error.value
    || isReloading.value
    || isLastPage.value
  ) {
    return
  }

  page.value += 1
}

function onFilter() {
  loadStrategies()
}

watch(
  () => appStore.locale,
  () => {
    loadStrategies()
  }
)
</script>

<template>
  <Page>
    <Header :title="$t('strategy.marketplaceTitle')" />
    <div ref="containerRef">
      <div class="mt-8px text-caption-1 color-text-500">
        {{ $t("strategy.marketplaceDescriptionPrefix") }}
        <a href="https://t.me/valuescan_cyylk66" target="_blank" style="text-decoration: none;">
          {{ $t("common.contactUs") }}
        </a>
        {{ $t("strategy.marketplaceDescriptionSuffix") }}
      </div>

      <Tabs
        v-model="currentRiskLabel"
        class="mt-16px"
        :options
        :disabled="loading"
        @update:model-value="onFilter"
      />

      <div
        v-if="isReloading"
        class="mt-16px grid gap-[12px] flex-1 min-h-0 overflow-hidden"
        :style="gridStyle"
        aria-busy="true"
        :aria-label="$t('strategy.listLoading')"
      >
        <CardSkeleton v-for="item in skeletonCount" :key="item" />
      </div>

      <div v-else-if="strategies.length && !loadFailed">
        <div
          class="mt-16px grid gap-[12px] flex-1 min-h-0 overflow-hidden"
          :style="gridStyle"
          :aria-busy="loading"
        >
          <Card v-for="strategy in strategies" :key="strategy.id" :strategy />
          <CardSkeleton
            v-for="item in loading ? cols : 0"
            :key="`load-more-${item}`"
          />
        </div>

        <div ref="loadMoreTrigger" class="h-1px" aria-hidden="true" />

        <t-divider v-if="isLastPage || error" class="mt-16px">
          <span class="text-caption-2 color-text-300">
            {{ $t("common.noMoreData") }}
          </span>
        </t-divider>
      </div>

      <Empty
        v-else-if="loadFailed"
        class="mt-16px h-320px"
        :tip="$t('strategy.loadFailed')"
      />

      <Empty v-else class="mt-16px h-320px" />
    </div>
  </Page>
</template>

<style scoped lang="less"></style>
