<script setup lang="ts">
import type { MessageType as MessageTypeEnum } from '@valulu/enums'
import alertTemplate from '@valulu/alert-template'
import { api_aiMessagePage } from '@valulu/api/account'
import { UserRole } from '@valulu/enums'
import { usePagination } from 'alova/client'
import { Message, MessageType, Tags } from '@/components/AlertMessage'
import Pagination from '@/components/Pagination'
import { SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
import { Timeline, TimelineItem } from '@/components/Timeline'
import TokenPopup from '@/components/TokenPopup'
import TrackingTimeTag from '@/components/TrackingTimeTag'
import { useTrackingStore } from '@/stores/tracking'
import { useUserStore } from '@/stores/user'
import { trackAlovaHook } from '@/utils/analytics'
import UpgradeVIPTip from './UpgradeVIPTip.vue'

interface Props {
  messageType?: MessageTypeEnum
}

const props = withDefaults(defineProps<Props>(), {})

const queryParams = reactive<{
  vsTokenId?: string
}>({
  vsTokenId: void 0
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
} = usePagination((page, pageSize) => api_aiMessagePage({
  page,
  pageSize,
  ...queryParams,
  messageType: props.messageType
}), {
  initialData: {
    total: 0,
    data: []
  },
  data: (response: any) => response.list,
  middleware: async (context, next) => {
    const res = await next()
    const list = res.list.filter(v => {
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
}).onSuccess(res => {
  trackAlovaHook(res, '/Alerts/AiTracking')
})

const paginationRef = useTemplateRef<InstanceType<typeof Pagination>>('pagination')

function onChange() {
  paginationRef.value?.reload()
}

const userStore = useUserStore()
const trackingStore = useTrackingStore()

const isTracking = computed(() => {
  if (queryParams?.vsTokenId) return trackingStore.isTracking(queryParams?.vsTokenId)
  return false
})
</script>

<template>
  <view class="alert-message-list">
    <TokenPopup v-model="queryParams.vsTokenId" :query-params="{ isBinance: true }" @change="onChange" />

    <UpgradeVIPTip v-if="[UserRole.ANONYMOUS, UserRole.REGULAR, UserRole.VIP].includes(userStore.userRole) && !isTracking" class="mt-32rpx" />

    <Pagination
      ref="pagination"
      v-model:page="page"
      v-model:page-size="pageSize"
      class="mt-32rpx scroll-view"
      :data="data"
      :loading="loading"
      :total
      data-key="id"
      padding-bottom="var(--tabbar-height)"
      @reload="reload"
    >
      <template #default="{ data }">
        <Timeline>
          <TimelineItem v-for="item in data" :key="item.id">
            <template #time>
              <TrackingTimeTag :real-time="item.realTime" :time="item.createTime" />
            </template>
            <template #actions>
              <MessageType :message-type="item.messageType" />
            </template>
            <Message
              class="mt-16rpx"
              :data="JSON.parse(item.content)"
              :type="item.type === 100 ? 'risk' : 'alert'"
            />
            <Tags
              class="mt-8rpx mb-32rpx"
              :data="JSON.parse(item.content)"
              :type="item.type === 100 ? 'risk' : 'alert'"
            />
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

.alert-message-list {
  padding: 32rpx 32rpx 0;
  height: 100%;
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
