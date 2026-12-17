<script setup lang="ts">
import type { HistoryMessageType } from '@valulu/api/account'
import alertTemplate from '@valulu/alert-template'
import { api_getHistoryMessage } from '@valulu/api/account'
import { usePagination } from 'alova/client'
import { Message, Tags } from '@/components/AlertMessage'
import Pagination from '@/components/Pagination'
import { SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
import SvgIcon from '@/components/SvgIcon'
import { Timeline, TimelineItem } from '@/components/Timeline'
import TokenPopup from '@/components/TokenPopup'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { trackAlovaHook } from '@/utils/analytics'

interface Props {
  type: HistoryMessageType
  active?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: '',
  active: false
})

const appStore = useAppStore()

const queryParams = reactive<{
  vsTokenId?: string
  search?: string
}>({
  vsTokenId: void 0,
  search: void 0
})

const userStore = useUserStore()

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination<any, any[], any[]>(
  (page, pageSize) =>
    api_getHistoryMessage({
      page,
      pageSize,
      order: [{ column: 'createTime', asc: false }],
      messageType: props.type,
      searchCount: true,
      ...queryParams
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    data: (response: any) => response.list,
    middleware: async (context, next) => {
      if (!userStore.isLogin) return
      const res = await next()
      const list = res.list.filter((v: any) => {
        const data = JSON.parse(v.content)
        if (v.type === 100) {
          return alertTemplate.riskMessageTemplateMap.has(data.predictType)
        } else {
          return alertTemplate.alertMessageTemplateMap.has(data.messageType)
        }
      })
      return {
        ...res,
        list,
        total: res.list.length === list.length ? res.total : 0 // 出现了需要兼容的数据，不再加载
      }
    }
  }
).onSuccess(res => {
  trackAlovaHook(res, '/Alerts/My')
})

const paginationRef = useTemplateRef<InstanceType<typeof Pagination>>('pagination')

function handleSearch() {
  queryParams.vsTokenId = ''
  paginationRef.value?.reload()
}

function onChange() {
  queryParams.search = ''
  paginationRef.value?.reload()
}
</script>

<template>
  <view class="my-message-list">
    <wd-input
      v-if="type === 'CHAIN_ADDRESS'"
      v-model="queryParams.search"
      clearable
      :placeholder="$t('common.inputAddress')"
      @confirm="handleSearch"
      @clear="handleSearch"
    >
      <template #suffix>
        <SvgIcon icon="MagnifyingGlass" size="38" :color="appStore.semanticColor.icon['500']" @click="handleSearch" />
      </template>
    </wd-input>
    <TokenPopup v-else v-model="queryParams.vsTokenId" @change="onChange" />

    <Pagination
      ref="pagination"
      v-model:page="page"
      v-model:page-size="pageSize"
      class="mt-32rpx scroll-view"
      :total="total"
      :data="data"
      :loading="loading"
      :active="active"
      data-key="id"
      padding-bottom="var(--tabbar-height)"
      @reload="reload"
    >
      <template #default="{ data }">
        <Timeline>
          <TimelineItem v-for="item in data" :key="item.id" :time="item.createTime">
            <Message class="mt-16rpx" :data="JSON.parse(item.content)" no-ellipsis :type="item.type === 100 ? 'risk' : 'alert'" />
            <Tags class="mt-8rpx mb-32rpx" :data="JSON.parse(item.content)" :type="item.type === 100 ? 'risk' : 'alert'" />
          </TimelineItem>
        </Timeline>
      </template>
      <template #loading>
        <Timeline>
          <TimelineItem v-for="item in 3" :key="item">
            <template #time>
              <SkeletonText class="w-96rpx" font="text-body-3b" />
            </template>
            <SkeletonText class="mt-16rpx" font="text-caption-1b" />
            <SkeletonParagraph class="mt-8rpx" font="text-caption-1" row="2" />
            <SkeletonText class="mt-8rpx mb-32rpx w-280rpx" font="text-caption-1" />
          </TimelineItem>
        </Timeline>
      </template>
    </Pagination>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.my-message-list {
  height: 100%;
  padding: 32rpx 32rpx 0;
  display: flex;
  flex-direction: column;

  .scroll-view {
    flex: 1;
    overflow: hidden;
  }

  :deep(.alert-message) {
    .title {
      color: var(--v-text-700);
      .text-caption-1b();
    }
    .content {
      margin-top: 8rpx;
      color: var(--v-text-500);
      .text-caption-1();
    }
  }
}
</style>
