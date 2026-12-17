<script setup lang="ts">
import type { HistoryMessageType } from '@valulu/api/account'
import alertTemplate from '@valulu/alert-template'
import { api_getHistoryMessage } from '@valulu/api/account'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import { Message, Tags } from '@/components/AlertMessage'
import Pagination from '@/components/Pagination'
import { SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
import SvgIcon from '@/components/SvgIcon'
import Tag from '@/components/Tag'
import TokenPopup from '@/components/TokenPopup'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { trackAlovaHook } from '@/utils/analytics'

interface Props {
  type: HistoryMessageType
}

const props = withDefaults(defineProps<Props>(), {
  type: ''
})

const appStore = useAppStore()
const userStore = useUserStore()
const router = useRouter()

const queryParams = reactive<{
  vsTokenId?: string
  search?: string
}>({
  vsTokenId: void 0,
  search: void 0
})

const categoryLabelMap: Record<string, string> = {
  PRICE: 'monitor.priceTracking',
  INFLOW: 'monitor.capitalTracking',
  VOLUME: 'monitor.volumeTracking',
  CHAIN_COIN: 'monitor.largeTokenTransfer',
  CHAIN_ADDRESS: 'monitor.largeAddressTransfer'
}

function getCategoryLabel(messageType: string) {
  const key = categoryLabelMap[messageType]
  return key ? $t(key) : ''
}

const { loading, data, page, pageSize, total, reload } = usePagination(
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
      const list = res.list.filter((item: any) => {
        const content = JSON.parse(item.content)
        if (item.type === 100) {
          return alertTemplate.riskMessageTemplateMap.has(content.predictType)
        }
        return alertTemplate.alertMessageTemplateMap.has(content.messageType)
      })
      return {
        ...res,
        list,
        total: res.list.length === list.length ? res.total : 0
      }
    }
  }
).onSuccess(res => {
  trackAlovaHook(res, '/Home/MyTracking')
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

function formatItemTime(time?: number | string | Record<string, unknown>) {
  if (!time) return '--:--'
  return dayjs(time as string | number | Date).format('HH:mm')
}

function handleSettings() {
  if (!userStore.isLogin) {
    router.push('/pages/login/login')
    return
  }
  router.push('/pages/alertSettings/index')
}

function handleItemClick(item: any) {
  if (!item.keyword) return
  router.push({
    path: '/pages/token/index',
    query: {
      keyword: item.keyword
    }
  })
}

function getMessageType(item: any) {
  return item.type === 100 ? 'risk' : 'alert'
}

function parseContent(item: any) {
  return JSON.parse(item.content)
}
</script>

<template>
  <view class="my-tracking-message-list">
    <view class="flex items-center gap-16rpx">
      <wd-input
        v-if="props.type === 'CHAIN_ADDRESS'"
        v-model="queryParams.search"
        class="flex-1"
        clearable
        :placeholder="$t('common.inputAddress')"
        @confirm="handleSearch"
        @clear="handleSearch"
      >
        <template #suffix>
          <SvgIcon icon="MagnifyingGlass" size="38" :color="appStore.semanticColor.icon['500']" @click="handleSearch" />
        </template>
      </wd-input>
      <TokenPopup v-else v-model="queryParams.vsTokenId" class="flex-1" @change="onChange" />
      <view class="settings-btn" @click="handleSettings">
        <SvgIcon icon="Cog" size="36" :color="appStore.semanticColor.icon['950']" />
      </view>
    </view>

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
            <view class="flex items-center justify-between">
              <view class="flex items-center gap-16rpx">
                <text class="text-caption-1b color-text-500">
                  {{ formatItemTime(item.createTime) }}
                </text>
                <Tag v-if="getCategoryLabel(item.messageType)" class="tertiary">
                  {{ getCategoryLabel(item.messageType) }}
                </Tag>
              </view>
              <SvgIcon
                icon="ForwardEmail"
                size="36"
                :color="appStore.semanticColor.icon['500']"
                @click.stop="handleItemClick(item)"
              />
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

.my-tracking-message-list {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  .settings-btn {
    flex-shrink: 0;
    width: 72rpx;
    height: 72rpx;
    border: 2rpx solid var(--v-border-200);
    background: var(--v-bg-000);
    display: flex;
    align-items: center;
    justify-content: center;
  }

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
