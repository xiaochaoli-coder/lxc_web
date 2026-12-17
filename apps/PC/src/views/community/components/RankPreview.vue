<script setup lang="ts">
import { api_pageCreatorRank } from '@valulu/api/community'
import { LocaleType, StorageKeyType } from '@valulu/enums'
import { useRequest } from 'alova/client'
import dayjs from 'dayjs'
import { MessagePlugin } from 'tdesign-vue-next'
import Skeleton from '@/components/Skeleton'
import Tabs from '@/components/Tabs'
import { useAppStore } from '@/stores/app'
import { useCommunityStore } from '@/stores/community'
import { VLocalStorage } from '@/utils/storage'
import RankTips from './RankTips.vue'

const appStore = useAppStore()
const communityStore = useCommunityStore()
const router = useRouter()
const timeRange = ref<'week' | 'month' | 'quarter'>('week')
const rankTipsRef = useTemplateRef<InstanceType<typeof RankTips>>('rankTipsRef')
const timeRangeOptions = computed(() => {
  const options: { label: string, value: string }[] = []
  if (communityStore.activityConfig.weekEnabled) {
    options.push({ label: $t('community.rankWeek'), value: 'week' })
  }
  if (communityStore.activityConfig.monthEnabled) {
    options.push({ label: $t('community.rankMonth'), value: 'month' })
  }
  if (communityStore.activityConfig.quarterEnabled) {
    options.push({ label: $t('community.rankQuarter'), value: 'quarter' })
  }
  return options
})
const rankList = ref<any[]>([])
const nextRefreshTime = ref<number>(0)
const { loading: getCreatorRankLoading, send: getCreatorRank } = useRequest(() => api_pageCreatorRank({ type: timeRange.value, limit: 3 }), {
  immediate: false,
  initialData: () => [],
  middleware: (context, next) => {
    if (nextRefreshTime.value && dayjs().isBefore(dayjs(nextRefreshTime.value / 1000 * 1000))) {
      MessagePlugin.warning($t('community.creatorRankTipsWarning'))
      return
    }
    next()
  }
}).onSuccess((response: any) => {
  rankList.value = response.data.list
  nextRefreshTime.value = response.data.nextRefreshAt
})

const rankFirst = computed(() => rankList.value?.[0])
const rankSecond = computed(() => rankList.value?.[1])
const rankThird = computed(() => rankList.value?.[2])

onMounted(() => {
  timeRange.value = timeRangeOptions.value[0].value as 'week' | 'month' | 'quarter'
  getCreatorRank()
  handleRankTipsOpen()
})

watch(timeRange, () => {
  nextRefreshTime.value = 0
  getCreatorRank()
})

function handleRankClick(rank: any) {
  router.push({
    name: 'CommunityPersonalDetail',
    params: { id: rank.userId }
  })
}
function handleJumpToRank() {
  router.push({
    name: 'CommunityCreatorRank',
    query: {
      type: timeRange.value
    }
  })
}
function handleRankTipsOpen() {
  if (VLocalStorage.get(StorageKeyType.RANK_TIP_VISIBLE)) return
  rankTipsRef.value?.open()
}
</script>

