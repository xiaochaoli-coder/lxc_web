<script lang="ts" setup>
import { api_markAllAsReadByType, api_markAllFeedbackNoticeAsRead } from '@valulu/api/community'
import { useCommunityStore } from '@/stores/community'
import { $t } from '@/utils'
import NoticeList, { NoticeType, useReadAll } from './components/NoticeList'

const currentTab = ref(2)

const communityStore = useCommunityStore()
const { readAll } = useReadAll()

async function handleReadAll() {
  try {
    if (currentTab.value === 6) {
      await api_markAllFeedbackNoticeAsRead()
    } else {
      await api_markAllAsReadByType({ noticeType: 0 })
    }
    readAll({})
    await communityStore.updateNoticeCount()
  } catch (err) {
    console.error(err)
  }
}
</script>

<template>
  <div class="notice">
    <div class="header pos-relative">
      <div class="color-text-950 text-body-1b">
        {{ $t('route.Notice') }}
      </div>
      <div class="pos-absolute right-20px top-100% h-48px flex flex-items-center z-100">
        <t-link hover="color" theme="primary" @click="handleReadAll">
          {{ $t('layout.readAll') }}
        </t-link>
      </div>
    </div>
    <t-tabs v-model="currentTab">
      <!-- <t-tab-panel :value="1">
        <template #label>
          <span class="notice-tab-label">
            {{ $t('community.like') }}
            <i v-if="communityStore.noticeCount.likeCount > 0" class="notice-tab-dot" />
          </span>
        </template>
        <NoticeList :notice-type="NoticeType.LIKE" />
      </t-tab-panel> -->
      <t-tab-panel :value="2">
        <template #label>
          <span class="notice-tab-label">
            {{ $t('community.reposted') }}
            <i v-if="communityStore.noticeCount.repostCount > 0" class="notice-tab-dot" />
          </span>
        </template>
        <NoticeList :notice-type="NoticeType.REPOSTED" />
      </t-tab-panel>
      <t-tab-panel :value="3">
        <template #label>
          <span class="notice-tab-label">
            {{ $t('community.commentAndReply') }}
            <i v-if="communityStore.noticeCount.commentCount > 0" class="notice-tab-dot" />
          </span>
        </template>
        <NoticeList :notice-type="NoticeType.COMMIT" />
      </t-tab-panel>
      <t-tab-panel :value="4">
        <template #label>
          <span class="notice-tab-label">
            {{ $t('community.featured') }}
            <i v-if="communityStore.noticeCount.featuredPickCount > 0" class="notice-tab-dot" />
          </span>
        </template>
        <NoticeList :notice-type="NoticeType.FEATURED_PICK" :show-avatar="false" />
      </t-tab-panel>
      <t-tab-panel :value="5">
        <template #label>
          <span class="notice-tab-label">
            {{ $t('community.follow') }}
            <i v-if="communityStore.noticeCount.followCount > 0" class="notice-tab-dot" />
          </span>
        </template>
        <NoticeList :notice-type="NoticeType.FOLLOW" :show-avatar="false" />
      </t-tab-panel>
      <t-tab-panel :value="6">
        <template #label>
          <span class="notice-tab-label">
            {{ $t('community.feedbackNotice') }}
            <i v-if="communityStore.noticeCount.feedbackNoticeCount > 0" class="notice-tab-dot" />
          </span>
        </template>
        <NoticeList :notice-type="NoticeType.FEEDBACK" :show-avatar="false" />
      </t-tab-panel>
    </t-tabs>
  </div>
</template>

<style lang="less" scoped>
.notice {
  height: 100%;

  .header {
    padding: 20px 20px 0;
    //border-bottom: 1px solid var(--v-border-200);
  }

  :deep(.t-tabs) {
    height: calc(100% - 32px - 20px);
  }

  :deep(.t-tabs__content) {
    height: calc(100% - 48px);
  }

  :deep(.t-tab-panel) {
    height: 100%;
  }

  :deep(.t-tabs__nav-container) {
    padding: 0 20px;
  }

  /* 红点绝对定位，不占宽度，避免显隐时 tab 抖动 */
  :deep(.t-tabs__nav-item) {
    overflow: visible;
  }

  .notice-tab-label {
    position: relative;
    display: inline-block;
  }

  .notice-tab-dot {
    position: absolute;
    top: 50%;
    left: 100%;
    width: 6px;
    height: 6px;
    margin-left: 4px;
    border-radius: 50%;
    background-color: var(--v-state-error-500);
    transform: translateY(-50%);
    pointer-events: none;
  }
}
</style>
