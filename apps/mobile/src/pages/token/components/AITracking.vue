<script setup lang="ts">
import type { ExchangeCoinInfo } from '@valulu/api/track'
import alertTemplate from '@valulu/alert-template'
import { api_aiMessagePage } from '@valulu/api/account'
import { MessageType as MessageTypeEnum, UserRole } from '@valulu/enums'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import { Message, MessageType, Tags } from '@/components/AlertMessage'
import Pagination from '@/components/Pagination'
import { SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
import SvgIcon from '@/components/SvgIcon/index'
import { Timeline, TimelineItem } from '@/components/Timeline'
import VIPMask from '@/components/VIPMask'
import UpgradeVIPTip from '@/pages/home/components/Alerts/UpgradeVIPTip.vue'
import { useAppStore } from '@/stores/app'
import { useTrackingStore } from '@/stores/tracking'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics'

interface Props {
  coinInfo?: ExchangeCoinInfo
}

const props = defineProps<Props>()

const userStore = useUserStore()

const messageType = ref<MessageTypeEnum>(MessageTypeEnum.ALL)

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
  beginTime: dayjs().subtract(1, 'month').valueOf(),
  messageType: messageType.value || void 0,
  vsTokenId: props.coinInfo?.keyword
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

const pickerColumns = [
  { label: $t('common.all'), value: MessageTypeEnum.ALL },
  { label: $t('route.Long'), value: MessageTypeEnum.LONG },
  { label: $t('route.Short'), value: MessageTypeEnum.SHORT },
  { label: $t('route.LongInflowAlert'), value: MessageTypeEnum.LONG_INFLOW_ALERT }
]

const pickerLabel = computed(() => {
  const { label } = pickerColumns.find(v => v.value === messageType.value) || {}
  return label
})

const paginationRef = useTemplateRef<InstanceType<typeof Pagination>>('pagination')

function onChange() {
  paginationRef.value?.reload()
}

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

const appStore = useAppStore()

const upgradeVIPTipStr = computed(() => {
  if (!props.coinInfo) return void 0
  else if (userStore.isLogin) return $t('token.upgradeVIPTip')
  return $t('alerts.needLoginTip')
})

const trackingStore = useTrackingStore()

const isTracking = computed(() => {
  if (props.coinInfo?.keyword) return trackingStore.isTracking(props.coinInfo?.keyword.toString())
  return false
})
</script>

<template>
  <view class="AI-tracking">
    <v-select-popup v-model="messageType" :options="pickerColumns" @change="onChange">
      <template #activator="{ props: activatorProps }">
        <view class="picker" v-bind="activatorProps">
          <view class="color-text-950 text-caption-1b">
            {{ pickerLabel }}
          </view>
          <SvgIcon
            icon="TaillessLineArrowDown1"
            size="40"
            :fixed-color="false"
            :color="appStore.semanticColor.icon['300']"
          />
        </view>
      </template>
    </v-select-popup>
    <UpgradeVIPTip
      v-if="[UserRole.ANONYMOUS, UserRole.REGULAR, UserRole.VIP].includes(userStore.userRole) && !isTracking"
      :tip="upgradeVIPTipStr"
      class="mt-32rpx"
    />
    <Pagination
      ref="pagination"
      v-model:page="page"
      v-model:page-size="pageSize"
      class="mt-32rpx scroll-view"
      :data="data"
      :loading="loading"
      :total
      data-key="id"
      padding-bottom="calc(108rpx + 32rpx)"
      @reload="reload"
    >
      <template #default="{ data }">
        <Timeline>
          <TimelineItem v-for="item in data" :key="item.id" :time="item.createTime">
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
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.AI-tracking {
  height: 100%;
  padding: 32rpx;
  display: flex;
  flex-direction: column;

  .picker {
    height: 72rpx;
    padding: 0 24rpx;
    border: 2rpx solid var(--v-border-200);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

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
