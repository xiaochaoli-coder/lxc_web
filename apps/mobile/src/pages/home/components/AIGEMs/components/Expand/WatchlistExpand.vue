<script setup lang="ts">
import alertTemplate from '@valulu/alert-template'
import { api_aiMessagePage } from '@valulu/api/account'
import { UserRole } from '@valulu/enums'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import { Message, MessageType, Tags } from '@/components/AlertMessage'
import Pagination from '@/components/Pagination'
import { SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
import { Timeline, TimelineItem } from '@/components/Timeline'
import TrackingTimeTag from '@/components/TrackingTimeTag'
import VIPMask from '@/components/VIPMask'
import { useTrackingStore } from '@/stores/tracking'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'

interface Props {
  data: any
  beginTime?: number
  endTime?: number
}

const props = withDefaults(defineProps<Props>(), {
  beginTime: 0,
  endTime: 0
})

const {
  loading,
  data,
  page,
  pageSize,
  pageCount,
  total,
  send
} = usePagination((page, pageSize) => api_aiMessagePage({
  page,
  pageSize,
  vsTokenId: props.data.keyword,
  beginTime: props.beginTime || dayjs().subtract(1, 'month').valueOf(),
  endTime: props.endTime || dayjs().valueOf()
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
})

const hasVIPMask = computed(() => {
  const notFullPage = data.value.length < pageSize.value
  const notAllData = (page.value - 1) * pageSize.value + data.value.length < total.value
  return notFullPage && notAllData
})

const mockPosition = {
  top: '0',
  left: '0',
  right: '0',
  bottom: '0'
}

const router = useRouter()

function handleToLogin() {
  router.push('/pages/login/login')
}

function handleToVIP() {
  router.push('/pages/vip/index')
}

const userStore = useUserStore()
const trackingStore = useTrackingStore()
</script>

<template>
  <view class="expand">
    <template v-if="!trackingStore.isTracking(props.data.keyword.toString())">
      <view v-if="userStore.userRole === UserRole.ANONYMOUS" class="tip text-caption-2 color-text-600">
        <text>{{ $t('AIGEMs.expandUpgradeVIPTip0') }}</text>
        <text class="color-text-brand-1 cursor-pointer" @click="handleToLogin">
          {{ $t('common.goToLogin') }}
        </text>
      </view>
      <view v-else-if="userStore.userRole === UserRole.REGULAR" class="tip text-caption-2 color-text-600">
        <text>{{ $t('AIGEMs.expandUpgradeVIPTip1') }}</text>
        <text class="color-text-brand-1 cursor-pointer" @click="handleToVIP">
          {{ $t('vip.upgradeToPro') }}
        </text>
      </view>
      <view v-else-if="userStore.userRole === UserRole.VIP" class="tip text-caption-2 color-text-600">
        <text>{{ $t('AIGEMs.expandUpgradeVIPTip2') }}</text>
        <text class="color-text-brand-1 cursor-pointer" @click="handleToVIP">
          {{ $t('vip.upgradeToPro') }}
        </text>
      </view>
    </template>
    <view class="mt-32rpx container">
      <Pagination
        v-model:page="page"
        v-model:page-size="pageSize"
        class="mt-32rpx scroll-view"
        :data="data"
        :loading="loading"
        :total
        data-key="id"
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
                :symbol-click="false"
              />
              <Tags
                class="mt-8rpx mb-32rpx"
                :data="JSON.parse(item.content)"
                :type="item.type === 100 ? 'risk' : 'alert'"
              />
            </TimelineItem>
            <VIPMask v-if="hasVIPMask" :position="mockPosition">
              <TimelineItem v-for="item in 3" :key="item">
                <template #time>
                  <SkeletonText class="w-96rpx" font="text-body-3b" />
                </template>
                <SkeletonText class="mt-16rpx" font="text-caption-1b" />
                <SkeletonParagraph class="mt-8rpx" font="text-caption-1" row="2" />
                <SkeletonText class="mt-8rpx mb-32rpx w-280rpx" font="text-caption-1" />
              </TimelineItem>
            </VIPMask>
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
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.expand {
  padding: 24rpx;
  height: 100%;
  display: flex;
  flex-direction: column;

  .tip {
    width: fit-content;
    padding: 16rpx;
    background: var(--v-bg-brand-1-light);
  }

  .container {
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
