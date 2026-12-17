<script setup lang="ts">
import type { StrategyPageSummary } from '@valulu/api/strategy'
import { api_getStrategyPage } from '@valulu/api/strategy'
import { usePagination } from 'alova/client'
import Pagination from '@/components/Pagination'
import { SkeletonText } from '@/components/Skeleton'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import { px2rpx } from '@/utils/mobile'
import Navbar from '../Navbar.vue'
import Card from './components/Card.vue'
import RiskFilterTabs from './components/RiskFilterTabs.vue'
import { riskLabelI18nKey } from './riskLabelI18nKey'

const navbarHeight = ref(0)
const router = useRouter()
const appStore = useAppStore()
const currentRiskLabel = ref('')
const currentStrategyHighlight = ref(0)
const strategyHighlights = computed(() => [
  {
    image: '/static/images/strategy/strategy1.png',
    imageClass: 'flex-[0_0_124rpx] w-124rpx',
    contentClass: 'flex items-center justify-between gap-36rpx',
    content: $t('strategy.marketplaceHighlight1')
  },
  {
    image: '/static/images/strategy/strategy2.png',
    imageClass: 'flex-[0_0_72rpx] w-72rpx',
    contentClass: 'p-l-44rpx flex items-center justify-between gap-44rpx',
    content: $t('strategy.marketplaceHighlight2Prefix'),
    linkContent: $t('strategy.marketplaceContact'),
    contentSuffix: $t('strategy.marketplaceHighlight2Suffix')
  }
])
const paginationRef
  = useTemplateRef<InstanceType<typeof Pagination>>('pagination')

function onNavbarLoad(e: UniNamespace.NodeInfo) {
  navbarHeight.value = px2rpx(e.height!)
}

const styles = computed(() => ({
  paddingTop: `${navbarHeight.value}rpx`
}))

const options = computed(() => [
  { label: $t('common.all'), value: '' },
  { label: $t(riskLabelI18nKey.low), value: 'low' },
  { label: $t(riskLabelI18nKey.medium), value: 'medium' },
  { label: $t(riskLabelI18nKey.high), value: 'high' }
])

const { loading, data, page, pageSize, total, reload } = usePagination(
  (pageNum, pageSize) =>
    api_getStrategyPage({
      pageNum,
      pageSize,
      riskLabel: currentRiskLabel.value
    }),
  {
    initialData: { records: [], total: 0, size: 10, current: 1, pages: 0 },
    data: response => response.records
  }
)

watch(
  () => appStore.locale,
  () => {
    paginationRef.value?.reload()
  }
)

async function onFilter() {
  await nextTick()
  paginationRef.value?.reload()
}

function openDetail(strategy: StrategyPageSummary) {
  router.push({
    path: '/pages/strategyDetail/index',
    query: { strategyId: strategy.id }
  })
}

function openContact() {
  router.push('/pages/about/contact/index')
}
</script>

<template>
  <view class="strategy" :style="styles">
    <Navbar :search="false" @load="onNavbarLoad">
      <view class="text-body-3b text-center">
        {{ $t("strategy.marketplaceTitle") }}
      </view>
    </Navbar>

    <view class="px-36rpx b-b-2rpx b-t-2rpx b-b-solid b-t-solid b-border-200">
      <wd-swiper
        v-model:current="currentStrategyHighlight"
        :list="strategyHighlights"
        :indicator="false"
        autoplay
        height="152rpx"
      >
        <template #default="{ item }">
          <view class="px-16rpx py-36rpx flex items-end justify-between gap-20rpx">
            <view :class="item.contentClass">
              <image :src="item.image" :class="item.imageClass" mode="widthFix" />
              <view class="text-caption-1 color-text-950">
                {{ item.content }}
                <text
                  v-if="item.linkContent"
                  class="color-text-brand-1 cursor-pointer"
                  @click.stop="openContact"
                >
                  {{ item.linkContent }}
                </text>
                {{ item.contentSuffix }}
              </view>
            </view>
            <view class="flex-none text-caption-2">
              {{ currentStrategyHighlight + 1 }}/{{ strategyHighlights.length }}
            </view>
          </view>
        </template>
      </wd-swiper>
    </view>

    <view class="strategy-list">
      <view class="strategy-list__filters">
        <RiskFilterTabs
          v-model="currentRiskLabel"
          :options
          @update:model-value="onFilter"
        />
      </view>

      <Pagination
        ref="pagination"
        v-model:page="page"
        v-model:page-size="pageSize"
        class="strategy-list__paging"
        :data="data"
        :loading="loading"
        :total="Number(total)"
        data-key="id"
        :show-empty="true"
        @reload="reload"
      >
        <template #default="{ data: renderedData }">
          <view class="strategy-list__cards">
            <Card
              v-for="strategy in renderedData"
              :key="strategy.id"
              :strategy="strategy"
              @click="openDetail(strategy)"
            />
          </view>
        </template>

        <template #loading>
          <view class="strategy-list__cards">
            <view
              v-for="index in 3"
              :key="index"
              class="strategy-card-skeleton"
            >
              <SkeletonText class="w-420rpx" font="text-body-2b" />
              <SkeletonText class="mt-16rpx" font="text-body-3" />
              <SkeletonText class="mt-8rpx w-560rpx" font="text-body-3" />
              <view class="mt-32rpx h-128rpx bg-bg-50" />
              <view class="mt-24rpx grid grid-cols-2 gap-32rpx">
                <SkeletonText font="text-caption-1" />
                <SkeletonText font="text-caption-1" />
              </view>
            </view>
          </view>
        </template>

        <template #empty>
          <view class="strategy-list__empty">
            <v-empty />
          </view>
        </template>
      </Pagination>
    </view>
  </view>
</template>

<style scoped lang="less">
.strategy {
  height: calc(100vh - var(--tabbar-height));
  display: flex;
  flex-direction: column;
}
.strategy-list {
  margin-top: 32rpx;
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}
.strategy-list__filters {
  flex: none;
  padding: 0 32rpx;
}
.strategy-list__paging {
  flex: 1;
  min-height: 0;
}
.strategy-list__cards {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
  padding: 32rpx;
}
.strategy-card-skeleton {
  padding: 32rpx;
  border: 1px solid var(--v-border-200);
}
.strategy-list__empty {
  min-height: 400rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
</style>
