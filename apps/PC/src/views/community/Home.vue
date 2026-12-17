<script setup lang="ts">
import type { CommunityPostListBrowseExpose } from './hook/useCommunityBrowseCache'
import { api_getPagePost, api_getPinedPost, api_pageFollow } from '@valulu/api/community'
import { PostStatus, StorageKeyType } from '@valulu/enums'
import { useRequest } from 'alova/client'
import { onBeforeRouteLeave } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { useCommunityStore } from '@/stores/community'
import { useUserStore } from '@/stores/user'
import { VLocalStorage } from '@/utils/storage'
import Post from './components/Post/index.vue'
import PostDialog from './components/PostDialog.vue'
import PostInput from './components/PostInput/index.vue'
import PostList from './components/PostList.vue'
import RecommendList from './components/RecommendList.vue'
import Refresh from './components/Refresh.vue'
import { useCommunityBrowseCache } from './hook/useCommunityBrowseCache'
import { useTempPost } from './hook/useTempPost'
import { bumpPostTimeIfBeforeApril23 } from './utils'

const userStore = useUserStore()
const appStore = useAppStore()
const route = useRoute()
const router = useRouter()
const communityStore = useCommunityStore()
const browseCache = useCommunityBrowseCache()
const { onUpdateTempPost } = useTempPost()
const postDailog = useTemplateRef<InstanceType<typeof PostDialog>>('postDialog')
const refresh = useTemplateRef<InstanceType<typeof Refresh>>('refresh')
const postListRef = useTemplateRef<InstanceType<typeof PostList>>('postList')
const postList = ref<any[]>([])
const pinedPostList = ref<any[]>([])
const pageSize = ref<number>(10)
// 顶部帖子的code，用于查询下一页
const cursor = ref<string>('')
const timeCursor = ref<string>('')
const moreLoading = ref<boolean>(false)
const pageLoading = ref<boolean>(false)
const noMore = ref<boolean>(false)
const currentTab = ref<string>(route.params.tab as string || 'home')
const sortMode = ref<'latest' | 'hot'>('latest')
const page = ref<number>(1)
const sortOptions = computed(() => [
  {
    content: $t('community.newest'),
    value: 'latest'
  },
  {
    content: $t('community.hottest'),
    value: 'hot'
  }
])
// 顶部临时展示帖子|文章，用户发帖成功后，会更新此值
const tempTopPost = ref<any>(null)
const topPost = computed(() => {
  if (!postList.value.length) return {}

  return postList.value.filter((item: any) => item.topWeight === 0)[0]
})

const getPagePostParams = computed(() => {
  if (currentTab.value === 'follow') {
    return {
      timeCursor: timeCursor.value,
      pageSize: 10
    }
  }
  if (sortMode.value === 'hot') {
    return {
      size: pageSize.value,
      page: page.value,
      sortMode: sortMode.value
    }
  }
  return {
    cursor: cursor.value,
    timeCursor: timeCursor.value,
    size: pageSize.value
  }
})
const showRefresh = computed(() => {
  return postList.value.length && currentTab.value !== 'follow'
})
const showPostInput = computed(() => {
  return userStore.isLogin
})

const { send: pagePost } = useRequest(() => currentTab.value === 'follow' ? api_pageFollow(getPagePostParams.value) : api_getPagePost(getPagePostParams.value), {
  immediate: false,
  initialData: () => [],
  middleware: async (context: any, next) => {
    moreLoading.value = true
    if (!userStore.isLogin) {
      context.method.data.clientUuid = VLocalStorage.get(StorageKeyType.USER_UUID)
    }
    if (currentTab.value === 'featured') {
      context.method.data.featured = true
    }
    next()
  }
}).onSuccess((res: any) => {
  pageLoading.value = false
  moreLoading.value = false
  const list = currentTab.value === 'follow' ? res.data.list : res.data
  // 如果游标为空(重新加载了数据)，则清空关注数据缓存
  if (!cursor.value || !timeCursor.value) {
    communityStore.userFollowInfoMap.clear()
  }
  if (list.length) {
    cursor.value = list[list.length - 1].postCode
    timeCursor.value = list[list.length - 1].publishTime
    // 更新列表
    list.forEach((item: any) => {
      if (!postList.value.some((newItem: any) => newItem.postCode === item.postCode)) {
        postList.value.push(item)
      }
    })
    postList.value.forEach(bumpPostTimeIfBeforeApril23)
  } else {
    noMore.value = true
  }
})

// 获取置顶帖子
const { send: getPinedPost } = useRequest(() => api_getPinedPost({}), {
  immediate: false,
  initialData: () => [],
  middleware: async (context: any, next) => {
    if (!userStore.isLogin) {
      context.method.data.clientUuid = VLocalStorage.get(StorageKeyType.USER_UUID)
    }
    next()
  }
}).onSuccess((res: any) => {
  pinedPostList.value = res.data
})

function handleWrapperScrollBottom() {
  if (moreLoading.value || noMore.value) return
  if (sortMode.value === 'hot') {
    page.value++
  }
  pagePost()
}

