<script setup lang="ts">
import type { PointHomeNavIntent } from '@/stores/pointStayRoute'
import Tabs from '@/components/Tabs'
import { useComponentLifecycle } from '@/hooks/useLifecycle'
import { usePointStayRouteStore } from '@/stores/pointStayRoute'
import { useUserStore } from '@/stores/user'
import CreatorRank from './CreatorRank.vue'
import Entry from './Entry.vue'
import Featured from './Featured.vue'
import FeedbackPage from './FeedbackPage.vue'
import Follow from './Follow.vue'
import Home from './Home.vue'
import TopicRank from './TopicRank.vue'

const props = defineProps<{
  pointNavIntent?: PointHomeNavIntent | null
}>()

const userStore = useUserStore()
const pointStayRouteStore = usePointStayRouteStore()

type CommunityTab = 'home' | 'featured' | 'topic' | 'follow' | 'rank' | 'feedback'

const COMMUNITY_TABS: CommunityTab[] = ['home', 'featured', 'topic', 'follow', 'rank', 'feedback']

function resolveCommunityTab(tab?: string): CommunityTab {
  if (tab && COMMUNITY_TABS.includes(tab as CommunityTab))
    return tab as CommunityTab
  return 'home'
}

const currentTab = ref<CommunityTab>(resolveCommunityTab(props.pointNavIntent?.communityTab))

function syncStayRoute(tab: CommunityTab) {
  if (tab === 'featured') {
    pointStayRouteStore.registerRoute('communityFeatured')
    return
  }
  if (props.pointNavIntent?.communityTab === 'featured')
    return
  pointStayRouteStore.clearRouteIfMatches('communityFeatured')
}

const options = computed(() => {
  const items: Array<{ value: 'home' | 'featured' | 'topic' | 'follow' | 'rank' | 'feedback', label: string }> = [
    { value: 'home', label: $t('community.recommend') },
    { value: 'featured', label: $t('community.featured') }
  ]
  if (userStore.isLogin) {
    items.push({ value: 'follow', label: $t('community.follow') })
    items.push({ value: 'topic', label: $t('community.topicRankPageTitle') })
    items.push({ value: 'rank', label: $t('community.creatorRankTab') })
    items.push({ value: 'feedback', label: $t('route.Feedback') })
  } else {
    items.push({ value: 'topic', label: $t('community.topicRankPageTitle') })
    items.push({ value: 'rank', label: $t('community.creatorRankTab') })
    items.push({ value: 'feedback', label: $t('route.Feedback') })
  }
  return items
})

watch(
  () => props.pointNavIntent?.communityTab,
  tab => {
    if (tab && COMMUNITY_TABS.includes(tab as CommunityTab))
      currentTab.value = tab as CommunityTab
  },
  { immediate: true }
)

watch(currentTab, tab => {
  void nextTick(() => {
    syncStayRoute(tab)
  })
}, { immediate: true })

const { onShow } = useComponentLifecycle()

onShow(() => {
  syncStayRoute(currentTab.value)
})

onUnmounted(() => {
  pointStayRouteStore.clearRouteIfMatches('communityFeatured')
})

watch(
  () => userStore.isLogin,
  loggedIn => {
    if (!loggedIn && currentTab.value === 'follow') {
      currentTab.value = 'home'
    }
  }
)
</script>

<template>
  <view class="community-home">
    <Tabs
      v-model="currentTab"
      :options="options"
      size="small"
      :font-size-transition="false"
    />
    <view class="community-home__panel">
      <Home v-if="currentTab === 'home'" :active="currentTab === 'home'" />
      <Featured v-if="currentTab === 'featured'" :active="currentTab === 'featured'" />
      <Follow v-if="currentTab === 'follow'" :active="currentTab === 'follow'" />
      <TopicRank v-if="currentTab === 'topic'" :active="currentTab === 'topic'" />
      <CreatorRank v-if="currentTab === 'rank'" :active="currentTab === 'rank'" />
      <FeedbackPage v-if="currentTab === 'feedback'" :active="currentTab === 'feedback'" />
      <Entry />
    </view>
  </view>
</template>

<style scoped lang="less">
.community-home {
  display: flex;
  flex-direction: column;
  height: var(--extra-page-height);
  padding: 16rpx 0rpx 0;
  background: var(--v-bg-000);

  :deep(.tabs-inner) {
    padding: 0 32rpx;
  }

  &__panel {
    flex: 1;
    min-height: 0;
    margin-top: 16rpx;
    overflow: hidden;
    position: relative;
  }
}
</style>
