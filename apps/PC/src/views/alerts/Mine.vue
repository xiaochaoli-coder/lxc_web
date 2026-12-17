<script setup lang="ts">
import type { HistoryMessageType } from '@valulu/api/account'
import alertTemplate from '@valulu/alert-template'
import { api_getHistoryMessage } from '@valulu/api/account'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import { Message, MessageType, Tags } from '@/components/AlertMessage'
import Empty from '@/components/Empty'
import Share from '@/components/Share'
import { SkeletonParagraph } from '@/components/Skeleton'
import SkeletonText from '@/components/Skeleton/Text.vue'
import SvgIcon from '@/components/SvgIcon'
import { Timeline, TimelineItem } from '@/components/Timeline'
import TokenSelect from '@/components/TokenSelect'
import Watermark from '@/components/Watermark'
import { useAppStore } from '@/stores/app.ts'
import { useUserStore } from '@/stores/user.ts'
import { $t, checkLogin } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics/alovaTrack'

const queryParams = reactive({
  order: [{ column: 'createTime', asc: false }],
  messageType: '' as HistoryMessageType,
  searchCount: true,
  vsTokenId: '',
  search: ''
})

const userStore = useUserStore()

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) =>
    api_getHistoryMessage({
      page,
      pageSize,
      ...queryParams
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    initialPageSize: 20,
    data: (response: any) => response.list,
    middleware: async (context, next) => {
      if (!userStore.isLogin) return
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
  }
).onSuccess(trackAlovaHook)

watch(queryParams, reload, {
  deep: true
})

const typeOptions = computed(() => [
  { label: $t('common.all'), value: '' },
  // { label: $t('monitor.aiAlertMonitoring'), type: 'FUNDS' },
  // { label: $t('monitor.aiOpportunityMonitoring'), type: 'CHANCE' },
  // { label: $t('monitor.aiRiskMonitoring'), type: 'RISK' },
  { label: $t('monitor.priceTracking'), value: 'PRICE' },
  { label: $t('monitor.capitalTracking'), value: 'INFLOW' },
  { label: $t('monitor.volumeTracking'), value: 'VOLUME' },
  { label: $t('monitor.largeTokenTransfer'), value: 'CHAIN_COIN' },
  { label: $t('monitor.largeAddressTransfer'), value: 'CHAIN_ADDRESS' }
])

const appStore = useAppStore()

const id = useId()

function getDescription(messageId: string) {
  return function () {
    const dom = document.querySelector(`#mine-${id}-${messageId} .title`) as HTMLDivElement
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

function handleCustomTracking() {
  if (!checkLogin()) return
  router.push({
    path: '/user/message/alert',
    query: {
      category: 'fundTracking'
    }
  })
}
</script>

<template>
  <div class="mine">
    <div class="container">
      <div class="flex flex-items-center flex-justify-between gap-32px">
        <t-select v-model="queryParams.messageType" :options="typeOptions" class="w-180px!" :placeholder="$t('common.select')" />
        <div class="flex items-center gap-16px">
          <SvgIcon
            icon="Cog"
            size="20"
            :color="appStore.semanticColor.icon['950']"
            class="cursor-pointer"
            :title="$t('monitor.customTracking')"
            @click="handleCustomTracking"
          />
          <TokenSelect v-model="queryParams.vsTokenId" style="max-width: 320px" />
        </div>
      </div>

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
          <Watermark repeat>
            <TimelineItem v-for="item in data" :key="item.id" :time="item.createTime">
              <Message class="mt-8px" :data="JSON.parse(item.content)" :type="item.type === 100 ? 'risk' : 'alert'" no-ellipsis @symbol-click="onSymbolClick" />
              <Tags class="mt-4px" :data="JSON.parse(item.content)" :type="item.type === 100 ? 'risk' : 'alert'" :message-type="item.messageType" />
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
                    :id="`mine-${id}-${item.id}`"
                    :data="JSON.parse(item.content)"
                    :type="item.type === 100 ? 'risk' : 'alert'"
                    :symbol-click="false"
                  />
                  <t-divider style="margin: 16px 0" />
                  <Tags :data="JSON.parse(item.content)" :type="item.type === 100 ? 'risk' : 'alert'" :message-type="item.messageType" />
                  <div class="mt-16px text-caption-1 color-text-500">
                    {{ dayjs(item.createTime).format('YYYY-MM-DD HH:mm:ss') }}
                  </div>
                  <div class="mt-16px flex flex-items-center gap-4px">
                    <SvgIcon icon="Cyborg" size="20" :color="appStore.semanticColor.icon['950']" />
                    <div class="text-caption-1b color-text-950">
                      {{ $t('route.AITracking') }}
                    </div>
                  </div>
                </Share>
                <MessageType :message-type="item.messageType" />
              </div>
            </TimelineItem>
          </Watermark>
        </template>
      </Timeline>
      <t-pagination
        v-if="total"
        v-model="page"
        v-model:page-size="pageSize"
        :total="total"
        class="!mt-16px"
        show-first-and-last-page-btn
        show-page-size
        show-page-number
        total-content
        show-previous-and-next-btn
        :page-size-options="[10, 20, 50]"
      />
      <template v-if="!loading && data.length === 0">
        <div class="min-h-60vh flex flex-col items-center justify-center">
          <Empty />
          <t-button theme="default" class="!mt-16px" @click="handleCustomTracking">
            {{ $t('monitor.customTracking') }}
          </t-button>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.mine {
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
}
</style>
