<script setup lang="tsx">
import { api_pageCreatorRank } from '@valulu/api/community'
import { useRequest } from 'alova/client'
import dayjs from 'dayjs'
import { MessagePlugin } from 'tdesign-vue-next'
import Skeleton from '@/components/Skeleton'
import { useAppStore } from '@/stores/app'
import { useCommunityStore } from '@/stores/community'
import User from './components/User.vue'

const appStore = useAppStore()
const router = useRouter()
const route = useRoute()
const communityStore = useCommunityStore()
const currentTab = ref<'week' | 'month' | 'quarter'>(route.query.type as 'week' | 'month' | 'quarter' || 'week')
const creatorRankList = ref<any[]>([])
const limit = ref<number>(50)
const myUserInfo = computed(() => communityStore.userInfo)
const nextRefreshTime = ref<number>(0)
const myRank = computed(() => {
  return creatorRankList.value.find(item => item.userId === myUserInfo.value?.userId)?.rank || '--'
})
const myScore = computed(() => {
  return creatorRankList.value.find(item => item.userId === myUserInfo.value?.userId)?.score || $t('community.notInRank')
})

const { loading: getCreatorRankLoading, send: getCreatorRank } = useRequest(() => api_pageCreatorRank({ type: currentTab.value, limit: limit.value }), {
  immediate: false,
  initialData: [],
  middleware: (context, next) => {
    if (nextRefreshTime.value && dayjs().isBefore(dayjs(nextRefreshTime.value / 1000 * 1000))) {
      MessagePlugin.warning($t('community.creatorRankTipsWarning'))
      return
    }
    next()
  }
}).onSuccess((res: any) => {
  creatorRankList.value = res.data.list
  nextRefreshTime.value = res.data.nextRefreshAt
})
function goBack() {
  router.back()
}
function handleTabChange() {
  nextRefreshTime.value = 0
  getCreatorRank()
}
onMounted(() => {
  getCreatorRank()
})
</script>

<template>
  <div class="community-creator-rank-wrapper h-100%">
    <div class="go-back color-text-950 text-body-1b flex items-center gap-16px p-16px">
      <v-svg-icon icon="LineArrowLeftLarge1" size="24px" :color="appStore.semanticColor.icon['950']" class="cursor-pointer" @click="goBack" />
      {{ $t('community.creatorRankTitle') }}
    </div>
    <div class="creator-rank-tabs">
      <t-tabs v-model="currentTab" @change="handleTabChange">
        <t-tab-panel v-if="communityStore.activityConfig.weekEnabled" value="week" :label="$t('community.rankWeek')" />
        <t-tab-panel v-if="communityStore.activityConfig.monthEnabled" value="month" :label="$t('community.rankMonth')" />
        <t-tab-panel v-if="communityStore.activityConfig.quarterEnabled" value="quarter" :label="$t('community.rankQuarter')" />
      </t-tabs>
      <span class="refresh-rank flex items-center gap-4px cursor-pointer color-text-brand-1 text-caption-2 ml-8px" @click="getCreatorRank">
        <v-svg-icon
          icon="LineArrowSynchronize2"
          size="14px"
          :color="appStore.semanticColor.icon['brand-1']"
          :spin="getCreatorRankLoading"
        />
        {{ $t('community.refreshRank') }}
      </span>
    </div>
    <div class="creator-rank-list p-16px">
      <div class="my-rank pb-16px mb-16px">
        <User :user-info="myUserInfo" :show-fans="false" :show-introduction="false" :ellipsis-width="420" :rank="myRank" :score="myScore" />
      </div>
      <div class="creator-rank">
        <template v-if="getCreatorRankLoading">
          <div v-for="item in 50" :key="item" class="w-full flex flex-items-center gap-12px mb-16px">
            <Skeleton.Circle size="42" />
            <div class="flex-1">
              <Skeleton.Text font="text-caption-1b" />
              <Skeleton.Text font="text-caption-2" />
            </div>
          </div>
        </template>
        <template v-else>
          <User
            v-for="item in creatorRankList"
            :key="item.userId"
            :user-info="item"
            :show-fans="false"
            :show-introduction="false"
            :ellipsis-width="385"
            :rank="item.rank"
            :score="item.score"
            class="mb-24px"
          />
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';
.community-creator-rank-wrapper {
  .go-back {
    border-bottom: 1px solid var(--v-border-200);
  }
  .my-rank {
    border-bottom: 1px solid var(--v-border-200);
  }
  .creator-rank-list {
    height: calc(100% - 115px);
    overflow-y: auto;
    .scrollbar();
  }
  .creator-rank-tabs {
    position: relative;
    .refresh-rank {
      position: absolute;
      right: 16px;
      top: 50%;
      transform: translateY(-50%);
      z-index: 1;
    }
  }
}
</style>