<template>
  <div class="rank-preview-wrapper p-16px mb-16px" :class="{ 'is-dark': appStore.isDark }">
    <div class="rank-preview-header flex gap-10px items-start justify-between mb-20px" :class="{ 'flex-col': [LocaleType.VI_VN, LocaleType.EN_US].includes(appStore.locale) }">
      <div class="rank-title flex items-center gap-10px text-body-3b color-text-950 cursor-pointer">
        <span class="rank-title-text">{{ $t('community.creatorRank') }}</span>
      </div>
      <RankTips ref="rankTipsRef" />
    </div>
    <div v-if="timeRangeOptions.length > 1" class="flex justify-start">
      <Tabs v-model="timeRange" :options="timeRangeOptions" :space="false" />
    </div>
    <div class="rank-preview-content mb-8px">
      <template v-if="getCreatorRankLoading">
        <div class="rank-preview-list flex items-center gap-16px h-200px mb-16px">
          <div v-for="item in 3" :key="item" class="w-92px h-120px cursor-pointer">
            <Skeleton.Circle size="48" class="m-auto mb-16px" />
            <Skeleton.Paragraph font="text-caption-1b" row="3" />
          </div>
        </div>
      </template>
      <div v-else class="rank-preview-list flex items-end justify-center gap-16px h-200px mb-16px">
        <div v-if="rankSecond" class="rank-second w-92px h-120px p-16px pt-32px cursor-pointer" @click="handleRankClick(rankSecond)">
          <v-avatar :image="rankSecond.avatar" size="48" />
          <div class="rank-icon">
            <v-svg-icon icon="Crown1" size="24" color="#668CFF" />
          </div>
          <div class="user-info">
            <p class="username text-caption-1b color-text-950">
              {{ rankSecond.username }}
            </p>
            <p class="score text-caption-2 color-text-950">
              {{ rankSecond.score || 0 }}
            </p>
          </div>
          <div class="rank-number">
            <template v-if="appStore.isDark">
              <v-svg-icon icon="DarkNum2" size="36" />
            </template>
            <template v-else>
              <v-svg-icon icon="LightNum2" size="36" />
            </template>
          </div>
        </div>
        <div v-if="rankFirst" class="rank-first w-92px h-140px p-16px pt-32px cursor-pointer" @click="handleRankClick(rankFirst)">
          <v-avatar :image="rankFirst.avatar" size="48" />
          <div class="rank-icon">
            <v-svg-icon icon="Crown1" size="24" color="#FFD268" />
          </div>
          <div class="user-info">
            <p class="username text-caption-1b color-text-950">
              {{ rankFirst.username }}
            </p>
            <p class="text-caption-2 color-text-950">
              {{ rankFirst.score || 0 }}
            </p>
          </div>
          <div class="rank-number">
            <template v-if="appStore.isDark">
              <v-svg-icon icon="DarkNum1" size="36" />
            </template>
            <template v-else>
              <v-svg-icon icon="LightNum1" size="36" />
            </template>
          </div>
        </div>
        <div v-if="rankThird" class="rank-third w-92px h-100px p-16px pt-32px cursor-pointer" @click="handleRankClick(rankThird)">
          <v-avatar :image="rankThird.avatar" size="48" />
          <div class="rank-icon">
            <v-svg-icon icon="Crown1" size="24" color="#FFC197" />
          </div>
          <div class="user-info">
            <p class="username text-caption-1b color-text-950">
              {{ rankThird.username }}
            </p>
            <p class="text-caption-2 color-text-950">
              {{ rankThird.score || 0 }}
            </p>
          </div>
          <div class="rank-number">
            <template v-if="appStore.isDark">
              <v-svg-icon icon="DarkNum3" size="36" />
            </template>
            <template v-else>
              <v-svg-icon icon="LightNum3" size="36" />
            </template>
          </div>
        </div>
      </div>
    </div>
    <div class="rank-preview-tips text-caption-2 color-text-500 flex items-center justify-end mb-8px">
      {{ $t('community.creatorRankTips', { time: dayjs(nextRefreshTime / 1000 * 1000).format('HH:mm') }) }}
      <span class="flex items-center gap-4px cursor-pointer color-text-brand-1 text-caption-2 ml-8px" @click="getCreatorRank">
        <v-svg-icon
          icon="LineArrowSynchronize2"
          size="14px"
          :color="appStore.semanticColor.icon['brand-1']"
          :spin="getCreatorRankLoading"
        />
        {{ $t('community.refreshRank') }}
      </span>
    </div>
    <div class="rank-actions flex items-center justify-center gap-10px text-caption-1 color-text-brand-1 cursor-pointer" @click="handleJumpToRank">
      <span class="rank-actions-text">{{ $t('community.creatorRankAction') }}</span>
      <v-svg-icon icon="TaillessLineArrowRight1" size="16" :color="appStore.semanticColor.icon['brand-1']" />
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';
.rank-preview-wrapper {
  border: 1px solid var(--v-border-200);
  .rank-preview-content {
    .rank-preview-list {
      .rank-first,
      .rank-second,
      .rank-third {
        position: relative;
      }
      .t-avatar {
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        top: -24px;
      }
      .rank-number {
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        bottom: -5px;
        z-index: 1;
      }
      .rank-icon {
        position: absolute;
        left: 65%;
        transform: translateX(-50%);
        top: -36px;
      }
      .user-info {
        position: relative;
        z-index: 2;
        .username {
          max-width: 80px;
          .text-overflow-ellipsis(1);
        }
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
      }
    }
  }
  .rank-first {
    background: linear-gradient(180deg, #ffeefc 0%, #ffd268 100%);
  }
  .rank-second {
    background: linear-gradient(180deg, #d6e0ff 0%, #99b2ff 100%);
  }
  .rank-third {
    background: linear-gradient(180deg, #ffe6d5 0%, #ffc197 100%);
  }
  &.is-dark {
    .rank-first {
      background: linear-gradient(180deg, #a78025 0%, #f6b51e 100%);
    }
    .rank-second {
      background: linear-gradient(180deg, #3d6af2 0%, #3d6af2 100%);
    }
    .rank-third {
      background: linear-gradient(180deg, #b75310 0%, #ffa468 100%);
    }
  }
}
</style>
