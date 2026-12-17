<script setup lang="ts">
import type { CommunityUserInfo } from '@/pages/community/components/User/types'
import { api_pageFans, api_pageFollowers } from '@valulu/api/community'
import { SkeletonCircle, SkeletonText } from '@/components/Skeleton'
import User from '@/pages/community/components/User/index.vue'
import { useUserStore } from '@/stores/user'

definePage({
  layout: false
})

type FollowTab = 'follow' | 'fans'

const PAGE_SIZE = 20
const SKELETON_COUNT = 10

const route = useRoute()
const userStore = useUserStore()

function decodeQueryValue(value: string) {
  if (!value) return ''
  try {
    return decodeURIComponent(value.replace(/\+/g, ' '))
  } catch {
    return value
  }
}

function readRouteQuery(key: string, decode = false) {
  const raw = route.query?.[key]
  let value = ''
  if (raw) {
    value = String(Array.isArray(raw) ? raw[0] : raw)
  } else {
    const pages = getCurrentPages()
    const current = pages[pages.length - 1] as { options?: Record<string, string> } | undefined
    const optionVal = current?.options?.[key]
    value = optionVal ? String(optionVal) : ''
  }
  return decode ? decodeQueryValue(value) : value
}

const routeUserId = ref(readRouteQuery('userId'))
const routeName = ref(readRouteQuery('name', true))
const currentTab = ref<FollowTab>(readRouteQuery('tab') === 'fans' ? 'fans' : 'follow')

watch(
  () => [route.query?.userId, route.query?.tab, route.query?.name] as const,
  () => {
    routeUserId.value = readRouteQuery('userId')
    routeName.value = readRouteQuery('name', true)
    const tab = readRouteQuery('tab')
    if (tab === 'follow' || tab === 'fans') {
      currentTab.value = tab
    }
  }
)

const profileUserId = computed(() => {
  if (routeUserId.value) return routeUserId.value
  return String(userStore.userInfo?.id ?? '')
})

const isSelf = computed(() => {
  if (!userStore.isLogin) return !routeUserId.value
  const selfId = String(userStore.userInfo?.id ?? '')
  if (!routeUserId.value) return true
  return selfId === routeUserId.value
})

const pageTitle = computed(() => {
  if (isSelf.value) {
    return currentTab.value === 'follow'
      ? $t('community.myFollowPage')
      : $t('community.myFansPage')
  }
  return routeName.value || $t('community.myFollowPage')
})

const data = ref<CommunityUserInfo[]>([])
const loading = ref(false)
const loadingMore = ref(false)
const noMore = ref(false)
const page = ref(1)

let listRequestId = 0

function normalizeListPayload(res: any): any[] {
  const raw = res?.data ?? res
  if (Array.isArray(raw)) return raw
  if (Array.isArray(raw?.list)) return raw.list
  if (Array.isArray(raw?.records)) return raw.records
  return []
}

function normalizeUser(item: any): CommunityUserInfo {
  const userId = item?.userId ?? item?.id
  return {
    ...item,
    userId: userId != null ? String(userId) : '',
    followed: !!(item?.followed ?? item?.followFlag)
  }
}

async function fetchPage(append = false) {
  if (!profileUserId.value) return
  if (append && (noMore.value || loading.value || loadingMore.value)) return

  const requestId = ++listRequestId

  if (!append) {
    loading.value = true
  } else {
    loadingMore.value = true
  }

  try {
    const params = {
      userId: profileUserId.value,
      page: page.value,
      pageSize: PAGE_SIZE
    }
    const res = currentTab.value === 'follow'
      ? await api_pageFollowers(params)
      : await api_pageFans(params)

    if (requestId !== listRequestId) return

    const list = normalizeListPayload(res).map(normalizeUser)
    if (append) {
      list.forEach(item => {
        if (!data.value.some(row => row.userId === item.userId)) {
          data.value.push(item)
        }
      })
    } else {
      data.value = list
    }
    noMore.value = !list.length || list.length < PAGE_SIZE
  } finally {
    if (requestId === listRequestId) {
      loading.value = false
      loadingMore.value = false
    }
  }
}

function init() {
  if (!profileUserId.value) return
  listRequestId++
  page.value = 1
  data.value = []
  noMore.value = false
  void fetchPage(false)
}

