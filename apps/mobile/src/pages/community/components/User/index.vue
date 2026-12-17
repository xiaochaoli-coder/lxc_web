<script setup lang="ts">
import type { CommunityUserInfo } from './types'
import { api_follow, api_unfollow } from '@valulu/api/community'
import { useRequest } from 'alova/client'
import SvgIcon from '@/components/SvgIcon'
import { useWotDialog, useWotToast } from '@/hooks/useWotMessage'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $b } from '@/utils'
import { showLoginDialog } from '@/utils/alova'

const props = withDefaults(defineProps<{
  userInfo: CommunityUserInfo
  showFans?: boolean
  showIntroduction?: boolean
  ellipsisWidth?: number | string
  rank?: string | number
  score?: number | string
}>(), {
  showFans: true,
  showIntroduction: true,
  ellipsisWidth: 330
})

const appStore = useAppStore()
const userStore = useUserStore()
const router = useRouter()
const toast = useWotToast()
const dialog = useWotDialog()

const isFollowed = ref(!!props.userInfo?.followed)
const fansCount = ref(Number(props.userInfo?.fansCount ?? 0))

watch(() => props.userInfo?.followed, value => {
  isFollowed.value = !!value
}, { immediate: true })

watch(() => props.userInfo?.fansCount, value => {
  fansCount.value = Number(value ?? 0)
}, { immediate: true })

const ellipsisStyle = computed(() => {
  const width = props.ellipsisWidth
  if (typeof width === 'number') {
    return { maxWidth: `${width}rpx` }
  }
  return { maxWidth: width }
})

const avatarSrc = computed(() => props.userInfo?.icon || props.userInfo?.avatar || '/static/my/avatar.png')

const isSelf = computed(() => props.userInfo?.userId === userStore.userInfo?.id)

const showMeTag = computed(() => {
  return props.rank !== undefined
    && props.rank !== ''
    && props.userInfo?.userId === userStore.userInfo?.id
})

function parsePositiveIntRank(value: string | number | undefined) {
  if (value === undefined || value === '') return null
  const trimmed = String(value).trim()
  if (!/^\d+$/.test(trimmed)) return null
  return Number(trimmed)
}

const rankNumber = computed(() => parsePositiveIntRank(props.rank))

const crownColor = computed(() => {
  if (rankNumber.value === 1) return appStore.semanticColor.state.yellow['500']
  if (rankNumber.value === 2) return appStore.semanticColor.icon['300']
  if (rankNumber.value === 3) return appStore.semanticColor.state.warning['200']
  return appStore.semanticColor.state.yellow['500']
})

const { loading: followLoading, send: follow } = useRequest(() => api_follow({
  followeeId: props.userInfo.userId
}), {
  immediate: false
}).onSuccess(() => {
  isFollowed.value = true
  fansCount.value += 1
  toast.success($t('community.followSuccess'))
})

const { loading: unfollowLoading, send: unfollow } = useRequest(() => api_unfollow({
  followeeId: props.userInfo.userId
}), {
  immediate: false
}).onSuccess(() => {
  isFollowed.value = false
  fansCount.value = Math.max(0, fansCount.value - 1)
  toast.success($t('community.unfollowSuccess'))
})

const actionLoading = computed(() => followLoading.value || unfollowLoading.value)

async function handleFollow() {
  if (!userStore.isLogin || isSelf.value || actionLoading.value) return
  if (isFollowed.value) {
    try {
      await dialog.confirm({
        title: $t('community.unfollow'),
        msg: $t('community.unfollowTip', { username: props.userInfo?.username }),
        confirmButtonText: $t('community.cancelFollow'),
        cancelButtonText: $t('common.cancel')
      })
      await unfollow()
    } catch {
      // cancelled
    }
    return
  }
  await follow()
}

function handleJumpPersonalDetail() {
  if (!userStore.isLogin) {
    showLoginDialog()
    return
  }
  const userId = props.userInfo?.userId
  if (!userId) return
  router.push({
    path: '/pages/community/Personal',
    query: { userId: String(userId) }
  })
}
</script>

