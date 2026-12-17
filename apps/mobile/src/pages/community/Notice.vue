<script setup lang="ts">
import type { NoticeTabKey } from '@/pages/community/components/NoticeList/types'
import {
  api_markAllAsReadByType,
  api_markAllFeedbackNoticeAsRead,
  api_updateNoticeCount
} from '@valulu/api/community'
import NoticeList from '@/pages/community/components/NoticeList/index.vue'
import { NOTICE_TAB_NOTICE_TYPE, NoticeType } from '@/pages/community/components/NoticeList/types'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import { showLoginDialog } from '@/utils/alova'

definePage({
  layout: false
})

const userStore = useUserStore()

const tabOptions: Array<{ key: NoticeTabKey, label: string }> = [
  { key: 'reposted', label: $t('community.reposted') },
  { key: 'comment', label: $t('community.commentAndReply') },
  { key: 'featured', label: $t('community.featured') },
  { key: 'follow', label: $t('community.follow') },
  { key: 'feedback', label: $t('community.feedbackNotice') }
]

const currentTab = ref<NoticeTabKey>('reposted')
const noticeListRef = useTemplateRef<InstanceType<typeof NoticeList>>('noticeList')
const readAllLoading = ref(false)
const noticeCount = ref<Record<string, number>>({})

const TAB_BADGE_DOT = { isDot: true, type: 'danger' as const }

const countKeyMap: Partial<Record<NoticeTabKey, string>> = {
  reposted: 'repostCount',
  comment: 'commentCount',
  featured: 'featuredPickCount',
  follow: 'followCount',
  feedback: 'feedbackNoticeCount'
}

const tabBadgePropsMap = computed(() => {
  const map: Partial<Record<NoticeTabKey, typeof TAB_BADGE_DOT>> = {}
  tabOptions.forEach(item => {
    const key = countKeyMap[item.key]
    const count = key ? Number(noticeCount.value[key] ?? 0) : 0
    if (count > 0) {
      map[item.key] = TAB_BADGE_DOT
    }
  })
  return map
})

async function fetchNoticeCount() {
  if (!userStore.isLogin) {
    noticeCount.value = {}
    return
  }
  try {
    const res = await api_updateNoticeCount()
    const raw = res?.data ?? res ?? {}
    const result: Record<string, number> = {}
    Object.keys(raw).forEach(key => {
      result[key] = Number(raw[key] ?? 0)
    })
    noticeCount.value = result
  } catch {
    noticeCount.value = {}
  }
}

async function handleReadAll() {
  if (readAllLoading.value || !userStore.isLogin) return
  readAllLoading.value = true
  try {
    if (NOTICE_TAB_NOTICE_TYPE[currentTab.value] === NoticeType.FEEDBACK) {
      await api_markAllFeedbackNoticeAsRead()
    } else {
      await api_markAllAsReadByType({ noticeType: 0 })
    }
    noticeListRef.value?.reload()
    await fetchNoticeCount()
  } catch (error) {
    console.error(error)
  } finally {
    readAllLoading.value = false
  }
}

function handleItemRead() {
  void fetchNoticeCount()
}

onMounted(() => {
  if (!userStore.isLogin) {
    showLoginDialog()
    return
  }
  void fetchNoticeCount()
})
</script>

<template>
  <uni-layout name="default" :refresh="false">
    <template #title>
      {{ $t('route.Notice') }}
    </template>
    <template #options>
      <text
        class="notice-page__read-all text-caption-1 color-text-brand-1"
        :class="{ 'notice-page__read-all--disabled': readAllLoading }"
        @click="handleReadAll"
      >
        {{ $t('layout.readAll') }}
      </text>
    </template>

    <view class="notice-page">
      <view class="notice-page__tabs">
        <wd-tabs
          v-model="currentTab"
          slidable="always"
        >
          <wd-tab
            v-for="item in tabOptions"
            :key="item.key"
            :name="item.key"
            :title="item.label"
            :badge-props="tabBadgePropsMap[item.key]"
          />
        </wd-tabs>
      </view>

      <NoticeList
        ref="noticeList"
        :key="currentTab"
        :tab="currentTab"
        @read="handleItemRead"
      />
    </view>
  </uni-layout>
</template>

<style scoped lang="less">
.notice-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--v-bg-000);

  &__read-all {
    &--disabled {
      opacity: 0.6;
    }
  }

  &__tabs {
    flex-shrink: 0;

    :deep(.wd-tabs__container) {
      display: none;
    }
  }
}
</style>