function onTabChange({ name }: { name: string | number }) {
  const tab = String(name) as FollowTab
  if (currentTab.value === tab) return
  currentTab.value = tab
  init()
}

function loadMore() {
  if (!isSelf.value || loading.value || loadingMore.value || noMore.value || !data.value.length) return
  page.value += 1
  void fetchPage(true)
}

watch(profileUserId, (userId, prevUserId) => {
  if (!userId || userId === prevUserId) return
  init()
})

onMounted(() => {
  init()
})
</script>

<template>
  <uni-layout name="default" :refresh="false">
    <template #title>
      <view class="follow-page__title">
        {{ pageTitle }}
      </view>
    </template>

    <view class="follow-page">
      <view class="follow-page__tabs">
        <wd-tabs
          :model-value="currentTab"
          slidable="always"
          @change="onTabChange"
        >
          <wd-tab name="follow" :title="$t('community.follow')" />
          <wd-tab name="fans" :title="$t('community.fans')" />
        </wd-tabs>
      </view>

      <scroll-view
        class="follow-page__scroll"
        scroll-y
        :show-scrollbar="false"
        @scrolltolower="loadMore"
      >
        <view class="follow-page__inner">
          <template v-if="loading">
            <view
              v-for="item in SKELETON_COUNT"
              :key="item"
              class="follow-page__skeleton"
            >
              <SkeletonCircle size="84" />
              <view class="follow-page__skeleton-info">
                <SkeletonText font="text-caption-1b" />
                <SkeletonText class="mt-8rpx" font="text-caption-2" />
              </view>
              <SkeletonText class="follow-page__skeleton-action" font="text-caption-1b" />
            </view>
          </template>

          <template v-else-if="data.length">
            <User
              v-for="item in data"
              :key="item.userId"
              class="follow-page__item"
              :user-info="item"
              :show-fans="false"
              :ellipsis-width="420"
            />

            <view v-if="!isSelf" class="follow-page__footer-tip">
              <view class="follow-page__footer-line" />
              <text class="follow-page__footer-text text-caption-2 color-text-300">
                {{ $t('community.noMoreFollowers') }}
              </text>
              <view class="follow-page__footer-line" />
            </view>

            <view v-else-if="noMore" class="follow-page__footer-tip">
              <view class="follow-page__footer-line" />
              <text class="follow-page__footer-text text-caption-2 color-text-300">
                {{ $t('common.noMoreData') }}
              </text>
              <view class="follow-page__footer-line" />
            </view>
          </template>

          <view v-else class="follow-page__empty">
            <v-empty
              :tip="currentTab === 'follow' ? $t('community.followEmptyTip') : $t('community.fansEmptyTip')"
            />
          </view>
        </view>
      </scroll-view>
    </view>
  </uni-layout>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.follow-page__title {
  max-width: 475rpx;
  .text-overflow-ellipsis(1);
}
.follow-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--v-bg-000);

  &__tabs {
    flex-shrink: 0;
    background: var(--v-bg-000);

    :deep(.wd-tabs__container) {
      display: none;
    }
  }

  &__scroll {
    flex: 1;
    min-height: 0;
    height: 0;
  }

  &__inner {
    padding: 0 32rpx 32rpx;
  }

  &__item {
    padding: 24rpx 0;
    border-bottom: 1px solid var(--v-border-200);

    &:last-of-type {
      border-bottom: none;
    }
  }

  &__skeleton {
    display: flex;
    align-items: center;
    gap: 32rpx;
    padding: 24rpx 0;
    border-bottom: 1px solid var(--v-border-200);
  }

  &__skeleton-info {
    flex: 1;
    min-width: 0;
  }

  &__skeleton-action {
    width: 112rpx;
    flex-shrink: 0;
  }

  &__footer-tip {
    display: flex;
    align-items: center;
    gap: 16rpx;
    padding: 32rpx 0 16rpx;
  }

  &__footer-line {
    flex: 1;
    height: 1px;
    background: var(--v-border-200);
  }

  &__footer-text {
    flex-shrink: 0;
    white-space: nowrap;
  }

  &__empty {
    padding: 80rpx 0;
  }
}
</style>