<template>
  <view class="community-user">
    <view class="community-user__main">
      <view v-if="rank !== undefined && rank !== ''" class="community-user__rank">
        <view
          v-if="rankNumber !== null && rankNumber >= 1 && rankNumber <= 3"
          class="community-user__crown"
        >
          <SvgIcon
            icon="Crown1"
            size="56"
            :color="crownColor"
            class="community-user__crown-icon"
          />
          <text
            class="community-user__crown-num text-caption-2b"
            :style="{ color: appStore.semanticColor.icon['static-0'] }"
          >
            {{ rankNumber }}
          </text>
        </view>
        <text v-else class="text-caption-1b color-text-950">
          {{ rank }}
        </text>
      </view>

      <image
        class="community-user__avatar"
        :src="avatarSrc"
        mode="aspectFill"
        @click.stop="handleJumpPersonalDetail"
      />

      <view class="community-user__info">
        <view class="community-user__name-row" @click.stop="handleJumpPersonalDetail">
          <text class="community-user__name text-caption-1b color-text-950" :style="ellipsisStyle">
            {{ userInfo?.username }}
          </text>
          <text v-if="showMeTag" class="community-user__me text-caption-3 color-text-brand-1">
            {{ $t('community.me') }}
          </text>
        </view>
        <text
          v-if="showFans"
          class="community-user__fans text-caption-2 color-text-500"
          :style="ellipsisStyle"
        >
          {{ $b(fansCount).toFormatKMB({ decimalPlaces: 0 }) }}
          <text class="color-text-500">
            {{ $t('community.fans') }}
          </text>
        </text>
        <text
          v-if="showIntroduction"
          class="community-user__intro text-caption-2 color-text-500"
          :style="ellipsisStyle"
        >
          {{ userInfo?.introduction }}
        </text>
      </view>
    </view>

    <view class="community-user__action">
      <template v-if="rank !== undefined && rank !== ''">
        <text
          v-if="Number(score) > 0"
          class="text-caption-1b color-text-950"
        >
          {{ score }}
        </text>
        <text v-else class="text-caption-2 color-text-500">
          {{ score }}
        </text>
      </template>
      <wd-button
        v-else
        size="small"
        :type="isFollowed ? 'info' : 'primary'"
        :loading="actionLoading"
        :disabled="isSelf"
        style="width: 132rpx;"
        @click.stop="handleFollow"
      >
        {{ actionLoading ? '' : isFollowed ? $t('community.unfollow') : $t('community.follow') }}
      </wd-button>
    </view>
  </view>
</template>

<style scoped lang="less">
.community-user {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  width: 100%;

  &__main {
    display: flex;
    align-items: center;
    gap: 32rpx;
    flex: 1;
    min-width: 0;
  }

  &__rank {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 48rpx;
    height: 48rpx;
    flex-shrink: 0;
  }

  &__crown {
    position: relative;
    width: 48rpx;
    height: 48rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__crown-icon {
    position: absolute;
    left: 0;
    top: 0;
    transform: rotate(-30deg);
  }

  &__crown-num {
    position: relative;
    z-index: 1;
    padding-top: 12rpx;
    padding-left: 4rpx;
    line-height: 1;
  }

  &__avatar {
    width: 84rpx;
    height: 84rpx;
    border-radius: 50%;
    flex-shrink: 0;
    background: var(--v-bg-100);
  }

  &__info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4rpx;
  }

  &__name-row {
    display: flex;
    align-items: center;
    gap: 8rpx;
    min-width: 0;
  }

  &__name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__me {
    flex-shrink: 0;
    height: 32rpx;
    padding: 0 16rpx;
    line-height: 32rpx;
    background-color: var(--v-bg-brand-1-light);
  }

  &__fans,
  &__intro {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__action {
    width: 112rpx;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: 16rpx;
  }
}
</style>
