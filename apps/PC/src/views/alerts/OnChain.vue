<script setup lang="ts">
import type { PageInfo } from 'tdesign-vue-next/esm'
import { api_page } from '@valulu/api/track'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import CoinImage from '@/components/CoinImage'
import { Message, Tags } from '@/components/OnChainMessage'
import Share from '@/components/Share'
import { SkeletonCircle, SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
import SvgIcon from '@/components/SvgIcon'
import TokenSelect from '@/components/TokenSelect'
import Watermark from '@/components/Watermark'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics/alovaTrack'
import Assets from './components/Assets.vue'
import RealTimeHolding from './components/RealTimeHolding.vue'
import TimeAgo from './components/TimeAgo.vue'

const queryParams = reactive<{
  type: number
  keyword?: string
}>({
  type: 0,
  keyword: void 0
})

const {
  loading,
  data,
  page,
  pageSize,
  pageCount,
  total,
  send,
  reload
} = usePagination((page, pageSize) => api_page({
  page,
  pageSize,
  ...queryParams
}), {
  initialData: {
    total: 0,
    data: []
  },
  initialPageSize: 20,
  data: (response: any) => response.list
}).onSuccess(trackAlovaHook)

watch(queryParams, reload, {
  deep: true
})

const typeOptions = computed(() => [
  {
    label: $t('common.all'),
    value: 0
  },
  {
    label: $t('common.withdraw'),
    value: 1
  },
  {
    label: $t('common.deposit'),
    value: 2
  }
])

function onPaginationChange(pageInfo: PageInfo) {
  pageSize.value = pageInfo.pageSize
  loading.value = true
}

const appStore = useAppStore()

const id = useId()

function getDescription(messageId: string) {
  return function () {
    const dom = document.querySelector(`#on-chain-${id}-${messageId} .title`) as HTMLDivElement
    return dom.textContent || ''
  }
}

const router = useRouter()

function handleToDetail(data: any) {
  router.push({
    name: 'Alerts-OnChain-detail',
    query: {
      id: data.id
    }
  })
}
</script>

<template>
  <div class="on-chain">
    <div class="container">
      <div class="flex flex-items-center flex-justify-between gap-32px">
        <t-select v-model="queryParams.type" :options="typeOptions" class="w-180px!" :placeholder="$t('common.select')" />
        <TokenSelect v-model="queryParams.keyword" style="max-width: 320px;" />
      </div>
      <div class="mt-16px">
        <template v-if="loading">
          <div v-for="item in pageSize" :key="item">
            <div class="flex items-center gap-8px">
              <SkeletonCircle size="36" />
              <div>
                <SkeletonText class="w-44px" font="text-body-3b" />
                <SkeletonText font="text-caption-2" />
              </div>
            </div>
            <SkeletonText class="mt-16px" font="text-body-3b" />
            <SkeletonParagraph class="mt-4px" font="text-caption-1" row="2" />
            <SkeletonText class="mt-4px w-140px" font="text-caption-1" />
            <SkeletonText class="mt-8px mb-16px w-48px" font="text-caption-1" />
          </div>
        </template>
        <template v-else>
          <Watermark repeat>
            <div v-for="item in data" :key="item.id">
              <div class="cursor-pointer" @click="handleToDetail(item)">
                <div class="flex items-center gap-8px">
                  <CoinImage :src="item.coinInfo.icon" size="36" />
                  <div>
                    <div class="text-body-3b color-text-950">
                      {{ item.fromExchangeName ? $t('common.withdraw') : $t('common.deposit') }}
                    </div>
                    <TimeAgo class="text-caption-2 color-text-500" :time="item.blockTime" />
                  </div>
                </div>
                <Message :data="item" />
                <Tags class="mt-4px" :data="item" />
              </div>
              <div class="mt-8px mb-16px flex flex-items-center flex-justify-between">
                <Share :description="getDescription(item.id)">
                  <template #activator="{ props: activatorProps }">
                    <div class="flex flex-items-center cursor-pointer" v-bind="activatorProps">
                      <SvgIcon :color="appStore.semanticColor.icon['500']" icon="ForwardEmail" size="16" />
                      <div class="text-caption-2 color-text-500">
                        {{ $t('common.share') }}
                      </div>
                    </div>
                  </template>
                  <Message
                    :id="`on-chain-${id}-${item.id}`"
                    :data="item"
                  />
                  <t-divider style="margin: 16px 0" />
                  <Tags :data="item" />
                  <div class="mt-16px text-caption-1 color-text-500">
                    {{ dayjs(item.blockTime).format('YYYY-MM-DD HH:mm:ss') }}
                  </div>
                  <div class="mt-16px flex flex-items-center gap-4px">
                    <SvgIcon
                      icon="OnChain"
                      size="20"
                      :color="appStore.semanticColor.icon['950']"
                    />
                    <div class="text-caption-1b color-text-950">
                      {{ $t('route.OnChain') }}
                    </div>
                  </div>
                </Share>
                <div class="flex flex-items-center gap-4px">
                  <SvgIcon icon="System" size="16" :color="appStore.semanticColor.icon['950']" />
                  <div class="text-caption-2 color-text-500">
                    {{ $t('alerts.autoGenerated') }}
                  </div>
                </div>
              </div>
            </div>
          </Watermark>
        </template>
      </div>
      <t-pagination
        v-if="total"
        v-model="page"
        class="mt-16px"
        :total="total"
        :default-page-size="pageSize"
        show-first-and-last-page-btn
        show-page-size
        show-page-number
        total-content
        show-previous-and-next-btn
        :page-size-options="[10, 20, 50]"
        @change="onPaginationChange"
      />
    </div>
    <div class="overview">
      <RealTimeHolding class="h-424px" />
      <Assets class="mt-24px" />
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.on-chain {
  margin-top: 16px;
  display: flex;
  gap: 24px;

  .container {
    flex: 1;

    :deep(.on-chain-message) {
      .title {
        margin-top: 8px;
        color: var(--v-text-950);
        .text-body-3b();
      }
      .content {
        margin-top: 4px;
        color: var(--v-text-500);
        .text-caption-1();
      }
    }
  }

  .overview {
    width: 376px;
  }
}
</style>
