<script setup lang="ts">
import type { MessageType as MessageTypeEnum } from '@valulu/enums'
import alertTemplate from '@valulu/alert-template'
import { api_aiMessagePage } from '@valulu/api/account'
import { UserRole } from '@valulu/enums'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import { Message, MessageType, Tags } from '@/components/AlertMessage'
import Pagination from '@/components/Pagination'
import { SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
import Tag from '@/components/Tag'
import TokenPopup from '@/components/TokenPopup'
import { useAppStore } from '@/stores/app'
import { useTrackingStore } from '@/stores/tracking'
import { useUserStore } from '@/stores/user'
import { trackAlovaHook } from '@/utils/analytics'
import UpgradeVIPTip from './UpgradeVIPTip.vue'

interface Props {
  messageType?: MessageTypeEnum
}

const props = withDefaults(defineProps<Props>(), {})

const appStore = useAppStore()
const router = useRouter()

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
  total,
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
      }
      return alertTemplate.alertMessageTemplateMap.has(data.messageType)
    })
    return {
      ...res,
      list,
      total: res.list.length === list.length ? res.total : 0
    }
  }
}).onSuccess(res => {
  trackAlovaHook(res, '/Home/AITracking')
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

const typeLabelMap: Record<number, string> = {
  1: 'home.aiTracking.long',
  2: 'home.aiTracking.short',
  3: 'home.aiTracking.longInflowAlert'
}

function getTypeLabel(messageType: number) {
  const key = typeLabelMap[messageType]
  return key ? $t(key) : ''
}

function getTypeTagClass(messageType: number) {
  return messageType === 2 ? 'error' : 'success'
}

function formatItemTime(time?: number | string) {
  if (!time) return '--:--'
  return dayjs(time).format('HH:mm')
}

function parseContent(item: any) {
  return JSON.parse(item.content)
}

function getMessageType(item: any) {
  return item.type === 100 ? 'risk' : 'alert'
}

function handleItemClick(item: any) {
  const keyword = item.keyword ?? parseContent(item).keyword
  if (!keyword) return
  router.push({
    path: '/pages/token/index',
    query: {
      keyword
    }
  })
}
function formateTime(timeStr?: number | string) {
  if (!timeStr) return '--:--'
  const time = dayjs(timeStr)
  if (time.isSame(dayjs(), 'day')) {
    return time.format('HH:mm')
  } else if (time.isSame(dayjs(), 'year')) {
    return time.format('MM/DD HH:mm')
  } else {
    return time.format('YYYY/MM/DD')
  }
}
</script>

<template>
  <view class="alert-message-list">
    <TokenPopup v-model="queryParams.vsTokenId" :query-params="{ isBinance: true }" @change="onChange" />

    <UpgradeVIPTip v-if="[UserRole.ANONYMOUS, UserRole.REGULAR, UserRole.VIP].includes(userStore.userRole) && !isTracking" class="mt-32rpx" />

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
            class="message-item"
            @click="handleItemClick(item)"
          >
            <view class="flex flex-items-center flex-justify-between">
              <view class="flex flex-items-center gap-16rpx">
                <Tag class="time">
                  {{ formateTime(item.createTime) }}
                </Tag>
              </view>
              <MessageType :message-type="item.messageType" />
            </view>
            <Message
              class="mt-16rpx"
              :data="parseContent(item)"
              no-ellipsis
              :type="getMessageType(item)"
              :symbol-click="false"
            />
            <Tags
              class="mt-16rpx"
              :data="parseContent(item)"
              :type="getMessageType(item)"
            />
          </view>
        </template>
        <template #loading>
          <view v-for="item in 3" :key="item" class="message-item">
            <view class="flex items-center justify-between">
              <SkeletonText class="w-96rpx" font="text-caption-1b" />
              <SkeletonText class="w-120rpx" font="text-caption-2" />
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

.alert-message-list {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  .scroll-view {
    flex: 1;
    overflow: hidden;
  }

  .message-item {
    padding-bottom: 32rpx;
    margin-bottom: 32rpx;
    border-bottom: 2rpx solid var(--v-border-200);

    &:last-child {
      margin-bottom: 0;
      border-bottom: none;
    }
  }

  :deep(.alert-message) {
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
