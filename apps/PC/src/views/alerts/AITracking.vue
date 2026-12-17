<script setup lang="ts">
import type { PageInfo } from 'tdesign-vue-next/esm'
import alertTemplate from '@valulu/alert-template'
import { api_aiMessagePage } from '@valulu/api/account'
import { MessageType as MessageTypeEnum, UserRole } from '@valulu/enums'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import { Message, MessageType, Tags } from '@/components/AlertMessage'
import Share from '@/components/Share'
import { SkeletonParagraph } from '@/components/Skeleton'
import SkeletonText from '@/components/Skeleton/Text.vue'
import SvgIcon from '@/components/SvgIcon'
import { Timeline, TimelineItem } from '@/components/Timeline'
import TokenSelect from '@/components/TokenSelect'
import TrackingTimeTag from '@/components/TrackingTimeTag'
import Watermark from '@/components/Watermark'
import { useAppStore } from '@/stores/app.ts'
import { useTrackingStore } from '@/stores/tracking.ts'
import { useUserStore } from '@/stores/user.ts'
import { $t, scrollToView } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics/alovaTrack'
import CoinAnnouncement from './components/CoinAnnouncement.vue'
import DailyNews from './components/DailyNews.vue'
import LiquidationHeatMap from './components/LiquidationHeatMap.vue'
import MarketSentiment from './components/MarketSentiment.vue'
import UpgradeVIPTip from './components/UpgradeVIPTip.vue'

const queryParams = reactive<{
  messageType?: MessageTypeEnum
  vsTokenId?: string
}>({
  messageType: MessageTypeEnum.ALL,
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
  ...queryParams
}), {
  initialData: {
    total: 0,
    data: []
  },
  initialPageSize: 20,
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
}).onSuccess(trackAlovaHook)

watch(queryParams, reload, {
  deep: true
})

const typeOptions = computed(() => [
  {
    label: $t('common.all'),
    value: MessageTypeEnum.ALL
  },
  {
    label: $t('route.LongInflowAlert'),
    value: MessageTypeEnum.LONG_INFLOW_ALERT
  },
  {
    label: $t('route.Long'),
    value: MessageTypeEnum.LONG
  },
  {
    label: $t('route.Short'),
    value: MessageTypeEnum.SHORT
  }
])

const containerRef = useTemplateRef<HTMLDivElement>('container')

function onPaginationChange(pageInfo: PageInfo) {
  pageSize.value = pageInfo.pageSize
  loading.value = true
  scrollToView(containerRef.value!, -16)
}

const appStore = useAppStore()

const id = useId()

function getDescription(messageId: string) {
  return function () {
    const dom = document.querySelector(`#AI-tracking-${id}-${messageId} .title`) as HTMLDivElement
    return dom.textContent || ''
  }
}

const router = useRouter()

function onSymbolClick(data: any) {
  router.push({
    name: 'Token',
    query: {
      keyword: data.keyword
    }
  })
}

const trackingStore = useTrackingStore()

const isTracking = computed(() => {
  if (queryParams.vsTokenId) return trackingStore.isTracking(queryParams.vsTokenId)
  return false
})

const tokenSelectQueryParams = {
  isBinance: true
}

const userStore = useUserStore()
</script>

<template>
  <div class="AI-tracking">
    <div ref="container" class="container">
      <div class="flex flex-items-center flex-justify-between gap-32px">
        <t-select v-model="queryParams.messageType" :options="typeOptions" class="w-180px!" :placeholder="$t('common.select')" />
        <TokenSelect v-model="queryParams.vsTokenId" :query-params="tokenSelectQueryParams" style="max-width: 320px;" />
      </div>
      <UpgradeVIPTip v-if="userStore.userRole !== UserRole.VIP_PRO && !isTracking" class="mt-16px" />
      <Watermark repeat>
        <Timeline class="mt-16px">
          <template v-if="loading">
            <TimelineItem v-for="item in pageSize" :key="item">
              <template #time>
                <SkeletonText class="w-48px" font="text-body-3b" />
              </template>
              <SkeletonText class="mt-8px" font="text-body-3b" />
              <SkeletonParagraph class="mt-4px" font="text-caption-1" row="2" />
              <SkeletonText class="mt-4px w-140px" font="text-caption-1" />
              <SkeletonText class="mt-4px mb-16px w-48px" font="text-caption-1" />
            </TimelineItem>
          </template>
          <template v-else>
            <TimelineItem v-for="item in data" :key="item.id">
              <template #time>
                <TrackingTimeTag :real-time="item.realTime" :time="item.createTime" />
              </template>
              <Message
                class="mt-8px"
                :data="JSON.parse(item.content)"
                :type="item.type === 100 ? 'risk' : 'alert'"
                @symbol-click="onSymbolClick"
              />
              <Tags
                class="mt-4px"
                :data="JSON.parse(item.content)"
                :type="item.type === 100 ? 'risk' : 'alert'"
                :message-type="item.messageType"
              />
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
                    :id="`AI-tracking-${id}-${item.id}`"
                    :data="JSON.parse(item.content)"
                    :type="item.type === 100 ? 'risk' : 'alert'"
                    :symbol-click="false"
                  />
                  <t-divider style="margin: 16px 0" />
                  <Tags
                    :data="JSON.parse(item.content)"
                    :type="item.type === 100 ? 'risk' : 'alert'"
                    :message-type="item.messageType"
                  />
                  <div class="mt-16px text-caption-1 color-text-500">
                    {{ dayjs(item.createTime).format('YYYY-MM-DD HH:mm:ss') }}
                  </div>
                  <div class="mt-16px flex flex-items-center gap-4px">
                    <SvgIcon
                      icon="Cyborg"
                      size="20"
                      :color="appStore.semanticColor.icon['950']"
                    />
                    <div class="text-caption-1b color-text-950">
                      {{ $t('route.AITracking') }}
                    </div>
                  </div>
                </Share>
                <MessageType :message-type="item.messageType" />
              </div>
            </TimelineItem>
          </template>
        </Timeline>
      </Watermark>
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
      <MarketSentiment class="h-192px" />
      <CoinAnnouncement class="mt-24px h-268px" />
      <LiquidationHeatMap class="mt-24px h-400px" />
      <DailyNews class="mt-24px" />
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.AI-tracking {
  margin-top: 16px;
  display: flex;
  gap: 24px;

  .container {
    flex: 1;

    :deep(.alert-message) {
      .title {
        color: var(--v-text-700);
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
