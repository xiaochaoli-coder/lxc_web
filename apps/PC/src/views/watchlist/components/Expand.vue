<script setup lang="ts">
import alertTemplate from '@valulu/alert-template'
import { api_aiMessagePage } from '@valulu/api/account'
import { UserRole } from '@valulu/enums'
import { usePagination } from 'alova/client'
import { Message, Tags } from '@/components/AlertMessage'
import Pagination from '@/components/Pagination'
import { SkeletonParagraph } from '@/components/Skeleton'
import SkeletonText from '@/components/Skeleton/Text.vue'
import { Timeline, TimelineItem } from '@/components/Timeline'
import TrackingTimeTag from '@/components/TrackingTimeTag'
import UpdateTime from '@/components/UpdateTime'
import { useTrackingStore } from '@/stores/tracking.ts'
import { useUserStore } from '@/stores/user.ts'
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

const queryParams = reactive<{
  type?: number
  vsTokenId?: number
}>({
  type: void 0,
  vsTokenId: void 0
})

const updateTimeRef = useTemplateRef<InstanceType<typeof UpdateTime>>('updateTime')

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
  vsTokenId: props.data.keyword
}), {
  initialData: {
    total: 0,
    data: []
  },
  data: (response: any) => response.list,
  middleware: async (context, next) => {
    updateTimeRef.value?.refresh()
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

function refreshFn() {
  return Date.now()
}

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

function handleToLogin() {
  router.push({ name: 'Login' })
}

function handleToVIP() {
  router.push({ name: 'VIP' })
}

const userStore = useUserStore()
const trackingStore = useTrackingStore()
</script>

<template>
  <div class="expand">
    <div class="flex flex-items-center flex-justify-between">
      <div class="flex flex-items-center gap-16px">
        <div class="text-body-3b color-text-950">
          {{ $t('route.AITrackingHistory') }}
        </div>
        <UpdateTime
          ref="updateTime"
          :refresh-fn="refreshFn"
          :track-api="api_aiMessagePage"
          auto
          @reload="onReload"
        />
      </div>
    </div>
    <template v-if="!trackingStore.isTracking(props.data.keyword.toString())">
      <div v-if="userStore.userRole === UserRole.ANONYMOUS" class="mt-16px tip text-caption-2 color-text-950">
        <span>{{ $t('AIGEMs.expandUpgradeVIPTip0') }}</span>
        <t-link theme="primary" hover="color" @click="handleToLogin">
          {{ $t('common.goToLogin') }}
        </t-link>
      </div>
      <div v-else-if="userStore.userRole === UserRole.REGULAR" class="mt-16px tip text-caption-2 color-text-950">
        <span>{{ $t('AIGEMs.expandUpgradeVIPTip1') }}</span>
        <t-link theme="primary" hover="color" @click="handleToVIP">
          {{ $t('vip.upgradeToPro') }}
        </t-link>
      </div>
      <div v-else-if="userStore.userRole === UserRole.VIP" class="mt-16px tip text-caption-2 color-text-950">
        <span>{{ $t('AIGEMs.expandUpgradeVIPTip2') }}</span>
        <t-link theme="primary" hover="color" @click="handleToVIP">
          {{ $t('vip.upgradeToPro') }}
        </t-link>
      </div>
    </template>
    <div class="mt-16px flex-1 overflow-hidden">
      <Pagination
        ref="pagination"
        v-model:page="page"
        v-model:page-size="pageSize"
        class="h-full"
        :data="data"
        :loading="loading"
        :total
        data-key="id"
        @reload="reload"
      >
        <template #default="{ data }">
          <Timeline>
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
                class="mt-4px mb-16px"
                :data="JSON.parse(item.content)"
                :type="item.type === 100 ? 'risk' : 'alert'"
                :message-type="item.messageType"
              />
            </TimelineItem>
          </Timeline>
        </template>
        <template #loading>
          <Timeline>
            <TimelineItem v-for="item in 3" :key="item" class="max-w-600px">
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

.expand {
  padding: 16px;
  height: 100%;
  background: var(--v-bg-50);
  display: flex;
  flex-direction: column;

  .tip {
    width: fit-content;
    padding: 8px;
    background: var(--v-bg-brand-1-light);
  }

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
</style>
