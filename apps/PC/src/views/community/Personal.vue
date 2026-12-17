<script setup lang="ts">
import type { CommunityPostListBrowseExpose } from './hook/useCommunityBrowseCache'
import type { CommunityBrowseListScrollPayload } from '@/types/community-browse-cache'
import { api_follow, api_getPostPageMe, api_getProfilePinnedPost, api_getUserInfo, api_unfollow } from '@valulu/api/community'
import { PostType, StorageKeyType } from '@valulu/enums'
import { useRequest } from 'alova/client'
import { MessagePlugin } from 'tdesign-vue-next'
import { onBeforeRouteLeave } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { useCommunityStore } from '@/stores/community'
import { useUserStore } from '@/stores/user'
import { VLocalStorage } from '@/utils/storage'
import ComfirmDialog from './components/ComfirmDialog.vue'
import PersonInfoEdit from './components/PersonInfoEdit.vue'
import PostList from './components/PostList.vue'
import { useCommunityBrowseCache } from './hook/useCommunityBrowseCache'
import { useFeedbackPostList } from './hook/useFeedbackPostList'
import { bumpPostTimeIfBeforeApril23 } from './utils'

const pageType = {
  ALL: 1,
  IMG_TEXT: 2,
  FORWARD: 3,
  VIDEO: 4,
  DRAFT: 5,
  FEEDBACK: 6
}
const currentTab = ref<number>(1)
const userStore = useUserStore()
const appStore = useAppStore()
const communityStore = useCommunityStore()
const browseCache = useCommunityBrowseCache()
const route = useRoute()
const router = useRouter()
const postListRef = useTemplateRef<InstanceType<typeof PostList>>('postList')
const postList = ref<any[]>([])
const pinedPostList = ref<any[]>([])
const userInfo = ref<any>(null)
const pageSize = ref<number>(10)
// 顶部帖子的code，用于查询下一页
const cursor = ref<string>('')
const timeCursor = ref<string>('')
const moreLoading = ref<boolean>(false)
const pageLoading = ref<boolean>(false)
const noMore = ref<boolean>(false)
const cancelDialog = useTemplateRef<InstanceType<typeof ComfirmDialog>>('cancelDialog')

const isSelf = computed(() => {
  return route.name === 'CommunityPersonal'
})

const feedbackPostList = useFeedbackPostList({
  cacheMode: 'personal',
  listState: { postList, pageLoading, moreLoading, noMore },
  getExtraQuery: () => {
    if (currentTab.value !== pageType.FEEDBACK || !isSelf.value) return {}
    const userId = userStore.userInfo?.id
    return userId ? { authorId: userId } : {}
  }
})
const {
  topicOptions,
  currentTopicName,
  loadTopicsAndList,
  fetchTopicList,
  applyPersonalFeedbackCache,
  getPersonalFeedbackCacheSlice
} = feedbackPostList

function handleFeedbackTopicChange(value: any) {
  feedbackPostList.handleTopicChange(value)
}

const { loading: followLoading, send: follow } = useRequest(() => api_follow({
  followeeId: userInfo.value?.userId
}), {
  immediate: false
}).onSuccess(() => {
  if (communityStore.userFollowInfoMap.has(userInfo.value?.userId as string)) {
    communityStore.userFollowInfoMap.get(userInfo.value?.userId as string)!.followFlag = true
    communityStore.userFollowInfoMap.get(userInfo.value?.userId as string)!.fansCount = userInfo.value.fansCount + 1
  } else {
    communityStore.userFollowInfoMap.set(userInfo.value?.userId as string, {
      icon: userInfo.value.icon,
      username: userInfo.value.username,
      introduction: userInfo.value.introduction,
      userId: userInfo.value.userId,
      followCount: userInfo.value.followCount,
      fansCount: userInfo.value.fansCount + 1,
      followFlag: true
    })
  }
  communityStore.userFollowInfoMap.get(userInfo.value?.userId as string)!.followFlag = true
  communityStore.userFollowInfoMap.get(userInfo.value?.userId as string)!.fansCount = userInfo.value.fansCount + 1
  userInfo.value.followFlag = true
  userInfo.value.fansCount = userInfo.value.fansCount + 1
  MessagePlugin.success($t('community.followSuccess'))
})
const { loading: unfollowLoading, send: unfollow } = useRequest(() => api_unfollow({
  followeeId: userInfo.value?.userId
}), {
  immediate: false
}).onSuccess(() => {
  if (communityStore.userFollowInfoMap.has(userInfo.value?.userId as string)) {
    communityStore.userFollowInfoMap.get(userInfo.value?.userId as string)!.followFlag = false
    communityStore.userFollowInfoMap.get(userInfo.value?.userId as string)!.fansCount = userInfo.value.fansCount - 1 < 0 ? 0 : userInfo.value.fansCount - 1
  } else {
    communityStore.userFollowInfoMap.set(userInfo.value?.userId as string, {
      icon: userInfo.value.icon,
      username: userInfo.value.username,
      introduction: userInfo.value.introduction,
      userId: userInfo.value.userId,
      followCount: userInfo.value.followCount,
      fansCount: userInfo.value.fansCount - 1 < 0 ? 0 : userInfo.value.fansCount - 1,
      followFlag: false
    })
  }
  userInfo.value.followFlag = false
  userInfo.value.fansCount = userInfo.value.fansCount - 1 < 0 ? 0 : userInfo.value.fansCount - 1
  MessagePlugin.success($t('community.unfollowSuccess'))
})

