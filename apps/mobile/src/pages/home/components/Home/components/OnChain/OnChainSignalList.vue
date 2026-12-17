<script setup lang="ts">
import { api_page } from '@valulu/api/track'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import { Message, Tags } from '@/components/OnChainMessage'
import Pagination from '@/components/Pagination'
import { SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
import Tag from '@/components/Tag'
import TokenPopup from '@/components/TokenPopup'
import { useAppStore } from '@/stores/app'
import { trackAlovaHook } from '@/utils/analytics'

interface Props {
  type?: number
}

const props = withDefaults(defineProps<Props>(), {
  type: 0
})

const appStore = useAppStore()

const queryParams = reactive<{
  keyword?: string
  type?: number
}>({
  keyword: void 0,
  type: props.type
})

const order = [{ column: 'blockTime', asc: false }]

const { loading, data, page, pageSize, total, reload } = usePagination(
  (page, pageSize) =>
    api_page({
      page,
      pageSize,
      order,
      ...queryParams
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    data: (response: any) => response.list
  }
).onSuccess(res => {
  trackAlovaHook(res, '/Home/OnChain')
})

const router = useRouter()

function handleDetail(data: any) {
  router.push({
    path: '/pages/signal/detail',
    query: {
      id: data.id
    }
  })
}

const paginationRef = useTemplateRef<InstanceType<typeof Pagination>>('pagination')

function onChange() {
  paginationRef.value?.reload()
}

function formatItemTime(time?: number | string) {
  if (!time) return '--:--'
  return dayjs(time).format('HH:mm')
}
</script>

<template>
  <view class="on-chain-signal-list">
    <TokenPopup v-model="queryParams.keyword" @change="onChange" />

    <view class="mt-32rpx scroll-view">
      <Pagination
        ref="pagination"
        v-model:page="page"
        v-model:page-size="pageSize"
        :data
        :loading
        :total
        data-key="id"
        padding-bottom="32rpx"
        @reload="reload"
      >
        <template #default="{ data: list }">
          <view
            v-for="item in list"
            :key="item.id"
            class="signal-item"
            @click="handleDetail(item)"
          >
            <view class="flex items-center justify-between">
              <view class="flex items-center gap-16rpx">
                <text class="text-caption-1b color-text-500">
                  {{ formatItemTime(item.blockTime) }}
                </text>
                <Tag :class="item.fromExchangeName ? 'error' : 'success'">
                  {{ item.fromExchangeName ? $t('common.withdraw') : $t('common.deposit') }}
                </Tag>
              </view>
              <!-- <SvgIcon
                icon="ForwardEmail"
                size="36"
                :color="appStore.semanticColor.icon['500']"
                @click.stop="handleDetail(item)"
              /> -->
            </view>
            <Message :data="item" class="mt-16rpx" />
            <Tags :data="item" hide-type class="mt-16rpx" />
          </view>
        </template>
        <template #loading>
          <view v-for="item in 3" :key="item" class="signal-item">
            <view class="flex items-center justify-between">
              <SkeletonText class="w-96rpx" font="text-caption-1b" />
              <SkeletonText class="w-64rpx" font="text-caption-2" />
            </view>
            <SkeletonText class="mt-16rpx" font="text-body-3b" />
            <SkeletonParagraph class="mt-16rpx" font="text-caption-1" row="2" />
            <SkeletonText class="mt-16rpx w-280rpx" font="text-caption-1" />
          </view>
        </template>
      </Pagination>
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.on-chain-signal-list {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  .scroll-view {
    flex: 1;
    overflow: hidden;
  }

  .signal-item {
    padding-bottom: 32rpx;
    margin-bottom: 32rpx;
    border-bottom: 2rpx solid var(--v-border-200);

    &:last-child {
      margin-bottom: 0;
      border-bottom: none;
    }
  }

  :deep(.on-chain-message) {
    .title {
      color: var(--v-text-950);
      .text-body-3b();
    }

    .content {
      margin-top: 16rpx;
      color: var(--v-text-500);
      .text-caption-1();
    }
  }

  @import '@valulu/alert-template/styles';
}
</style>
