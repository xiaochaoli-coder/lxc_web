<script setup lang="ts">
import alertTemplate from '@valulu/alert-template'
import { api_aiMessagePage } from '@valulu/api/account'
import { MessageType as MessageTypeEnum, UserRole } from '@valulu/enums'
import { usePagination } from 'alova/client'
import { Message, MessageType, Tags } from '@/components/AlertMessage'
import Pagination from '@/components/Pagination'
import { SkeletonParagraph } from '@/components/Skeleton'
import SkeletonText from '@/components/Skeleton/Text.vue'
import { Timeline, TimelineItem } from '@/components/Timeline'
import TokenSelect from '@/components/TokenSelect'
import TrackingTimeTag from '@/components/TrackingTimeTag'
import VIPMask from '@/components/VIPMask'
import { useTrackingStore } from '@/stores/tracking.ts'
import { useUserStore } from '@/stores/user.ts'
import { $t } from '@/utils'
import UpgradeVIPTip from '@/views/alerts/components/UpgradeVIPTip.vue'

interface Props {
  vsTokenId?: string
}

const props = defineProps<Props>()

const queryParams = reactive<{
  messageType?: MessageTypeEnum
  vsTokenId?: string
}>({
  messageType: MessageTypeEnum.ALL,
  vsTokenId: void 0
})

watch(() => props.vsTokenId, value => {
  queryParams.vsTokenId = value
}, { immediate: true })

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

watch(queryParams, onReload, {
  deep: true
})

const paginationRef = useTemplateRef<InstanceType<typeof Pagination>>('pagination')

function onReload() {
  paginationRef.value?.reload()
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

const userStore = useUserStore()

const upgradeVIPTipStr = computed(() => {
  if (!props.vsTokenId) return void 0
  else if (userStore.isLogin) return $t('token.upgradeVIPTip')
  return $t('alerts.needLoginTip')
})

const trackingStore = useTrackingStore()

const isTracking = computed(() => {
  if (props.vsTokenId) return trackingStore.isTracking(props.vsTokenId)
  if (queryParams.vsTokenId) return trackingStore.isTracking(queryParams.vsTokenId)
  return false
})

const tokenSelectQueryParams = {
  isBinance: true
}

defineExpose({
  reload: onReload
})
</script>

<template>
  <div class="AI-tracking">
    <div class="flex flex-items-center flex-justify-between gap-16px">
      <t-select v-model="queryParams.messageType" :options="typeOptions" class="min-w-0 flex-1" :placeholder="$t('common.select')" />
      <TokenSelect
        v-if="!props.vsTokenId"
        v-model="queryParams.vsTokenId"
        :query-params="tokenSelectQueryParams"
        class="min-w-0 flex-1"
      />
    </div>
    <UpgradeVIPTip
      v-if="[UserRole.ANONYMOUS, UserRole.REGULAR, UserRole.VIP].includes(userStore.userRole) && !isTracking"
      :tip="upgradeVIPTipStr"
      class="mt-16px"
      style="justify-content: space-between"
    />
    <div class="container">
      <Pagination
        ref="pagination"
        v-model:page="page"
        v-model:page-size="pageSize"
        class="h-full"
        :data="data"
        :loading="loading"
        :total
        :show-empty="!hasVIPMask"
        data-key="id"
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
                class="mt-8px"
                :data="JSON.parse(item.content)"
                :type="item.type === 100 ? 'risk' : 'alert'"
                @symbol-click="onSymbolClick"
              />
              <Tags
                class="mt-4px mb-16px"
                :data="JSON.parse(item.content)"
                :type="item.type === 100 ? 'risk' : 'alert'"
                :message-type="item.messageType"
              />
            </TimelineItem>
            <VIPMask v-if="hasVIPMask" :position="mockPosition">
              <TimelineItem v-for="item in 3" :key="item">
                <template #time>
                  <SkeletonText class="w-48px" font="text-body-3b" />
                </template>
                <SkeletonText class="mt-8px" font="text-caption-1b" />
                <SkeletonParagraph class="mt-4px" font="text-caption-1" row="2" />
                <SkeletonText class="mt-4px mb-16px w-140px" font="text-caption-1" />
              </TimelineItem>
            </VIPMask>
          </Timeline>
        </template>
        <template #loading>
          <Timeline>
            <TimelineItem v-for="item in 3" :key="item">
              <template #time>
                <SkeletonText class="w-48px" font="text-body-3b" />
              </template>
              <SkeletonText class="mt-8px" font="text-caption-1b" />
              <SkeletonParagraph class="mt-4px" font="text-caption-1" row="2" />
              <SkeletonText class="mt-4px mb-16px w-140px" font="text-caption-1" />
            </TimelineItem>
          </Timeline>
        </template>
      </Pagination>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.AI-tracking {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .container {
    margin-top: 16px;
    flex: 1;
    overflow: hidden;

    :deep(.alert-message) {
      .title {
        color: var(--v-text-700);
        .text-caption-1b();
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