function handleFollow() {
  if (userInfo.value.followFlag) {
    cancelDialog.value?.open()
  } else {
    follow()
  }
}
const { send: getPinedPost } = useRequest(() => api_getProfilePinnedPost({
  authorId: isSelf.value ? userStore.userInfo?.id as string : route.params.id as string
}), {
  immediate: false,
  middleware: async (context: any, next) => {
    if (!userStore.isLogin) {
      context.method.data.clientUuid = VLocalStorage.get(StorageKeyType.USER_UUID)
    }
    next()
  }
}).onSuccess((res: any) => {
  pinedPostList.value = res.data
})
async function getPagePost() {
  moreLoading.value = true
  const params: any = {
    cursor: cursor.value,
    timeCursor: timeCursor.value,
    size: pageSize.value,
    draftFlag: currentTab.value === pageType.DRAFT ? 1 : 0,
    forwardFlag: currentTab.value === pageType.FORWARD ? 1 : 0,
    postType: [pageType.IMG_TEXT, pageType.VIDEO].includes(currentTab.value) ? currentTab.value === pageType.IMG_TEXT ? PostType.TEXT_IMG : PostType.VIDEO : '',
    authorId: isSelf.value ? '' : route.params.id as string
  }
  if (!isSelf.value && !userStore.isLogin) {
    params.clientUuid = VLocalStorage.get(StorageKeyType.USER_UUID)
  }
  try {
    const list = await api_getPostPageMe(params)
    if (list.length) {
      // 更新游标
      cursor.value = list[list.length - 1].postCode
      timeCursor.value = list[list.length - 1].publishTime
      postList.value = [...postList.value, ...list]
    } else {
      noMore.value = true
    }
    postList.value.forEach(bumpPostTimeIfBeforeApril23)
  } catch (error) {
  } finally {
    moreLoading.value = false
    pageLoading.value = false
  }
}
async function getUserInfo() {
  if (!userStore.isLogin) return
  userInfo.value = await api_getUserInfo(isSelf.value ? userStore.userInfo?.id as string : route.params.id as string)
}
function handleWrapperScrollBottom() {
  if (moreLoading.value || noMore.value) return
  if (currentTab.value === pageType.FEEDBACK) {
    feedbackPostList.handleLoadMore()
    return
  }
  getPagePost()
}

function goBack() {
  router.back()
}
async function refresh() {
  communityStore.clearPersonalBrowseCache()
  pageLoading.value = true
  postList.value = []
  cursor.value = ''
  timeCursor.value = ''
  noMore.value = false
  getUserInfo()
  if (currentTab.value === pageType.FEEDBACK) {
    await loadTopicsAndList()
    return
  }
  if (currentTab.value !== pageType.DRAFT) {
    await getPinedPost()
  }
  getPagePost()
  if (currentTab.value !== pageType.DRAFT) {
    postList.value = [...pinedPostList.value, ...postList.value]
  }
}
const personInfoEdit = useTemplateRef<InstanceType<typeof PersonInfoEdit>>('personInfoEdit')
function handleEdit() {
  personInfoEdit.value?.open()
}
function handleFollowers(tab: 'follow' | 'fans') {
  router.push({ name: 'CommunityFollow', params: { id: userInfo.value?.userId }, query: { tab, name: userInfo.value?.username } })
}

