<script setup lang="ts">
import type { CommunityUserInfo } from '@/pages/community/components/User/types'
import { api_getActivityConfig, api_pageCreatorRank } from '@valulu/api/community'
import { useRequest } from 'alova/client'
import dayjs from 'dayjs'
import { useRefresh } from '@/components/Refresh'
import { SkeletonCircle, SkeletonText } from '@/components/Skeleton'
import { useWotToast } from '@/hooks/useWotMessage'
import User from '@/pages/community/components/User/index.vue'
import { homeExtraPageContextKey } from '@/pages/home/components/Home/homeExtraPageContext'
import { useUserStore } from '@/stores/user'

const props = defineProps<{
  active: boolean
}>()

const CREATOR_RANK_LIMIT = 50
const SKELETON_COUNT = 10

const userStore = useUserStore()
const toast = useWotToast()
const homeExtraPageContext = inject(homeExtraPageContextKey, null)

const activityConfig = ref({
  weekEnabled: true,
  monthEnabled: true,
  quarterEnabled: true
})
const timeRange = ref<'week' | 'month' | 'quarter'>('week')
const creatorRankList = ref<any[]>([])
const nextRefreshTime = ref(0)

const timeRangeOptions = computed(() => {
  const options: Array<{ label: string, value: 'week' | 'month' | 'quarter' }> = []
  if (activityConfig.value.weekEnabled) {
    options.push({ label: $t('community.rankWeek'), value: 'week' })
  }
  if (activityConfig.value.monthEnabled) {
    options.push({ label: $t('community.rankMonth'), value: 'month' })
  }
  if (activityConfig.value.quarterEnabled) {
    options.push({ label: $t('community.rankQuarter'), value: 'quarter' })
  }
  return options
})

const myUserInfo = computed<CommunityUserInfo | null>(() => {
  if (!userStore.isLogin || !userStore.userInfo?.id) return null
  return {
    userId: userStore.userInfo.id,
    username: userStore.userInfo.username,
    icon: userStore.userInfo.icon
  }
})

const myRank = computed(() => {
  if (!myUserInfo.value) return '--'
  return creatorRankList.value.find(item => item.userId === myUserInfo.value?.userId)?.rank || '--'
})

const myScore = computed(() => {
  if (!myUserInfo.value) return $t('community.notInRank')
  return creatorRankList.value.find(item => item.userId === myUserInfo.value?.userId)?.score || $t('community.notInRank')
})

const scrollable = computed(() => {
  if (!homeExtraPageContext) return true
  return homeExtraPageContext.isExtraPageAtTop.value
})

const { send: fetchActivityConfig } = useRequest(api_getActivityConfig, {
  immediate: false
}).onSuccess((res: any) => {
  const data = res?.data ?? res
  if (!data) return
  activityConfig.value = {
    weekEnabled: !!data.weekEnabled,
    monthEnabled: !!data.monthEnabled,
    quarterEnabled: !!data.quarterEnabled
  }
})

const { loading, send: fetchCreatorRank } = useRequest(
  () => api_pageCreatorRank({ type: timeRange.value, limit: CREATOR_RANK_LIMIT }),
  {
    immediate: false,
    initialData: () => [],
    middleware: (_context, next) => {
      if (nextRefreshTime.value && dayjs().isBefore(dayjs(nextRefreshTime.value / 1000 * 1000))) {
        toast.warning($t('community.creatorRankTipsWarning'))
        return
      }
      next()
    }
  }
).onSuccess((res: any) => {
  const data = res?.data ?? res
  creatorRankList.value = data?.list ?? []
  nextRefreshTime.value = data?.nextRefreshAt ?? 0
})

function loadRankData() {
  if (!timeRangeOptions.value.length) return
  fetchCreatorRank()
}

function onScroll() {
  homeExtraPageContext?.checkExtraPageReachTop()
}

watch(timeRange, () => {
  nextRefreshTime.value = 0
  loadRankData()
})

watch(timeRangeOptions, options => {
  if (!options.length) return
  if (!options.some(item => item.value === timeRange.value)) {
    timeRange.value = options[0].value
  }
}, { immediate: true })

const { register, unregister } = useRefresh()
let refreshHandlerId: number | null = null

watch(
  () => props.active,
  isActive => {
    if (isActive) {
      if (refreshHandlerId === null) {
        refreshHandlerId = register(loadRankData)
      }
      void fetchActivityConfig()
      loadRankData()
      return
    }
    if (refreshHandlerId !== null) {
      unregister(refreshHandlerId)
      refreshHandlerId = null
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  if (refreshHandlerId !== null) {
    unregister(refreshHandlerId)
  }
})
</script>

<template>
  <scroll-view
    class="creator-rank"
    :scroll-y="scrollable"
    @scroll="onScroll"
  >
    <view class="creator-rank__inner">
      <view v-if="timeRangeOptions.length > 1" class="creator-rank__tabs">
        <view
          v-for="item in timeRangeOptions"
          :key="item.value"
          class="creator-rank__tab"
          :class="{ 'creator-rank__tab--active': timeRange === item.value }"
          @click="timeRange = item.value"
        >
          <text
            :class="timeRange === item.value ? 'text-caption-1b color-text-brand-1' : 'text-caption-1 color-text-500'"
          >
            {{ item.label }}
          </text>
        </view>
      </view>

      <view v-if="myUserInfo" class="creator-rank__my">
        <User
          :user-info="myUserInfo"
          :show-fans="false"
          :show-introduction="false"
          :ellipsis-width="420"
          :rank="myRank"
          :score="myScore"
        />
      </view>

      <view class="creator-rank__list">
        <template v-if="loading">
          <view
            v-for="item in SKELETON_COUNT"
            :key="item"
            class="creator-rank__skeleton"
          >
            <SkeletonText class="creator-rank__skeleton-rank" font="text-caption-1b" />
            <SkeletonCircle size="84" />
            <view class="creator-rank__skeleton-info">
              <SkeletonText font="text-caption-1b" />
            </view>
            <SkeletonText class="creator-rank__skeleton-score" font="text-caption-1b" />
          </view>
        </template>

        <template v-else-if="creatorRankList.length">
          <User
            v-for="item in creatorRankList"
            :key="item.userId"
            :user-info="item"
            :show-fans="false"
            :show-introduction="false"
            :ellipsis-width="385"
            :rank="item.rank"
            :score="item.score"
            class="creator-rank__item"
          />
        </template>

        <view v-else class="creator-rank__empty">
          <v-empty />
        </view>
      </view>
    </view>
  </scroll-view>
</template>

<style scoped lang="less">
.creator-rank {
  height: 100%;

  &__inner {
    padding: 0 32rpx 32rpx;
  }

  &__tabs {
    display: flex;
    align-items: center;
    gap: 24rpx;
    padding: 8rpx 0 32rpx;
  }

  &__tab {
    padding: 4rpx 10rpx;

    &--active {
      background: var(--v-bg-brand-1-light);
    }
  }

  &__my {
    padding: 16rpx 0 32rpx;
    border-bottom: 1px solid var(--v-border-200);
  }

  &__list {
    padding-top: 8rpx;
  }

  &__item {
    padding: 24rpx 0;
  }

  &__skeleton {
    display: flex;
    align-items: center;
    gap: 16rpx;
    padding: 24rpx 0;
  }

  &__skeleton-rank {
    width: 48rpx;
    flex-shrink: 0;
  }

  &__skeleton-info {
    flex: 1;
    min-width: 0;
  }

  &__skeleton-score {
    width: 96rpx;
    flex-shrink: 0;
  }

  &__empty {
    padding: 80rpx 0;
  }
}
</style>
