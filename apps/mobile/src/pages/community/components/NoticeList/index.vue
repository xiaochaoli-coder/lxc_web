<script setup lang="ts">
import type { NoticeTabKey } from '@/pages/community/components/NoticeList/types'
import { api_getFeedbackNoticeList, api_page } from '@valulu/api/community'
import { SkeletonCircle, SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
import NoticeListItem from '@/pages/community/components/NoticeList/NoticeListItem.vue'
import { NOTICE_TAB_NOTICE_TYPE, NoticeType } from '@/pages/community/components/NoticeList/types'

const props = defineProps<{
  tab: NoticeTabKey
}>()

const emit = defineEmits<{
  read: []
}>()

const PAGE_SIZE = 10
const SKELETON_COUNT = 6

const noticeType = computed(() => NOTICE_TAB_NOTICE_TYPE[props.tab])

const data = ref<any[]>([])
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

function getItemKey(item: any) {
  return item.ids ?? item.id ?? `${item.postCode}-${item.lastNoticeTime}`
}

async function fetchPage(append = false) {
  if (append && (noMore.value || loading.value || loadingMore.value)) return

  const requestId = ++listRequestId
  if (!append) {
    loading.value = true
  } else {
    loadingMore.value = true
  }

  try {
    const params = {
      page: page.value,
      pageSize: PAGE_SIZE,
      ...(noticeType.value === NoticeType.FEEDBACK
        ? {}
        : { noticeType: noticeType.value })
    }
    const currentTab = props.tab
    const res = noticeType.value === NoticeType.FEEDBACK
      ? await api_getFeedbackNoticeList(params)
      : await api_page(params)

    if (requestId !== listRequestId || currentTab !== props.tab) return

    const list = normalizeListPayload(res)
    if (append) {
      list.forEach((item: any) => {
        const key = getItemKey(item)
        if (!data.value.some(row => getItemKey(row) === key)) {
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

function reload() {
  listRequestId++
  page.value = 1
  data.value = []
  noMore.value = false
  void fetchPage(false)
}

function loadMore() {
  if (loading.value || loadingMore.value || noMore.value || !data.value.length) return
  page.value += 1
  void fetchPage(true)
}

function handleItemRead() {
  emit('read')
}

const showAvatar = computed(() => {
  return !['featured', 'follow', 'feedback'].includes(props.tab)
})

watch(
  () => props.tab,
  () => {
    reload()
  },
  { immediate: true }
)

defineExpose({ reload })
</script>

<template>
  <scroll-view
    class="notice-list"
    scroll-y
    :show-scrollbar="false"
    @scrolltolower="loadMore"
  >
    <view class="notice-list__inner">
      <template v-if="loading">
        <view
          v-for="item in SKELETON_COUNT"
          :key="item"
          class="notice-list__skeleton"
        >
          <view class="notice-list__skeleton-body">
            <SkeletonCircle size="72" />
            <view class="flex-1">
              <SkeletonText font="text-body-3b" />
              <SkeletonParagraph class="mt-12rpx" font="text-caption-1" row="2" />
            </view>
          </view>
        </view>
      </template>

      <template v-else-if="data.length">
        <NoticeListItem
          v-for="item in data"
          :key="getItemKey(item)"
          :data="item"
          :show-avatar="showAvatar"
          @read="handleItemRead"
        />
      </template>

      <view v-else class="notice-list__empty">
        <v-empty />
      </view>
    </view>
  </scroll-view>
</template>

<style scoped lang="less">
.notice-list {
  flex: 1;
  min-height: 0;
  height: 0;

  &__inner {
    padding: 0 32rpx 32rpx;
  }

  &__skeleton {
    display: flex;
    gap: 24rpx;
    padding: 32rpx 0;
    border-bottom: 1px solid var(--v-border-200);
  }

  &__skeleton-body {
    flex: 1;
    display: flex;
    gap: 16rpx;
    min-width: 0;
  }

  &__empty {
    padding: 80rpx 0;
  }
}
</style>
