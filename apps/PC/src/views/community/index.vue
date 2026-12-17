<script setup lang="ts">
import Page from '@/components/Page'
import { FadeTransition } from '@/components/Transition'
import { useAppStore } from '@/stores/app'
import { useCommunityStore } from '@/stores/community'
import { useUserStore } from '@/stores/user'
import Advertisement from './components/Advertisement.vue'
import CoinInfo from './components/CoinInfo.vue'
import DynamicScrollbar from './components/DynamicScrollbar.vue'
import FeedBackTips from './components/FeedBackTips.vue'
import FollowUser from './components/FollowUser.vue'
import LeftNav from './components/LeftNav.vue'
import RankPreview from './components/RankPreview.vue'
import RecommendList from './components/RecommendList.vue'
import TopicPreview from './components/TopicPreview.vue'
import { useCommunityDynamicScrollbar } from './hook/useCommunityDynamicScrollbar'

const appStore = useAppStore()
const userStore = useUserStore()
const route = useRoute()
const communityStore = useCommunityStore()
const rightExpandRef = useTemplateRef<HTMLDivElement>('rightExpandRef')
provide('rightExpandRef', rightExpandRef)
const communityLayoutWrapperRef = useTemplateRef<HTMLElement>('communityLayoutWrapperRef')
provide('communityLayoutWrapperRef', readonly(communityLayoutWrapperRef))

const communityLayoutWrapperScrollbarRef = useTemplateRef<HTMLDivElement>('communityLayoutWrapperScrollbarRef')

onMounted(() => {
  communityStore.getUserInfo()
  communityStore.getActivityConfig()
  userStore.genUUid()
  useCommunityDynamicScrollbar(communityLayoutWrapperScrollbarRef)
})
const showRankPreview = computed(() => {
  return communityStore.activityConfig.weekEnabled || communityStore.activityConfig.monthEnabled || communityStore.activityConfig.quarterEnabled
})
const isTopicPage = computed(() => route.name === 'CommunityTopic')
const isFeedbackPage = computed(() => ['CommunityFeedback', 'CommunityFeedbackDetail'].includes(route.name as string))
</script>

<template>
  <div ref="communityLayoutWrapperScrollbarRef" class="community-layout-wrapper">
    <DynamicScrollbar />
    <Page min-width="780" safe-area-width="0" safe-area-height="0">
      <template #default="{ size }">
        <div ref="communityLayoutWrapperRef" class="community-layout-wrapper flex" :class="`${size}-mode`">
          <div class="layout-left-nav">
            <LeftNav />
          </div>
          <div class="layout-center-conent">
            <router-view v-slot="{ Component }">
              <FadeTransition>
                <component :is="Component" :key="`${$route.fullPath}-${appStore.locale}`" />
              </FadeTransition>
            </router-view>
          </div>
          <div v-if="isFeedbackPage" ref="rightExpandRef" class="layout-right-expand">
            <FeedBackTips />
          </div>
          <div v-else ref="rightExpandRef" class="layout-right-expand">
            <Advertisement v-if="!isTopicPage" />
            <!-- <MarketSentiment v-if="!isTopicPage" class="h-192px mb-16px" /> -->
            <RankPreview v-if="showRankPreview && !isTopicPage" />
            <TopicPreview :title="$t('community.topicPreviewTitle')" :limit="isTopicPage ? 10 : 5" />
            <RecommendList v-if="userStore.isLogin && !isTopicPage" :title="$t('community.recommendFollowText')" :show-introduction="false" />
          </div>
          <FollowUser />
          <CoinInfo />
        </div>
      </template>
    </Page>
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';
.community-layout-wrapper {
  height: calc(100vh - 64px);
  justify-content: center;
  position: relative;
  overflow: hidden;
  .layout-left-nav {
    flex: 1;
    min-width: 100px;
    max-width: 240px;
  }
  .layout-center-conent {
    width: 650px;
  }
  .layout-right-expand {
    width: 400px;
    height: 100%;
    overflow: auto;
    .scrollbar(_, 0);
    padding: 12px 20px;
    border-left: 1px solid var(--v-border-200);
  }
}
@media screen and (max-width: 1200px) {
  .community-layout-wrapper {
    .layout-left-nav {
      max-width: 100px;
    }
  }
}
@media screen and (max-width: 1050px) {
  .community-layout-wrapper {
    justify-content: center;
    .layout-right-expand {
      display: none;
    }
    .layout-center-conent {
      border-right: 1px solid var(--v-border-200);
    }
  }
}
@media screen and (max-width: 780px) {
  .community-layout-wrapper {
    .layout-center-conent {
      border-left: 1px solid var(--v-border-200);
    }
    .layout-left-nav {
      display: none;
    }
  }
}
</style>