const skipTabWatchOnce = ref(false)
let personalBrowseScrollToRestore: CommunityBrowseListScrollPayload | null = null
const restored = browseCache.tryConsumePersonalRestore(route, isSelf.value)
if (restored) {
  browseCache.applyPersonalCacheToRefs(
    { postList, cursor, timeCursor, noMore, userInfo, currentTab },
    restored
  )
  if (restored.currentTab === pageType.FEEDBACK) {
    applyPersonalFeedbackCache(restored)
    void fetchTopicList()
  }
  pageLoading.value = false
  moreLoading.value = false
  skipTabWatchOnce.value = true
  personalBrowseScrollToRestore = restored.scroll
  void getUserInfo()
}

watch(() => currentTab.value, () => {
  if (skipTabWatchOnce.value) {
    skipTabWatchOnce.value = false
    return
  }
  refresh()
}, { immediate: true })

onBeforeRouteLeave(async to => {
  if (browseCache.shouldSaveBrowseOnLeave(to)) {
    communityStore.setPersonalBrowseCache({
      routeUserKey: browseCache.personalRouteUserKey(route, isSelf.value),
      currentTab: currentTab.value,
      postList: [...postList.value],
      cursor: cursor.value,
      timeCursor: timeCursor.value,
      noMore: noMore.value,
      userInfo: userInfo.value,
      scroll: await browseCache.captureScroll(postListRef.value as CommunityPostListBrowseExpose | undefined),
      ...(currentTab.value === pageType.FEEDBACK ? getPersonalFeedbackCacheSlice() : {})
    })
    communityStore.setPersonalBrowseRestoreIntent(true)
  } else {
    communityStore.clearPersonalBrowseCache()
  }
})

onMounted(() => {
  if (personalBrowseScrollToRestore) {
    const scroll = personalBrowseScrollToRestore
    personalBrowseScrollToRestore = null
    browseCache.restoreScroll(postListRef.value as CommunityPostListBrowseExpose | undefined, scroll)
  }
})
</script>

