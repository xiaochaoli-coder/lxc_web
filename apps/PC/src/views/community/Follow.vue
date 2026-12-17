<script setup lang="ts">
import { api_pageFans, api_pageFollowers } from '@valulu/api/community'
import { useRequest } from 'alova/client'
import Empty from '@/components/Empty'
import ScrollView from '@/components/ScrollView'
import Skeleton from '@/components/Skeleton'
import { useAppStore } from '@/stores/app'
import { useCommunityStore } from '@/stores/community'
import User from './components/User.vue'

const appStore = useAppStore()
const communityStore = useCommunityStore()
const route = useRoute()
const router = useRouter()
const pageSize = ref<number>(20)
const page = ref<number>(1)
const data = ref<any[]>([])
const pageLoading = ref<boolean>(false)
const noMore = ref<boolean>(false)
const currentTab = ref<string>(route.query.tab as string || 'follow')
const isSelf = computed(() => {
  return communityStore.userInfo?.userId === route.params.id as string
})
const myFollowPageTitle = computed(() => {
  return currentTab.value === 'follow' ? $t('community.myFollowPage') : $t('community.myFansPage')
})
const queryParams = computed(() => ({
  userId: route.params.id as string,
  page: page.value,
  pageSize: isSelf.value ? pageSize.value : 20
}))
function goBack() {
  router.back()
}
const { loading: loadMoreLoading, send: getPage } = useRequest(() => currentTab.value === 'follow' ? api_pageFollowers(queryParams.value) : api_pageFans(queryParams.value), {
  immediate: false,
  initialData: () => []
}).onSuccess((res: any) => {
  data.value = [...data.value, ...res.data.list]
  pageLoading.value = false
  if (res.data.list.length === 0) {
    noMore.value = true
  }
})
function init() {
  pageLoading.value = true
  noMore.value = false
  data.value = []
  page.value = 1
  getPage()
}
onMounted(() => {
  init()
})
function handleScrollToBottom() {
  if (!isSelf.value) return
  if (pageLoading.value || loadMoreLoading.value || data.value.length === 0 || noMore.value) return
  page.value++
  getPage()
}
</script>

<template>
  <div class="community-follow-wrapper h-100%">
    <div class="go-back color-text-950 text-body-1b flex items-center gap-16px p-16px">
      <v-svg-icon icon="LineArrowLeftLarge1" size="24px" :color="appStore.semanticColor.icon['950']" class="cursor-pointer" @click="goBack" />
      <span class="username">
        {{ isSelf ? myFollowPageTitle : route.query.name }}
      </span>
    </div>
    <div class="follow-tab-wrapper">
      <t-tabs v-model="currentTab" @change="init">
        <t-tab-panel value="follow" :label="$t('community.follow')" />
        <t-tab-panel value="fans" :label="$t('community.fans')" />
      </t-tabs>
    </div>
    <ScrollView @scroll-to-bottom="handleScrollToBottom">
      <template v-if="pageLoading">
        <div v-for="item in pageSize" :key="item" class="w-full flex flex-items-center gap-12px mb-16px px-16px">
          <Skeleton.Circle size="42" />
          <div class="flex-1">
            <Skeleton.Text font="text-caption-1b" />
            <Skeleton.Text font="text-caption-2" />
          </div>
        </div>
      </template>
      <template v-else-if="data.length">
        <div class="flex flex-col gap-16px p-16px">
          <template v-for="item in data" :key="item.userId">
            <User :user-info="item" :show-fans="false" :ellipsis-width="450" />
          </template>
        </div>
        <t-divider v-if="noMore">
          <span class="text-caption-2 color-text-300">
            {{ $t('common.noMoreData') }}
          </span>
        </t-divider>
        <t-divider v-if="!isSelf">
          <span class="text-caption-2 color-text-300">
            {{ $t('community.noMoreFollowers') }}
          </span>
        </t-divider>
      </template>
      <template v-else>
        <Empty :tip="currentTab === 'follow' ? $t('community.followEmptyTip') : $t('community.fansEmptyTip')" />
      </template>
    </ScrollView>
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.community-follow-wrapper {
  .scroll-view {
    height: calc(100% - 120px);
  }
  .username {
    max-width: 500px;
    .text-overflow-ellipsis(1);
  }
}
</style>
