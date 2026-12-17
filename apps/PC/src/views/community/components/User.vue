<script setup lang="tsx">
import { api_follow, api_unfollow } from '@valulu/api/community'
import { useRequest } from 'alova/client'
import { MessagePlugin } from 'tdesign-vue-next'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import ComfirmDialog from './ComfirmDialog.vue'

interface UserInfo {
  userId: string
  username: string
  introduction: string
  icon: string
  followed: boolean
  fansCount: number
  followCount: number
  rank: string | number
  score: number | string
  avatar: string
}
const props = withDefaults(defineProps<{
  userInfo: UserInfo
  showFans?: boolean
  showIntroduction?: boolean
  ellipsisWidth?: number
  rank?: string | number
  score?: number | string
}>(), {
  showFans: true,
  showIntroduction: true,
  ellipsisWidth: 165
})

const appStore = useAppStore()
const userStore = useUserStore()
const router = useRouter()
const isFollowed = ref<boolean>(props.userInfo?.followed || false)
const fansCount = ref<number>(props.userInfo?.fansCount || 0)
const cancelDialog = useTemplateRef<InstanceType<typeof ComfirmDialog>>('cancelDialog')

function parsePositiveIntRank(value: string | undefined) {
  if (value === undefined || value === '') return null
  const trimmed = String(value).trim()
  if (!/^\d+$/.test(trimmed)) return null
  return Number(trimmed)
}

function RenderRank() {
  const raw = props.rank
  if (raw === undefined || raw === '') {
    return <span class="text-caption-1b color-text-950" />
  }
  const rankNum = parsePositiveIntRank(String(raw))
  if (rankNum !== null && rankNum >= 1 && rankNum <= 3) {
    const crownColor = rankNum === 1
      ? appStore.semanticColor.state.yellow['500']
      : rankNum === 2
        ? appStore.semanticColor.icon['300']
        : appStore.semanticColor.state.warning['200']
    return (
      <div class="relative h-24px w-24px shrink-0 flex items-center justify-center">
        <v-svg-icon icon="Crown1" size="28" color={crownColor} class="rank-icon absolute left-0 top-0" />
        <span
          class="relative z-1 text-caption-2b leading-none pt-6px pl-2px"
          style={{ color: appStore.semanticColor.icon['static-0'] }}
        >
          {rankNum}
        </span>
      </div>
    )
  }
  if (rankNum !== null && rankNum > 3) {
    return <span class="text-caption-1b color-text-950">{rankNum}</span>
  }
  return <span class="text-caption-1b color-text-950">{raw}</span>
}

const { loading: followLoading, send: follow } = useRequest(() => api_follow({
  followeeId: props.userInfo.userId
}), {
  immediate: false
}).onSuccess(() => {
  isFollowed.value = true
  fansCount.value = fansCount.value + 1
  MessagePlugin.success($t('community.followSuccess'))
})

const { loading: unfollowLoading, send: unfollow } = useRequest(() => api_unfollow({
  followeeId: props.userInfo.userId
}), {
  immediate: false
}).onSuccess(() => {
  isFollowed.value = false
  fansCount.value = fansCount.value - 1 < 0 ? 0 : fansCount.value - 1
  MessagePlugin.success($t('community.unfollowSuccess'))
})

function handleFollow() {
  if (isFollowed.value) {
    cancelDialog.value?.open()
  } else {
    follow()
  }
}
function handleJumpPersonalDetail() {
  router.push({
    name: 'CommunityPersonalDetail',
    params: { id: props.userInfo.userId }
  })
}
</script>

<template>
  <div class="w-full flex items-center gap-8px justify-between">
    <div class="user-avatar flex items-center gap-8px">
      <template v-if="rank">
        <div class="flex items-center justify-center w-24px h-24px mr-8px">
          <RenderRank />
        </div>
      </template>
      <div class="w-42px h-42px cursor-pointer" @click="handleJumpPersonalDetail">
        <v-avatar shape="circle" size="42px" :image="userInfo?.icon || userInfo?.avatar" />
      </div>
      <div>
        <p class="username flex items-center gap-4px text-caption-1b color-text-950 cursor-pointer" @click="handleJumpPersonalDetail">
          <span class="username-text" :style="{ maxWidth: `${ellipsisWidth}px` }">{{ userInfo?.username }}</span>
          <span v-if="rank && userInfo?.userId === userStore.userInfo?.id" class="rank-me text-caption-3 color-text-brand-1">
            {{ $t('community.me') }}
          </span>
        </p>
        <p v-if="showFans" class="fans-count text-caption-2 color-text-500" :style="{ maxWidth: `${ellipsisWidth}px` }">
          {{ $b(Number(fansCount)).toFormatKMB({ decimalPlaces: 0 }) }}
          <span class="color-text-500">{{ $t('community.fans') }}</span>
        </p>
        <p v-if="showIntroduction" class="introduction text-caption-2 color-text-500" :style="{ maxWidth: `${ellipsisWidth}px` }">
          {{ userInfo?.introduction }}
        </p>
      </div>
    </div>
    <div class="flex items-center gap-8px">
      <template v-if="rank">
        <div class="flex items-start gap-8px">
          <div v-if="Number(score) > 0" class="rank-number flex items-center gap-8px text-caption-1b color-text-950">
            {{ score }}
          </div>
          <div v-else class="rank-score text-caption-2 color-text-500">
            {{ score }}
          </div>
        </div>
      </template>
      <template v-else>
        <t-button
          :theme="isFollowed ? 'default' : 'primary'"
          size="small" class="w-80px"
          :loading="followLoading || unfollowLoading"
          :disabled="userInfo?.userId === userStore.userInfo?.id"
          @click="handleFollow()"
        >
          {{ isFollowed ? $t('community.unfollow') : $t('community.follow') }}
        </t-button>
        <!-- <t-dropdown trigger="click" placement="bottom">
          <span class="icon-wrapper cursor-pointer">
            <NativeSvgIcon icon="More1" size="20px" :fixed-color="false" :color="appStore.semanticColor.icon['500']" />
          </span>
          <t-dropdown-menu>
            <t-dropdown-item>
              <div class="del-operate flex items-center gap-8px color-text-950 text-body-3 mb-8px">
                <v-svg-icon icon="More1" size="24px" :fixed-color="false" :color="appStore.semanticColor.icon['500']" />
                {{ $t('community.follow') }}
              </div>
            </t-dropdown-item>
          </t-dropdown-menu>
        </t-dropdown> -->
      </template>
    </div>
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
@import '@/styles/mixin.less';
.username {
  .username-text {
    .text-overflow-ellipsis(1);
  }
  .rank-me {
    display: inline-block;
    height: 16px;
    padding: 0 8px;
    line-height: 16px;
    background-color: var(--v-bg-brand-1-light);
  }
}
.introduction {
  .text-overflow-ellipsis(1);
}
.icon-wrapper {
  display: inline-block;
  width: 32px;
  height: 32px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--v-border-200);
}
</style>

<style lang="less">
.rank-icon {
  transform: rotateZ(-30deg);
}
</style>