<template>
  <div class="community-personal-wrapper pb-16px flex flex-col">
    <div class="personal-post-list flex-1 min-h-0">
      <PostList
        ref="postList"
        :page-loading="pageLoading"
        :more-loading="moreLoading"
        :post-list="postList"
        :no-more="noMore"
        :can-operate="isSelf"
        :is-feedback="currentTab === pageType.FEEDBACK"
        @load-more="handleWrapperScrollBottom"
        @refresh="refresh"
      >
        <template #extra>
          <div class="header p-20px pt-0px">
            <div class="go-back color-text-950 text-body-1b flex items-center gap-16px mb-16px">
              <v-svg-icon icon="LineArrowLeftLarge1" size="24px" :color="appStore.semanticColor.icon['950']" class="cursor-pointer" @click="goBack" />
              <span class="header-username">
                {{ isSelf ? $t('community.myPage') : userInfo?.username }}
              </span>
            </div>
            <div :style="{ backgroundImage: `url(${userInfo?.backgroundImage})` }" class="personal-bg mb-16px" />
            <div v-if="userInfo" class="personal-info flex pl-166px mb-32px">
              <div class="personal-avatar">
                <v-avatar shape="circle" size="110px" :image="userInfo?.icon" />
              </div>
              <div class="flex flex-1 items-center justify-between gap-32px h-45px pt-16px">
                <div class="flex flex-col">
                  <p class="username text-body-1b color-text-950">
                    {{ userInfo?.username }}
                  </p>
                  <t-tooltip :content="userInfo?.introduction">
                    <p class="introduction text-body-3 color-text-500">
                      {{ userInfo?.introduction }}
                    </p>
                  </t-tooltip>
                </div>
                <t-button v-if="userStore.isLogin && isSelf" theme="default" class="w-120px" @click="handleEdit">
                  {{ $t('community.editPage') }}
                </t-button>
                <t-button
                  v-if="userStore.isLogin && !isSelf"
                  :theme="userInfo?.followFlag ? 'default' : 'primary'"
                  class="w-120px"
                  :loading="followLoading || unfollowLoading"
                  @click="handleFollow"
                >
                  {{ userInfo?.followFlag ? $t('community.unfollow') : $t('community.follow') }}
                </t-button>
              </div>
            </div>
            <div v-if="userInfo" class="personal-data flex items-center gap-24px">
              <div class="flex items-center gap-6px" @click="handleFollowers('fans')">
                <span class="text-body-2b color-text-950 cursor-pointer">{{ $b(Number(userInfo?.fansCount)).toFormatKMB({ decimalPlaces: 0 }) }}</span>
                <span class="text-body-3 color-text-500">{{ $t('community.fans') }}</span>
              </div>
              <div class="flex items-center gap-6px" @click="handleFollowers('follow')">
                <span class="text-body-2b color-text-950 cursor-pointer">{{ $b(Number(userInfo?.followCount)).toFormatKMB({ decimalPlaces: 0 }) }}</span>
                <span class="text-body-3 color-text-500">{{ $t('community.follow') }}</span>
              </div>
              <div class="flex items-center gap-6px">
                <span class="text-body-2b color-text-950">{{ $b(Number(userInfo?.likeCount)).toFormatKMB({ decimalPlaces: 0 }) }}</span>
                <span class="text-body-3 color-text-500">{{ $t('community.like') }}</span>
              </div>
              <div class="flex items-center gap-6px">
                <span class="text-body-2b color-text-950">{{ $b(Number(userInfo?.repostsCount)).toFormatKMB({ decimalPlaces: 0 }) }}</span>
                <span class="text-body-3 color-text-500">{{ $t('community.reposted') }}</span>
              </div>
              <!-- <div class="flex items-center gap-6px">
                <span class="text-body-2b color-text-950">{{ $b(Number(userInfo?.shareCount)).toFormatKMB({ decimalPlaces: 0 }) }}</span>
                <span class="text-body-3 color-text-500">{{ $t('community.share') }}</span>
              </div> -->
            </div>
          </div>
          <t-tabs v-model="currentTab" class="personal-tabs flex flex-col flex-1 min-h-0">
            <t-tab-panel :value="pageType.ALL" :label="$t('community.all')" />
            <t-tab-panel :value="pageType.IMG_TEXT" :label="$t('community.imgText')" />
            <t-tab-panel :value="pageType.FORWARD" :label="$t('community.forward')" />
            <t-tab-panel :value="pageType.VIDEO" :label="$t('community.video')" />
            <t-tab-panel v-if="isSelf" :value="pageType.DRAFT" :label="$t('community.draft')" />
            <t-tab-panel v-if="isSelf" :value="pageType.FEEDBACK" :label="$t('community.feedback')" />
          </t-tabs>
          <div
            v-if="currentTab === pageType.FEEDBACK && topicOptions.length"
            class="filter-wrapper p-8px mb-12px"
          >
            <t-dropdown
              :options="topicOptions"
              trigger="click"
              class="topic-dropdown-wrapper"
              @click="handleFeedbackTopicChange"
            >
              <t-space>
                <t-button variant="text">
                  <span class="text-caption-1 color-text-950">
                    {{ currentTopicName }}
                  </span>
                  <template #suffix>
                    <v-svg-icon icon="Down" size="14" :color="appStore.semanticColor.icon['950']" />
                  </template>
                </t-button>
              </t-space>
            </t-dropdown>
          </div>
        </template>
      </PostList>
    </div>
    <PersonInfoEdit ref="personInfoEdit" :user-info="userInfo" @save="getUserInfo" />
    <ComfirmDialog
      ref="cancelDialog"
      icon="WarningTriangle"
      :icon-color="appStore.semanticColor.state.warning['500']"
      :tip="$t('community.unfollowTip', { username: userInfo?.username })"
      :confirm-text="$t('common.confirm')"
      @save="unfollow"
    />
  </div>
</template>

<style scoped lang="less">
.community-personal-wrapper {
  @import '@/styles/mixin.less';
  height: 100%;
  .header {
    .header-username {
      max-width: 500px;
      .text-overflow-ellipsis(1);
    }
    .personal-bg {
      width: 100%;
      height: 180px;
      background-color: var(--v-bg-brand-1);
      background-size: cover;
      background-position: center;
      background-repeat: no-repeat;
    }
    .personal-info {
      position: relative;
      .personal-avatar {
        position: absolute;
        left: 24px;
        top: -62px;
        border: 8px solid var(--v-bg-000);
        border-radius: 50%;
      }
    }
  }
  .personal-tabs {
    flex: 0 0 auto;
  }
  .personal-post-list {
    min-height: 0;
  }
  .filter-wrapper {
    border-bottom: 1px solid var(--v-border-200);
  }
  .t-tabs {
    .t-tabs__content {
      display: none;
    }
  }
  .community-personal-content {
    height: 100%;
  }
  .username {
    max-width: 280px;
    .text-overflow-ellipsis(1);
  }
  .introduction {
    max-width: 280px;
    .text-overflow-ellipsis(2);
  }
}
</style>