// 转发
function handleRelay(info: any) {
  postDailog.value?.open(null, info)
}
function applyTempPostFromPayload(data: any) {
  if (!showPostInput.value || currentTab.value !== 'index') return
  // 临时展示帖子，只展示一层转发
  if (data.forwardPost && data.forwardPost.forwardPost) {
    data.forwardPost.forwardPost = null
  }
  tempTopPost.value = {
    contentText: data.content,
    contentHtml: data.content,
    postType: data.postType,
    mediaList: data.mediaList || [],
    forwardPost: data.forwardPost,
    createTime: new Date().getTime(),
    author: communityStore.userInfo,
    commentEnabled: 1,
    featured: 0,
    status: PostStatus.RELEASED,
    postCode: data.postCode,
    commentCount: 0,
    likeCount: 0,
    repostsCount: 0,
    shareCount: 0,
    viewCount: 0,
    postTitle: data.title || ''
  }
}
// 刷新列表
async function handleRefresh() {
  communityStore.clearHomeBrowseCache()
  cursor.value = ''
  timeCursor.value = ''
  postList.value = []
  pageLoading.value = true
  tempTopPost.value = null
  noMore.value = false
  page.value = 1
  if (sortMode.value === 'hot') {
    stopRefreshTimer()
  } else {
    startRefreshTimer()
  }
  if (currentTab.value !== 'follow') {
    await getPinedPost()
  }
  await pagePost()
  if (currentTab.value === 'follow') return
  postList.value = [...pinedPostList.value, ...postList.value]
}

function handleSortChange(value: any) {
  if (sortMode.value === value.value) return
  sortMode.value = value.value
  handleRefresh()
}

function handleTabChange() {
  communityStore.clearHomeBrowseCache()
  router.push({ name: route.name, params: { tab: currentTab.value } })
}

let refreshTimer: ReturnType<typeof setInterval> | null = null

function startRefreshTimer() {
  refreshTimer = setInterval(() => {
    refresh.value?.getNewPostCount()
  }, 10000)
}
function stopRefreshTimer() {
  if (refreshTimer) {
    clearInterval(refreshTimer)
    refreshTimer = null
  }
}
let stopUpdateTempPost: (() => void) | undefined

onBeforeRouteLeave(async to => {
  if (browseCache.shouldSaveBrowseOnLeave(to)) {
    communityStore.setHomeBrowseCache({
      pathTab: currentTab.value,
      postList: [...postList.value],
      cursor: cursor.value,
      timeCursor: timeCursor.value,
      noMore: noMore.value,
      sortMode: sortMode.value,
      page: page.value,
      scroll: await browseCache.captureScroll(postListRef.value as CommunityPostListBrowseExpose | undefined)
    })
    communityStore.setHomeBrowseRestoreIntent(true)
  } else {
    communityStore.clearHomeBrowseCache()
  }
})

onMounted(() => {
  const restored = browseCache.tryConsumeHomeRestore(route)
  if (restored) {
    browseCache.applyHomeCacheToRefs(
      { postList, cursor, timeCursor, noMore, sortMode, page },
      restored
    )
    currentTab.value = restored.pathTab
    pageLoading.value = false
    moreLoading.value = false
    communityStore.handleShowReplyInput('')
    stopUpdateTempPost = onUpdateTempPost(applyTempPostFromPayload)
    if (restored.sortMode !== 'hot' && restored.pathTab !== 'follow') {
      startRefreshTimer()
    } else {
      stopRefreshTimer()
    }
    nextTick(() => browseCache.restoreScroll(postListRef.value as CommunityPostListBrowseExpose | undefined, restored.scroll))
    return
  }
  handleRefresh()
  communityStore.handleShowReplyInput('')
  stopUpdateTempPost = onUpdateTempPost(applyTempPostFromPayload)
})
onBeforeUnmount(() => {
  stopUpdateTempPost?.()
  stopRefreshTimer()
})
</script>

<template>
  <div class="community-home-wrapper">
    <PostList ref="postList" :page-loading="pageLoading" :more-loading="moreLoading" :post-list="postList" :no-more="noMore" @load-more="handleWrapperScrollBottom" @relay="handleRelay">
      <template #extra>
        <PostInput v-show="showPostInput" />
        <div class="filter-wrapper">
          <t-tabs v-model="currentTab" @change="handleTabChange">
            <t-tab-panel value="index" :label="$t('community.recommend')" />
            <t-tab-panel value="featured" :label="$t('community.featured')" />
            <t-tab-panel v-if="userStore.isLogin" value="follow" :label="$t('community.follow')" />
          </t-tabs>
          <div v-if="currentTab !== 'follow'" class="sort-dropdown">
            <t-dropdown :options="sortOptions" trigger="click" class="sort-dropdown-wrapper" :min-column-width="65" :max-column-width="65" @click="handleSortChange">
              <t-space>
                <t-button variant="text">
                  <span class="text-caption-1 color-text-950">
                    {{ sortMode === 'latest' ? $t('community.newest') : $t('community.hottest') }}
                  </span>
                  <template #suffix>
                    <v-svg-icon icon="Down" size="14" :color="appStore.semanticColor.icon['950']" />
                  </template>
                </t-button>
              </t-space>
            </t-dropdown>
          </div>
        </div>
        <Refresh v-if="showRefresh" ref="refresh" :top-post="topPost" :is-featured="currentTab === 'featured'" @refresh="handleRefresh" />
        <template v-if="tempTopPost">
          <Post :info="tempTopPost" is-temp />
        </template>
      </template>
      <template v-if="currentTab === 'follow' && !postList.length" #empty>
        <div class="follow-empty-wrapper p-16px">
          <RecommendList :title="$t('community.recommendFollow')" :show-fans="false" :border="false" :size="10" :ellipsis-width="450" />
        </div>
      </template>
    </PostList>
    <PostDialog ref="postDialog" />
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';
.community-home-wrapper {
  height: 100%;
  padding-bottom: 16px;
  .scroll-view {
    height: 100%;
  }
  .filter-wrapper {
    position: relative;
    .sort-dropdown {
      position: absolute;
      right: 0;
      top: 10px;
      z-index: 1;
    }
  }
}
</style>
