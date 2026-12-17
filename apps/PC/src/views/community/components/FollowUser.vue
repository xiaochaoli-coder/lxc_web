<script setup lang="ts">
import { api_follow, api_unfollow } from '@valulu/api/community'
import { useRequest } from 'alova/client'
import { MessagePlugin } from 'tdesign-vue-next'
import { useAppStore } from '@/stores/app'
import { useCommunityStore } from '@/stores/community'
import { useUserStore } from '@/stores/user'
import { useFollowUser } from '../hook/useFollowUser'
import ComfirmDialog from './ComfirmDialog.vue'

const communityStore = useCommunityStore()
const userStore = useUserStore()
const appStore = useAppStore()
const router = useRouter()
const { cancelHideUserCard, hideUserCardNow, handleJumpPersonalDetail: jumpPersonalDetail } = useFollowUser()
const followUserCardStyle = computed(() => {
  return {
    left: `${communityStore.followUserCard.position?.left}px`,
    top: `${(communityStore.followUserCard.position?.top || 0) + (communityStore.followUserCard.style?.space || 0)}px`
  }
})
const isFollowed = computed(() => {
  return communityStore.followUserCard.userInfo?.followFlag || false
})
const fansCount = computed(() => {
  return communityStore.followUserCard.userInfo?.fansCount || 0
})
const cancelDialog = useTemplateRef<InstanceType<typeof ComfirmDialog>>('cancelDialog')

const { loading: followLoading, send: follow } = useRequest(() => api_follow({
  followeeId: communityStore.followUserCard.userInfo?.userId
}), {
  immediate: false
}).onSuccess(() => {
  // 更新缓存数据
  communityStore.userFollowInfoMap.get(communityStore.followUserCard.userInfo?.userId as string)!.followFlag = true
  communityStore.userFollowInfoMap.get(communityStore.followUserCard.userInfo?.userId as string)!.fansCount = fansCount.value + 1
  MessagePlugin.success($t('community.followSuccess'))
})

const { loading: unfollowLoading, send: unfollow } = useRequest(() => api_unfollow({
  followeeId: communityStore.followUserCard.userInfo?.userId
}), {
  immediate: false
}).onSuccess(() => {
  communityStore.userFollowInfoMap.get(communityStore.followUserCard.userInfo?.userId as string)!.followFlag = false
  communityStore.userFollowInfoMap.get(communityStore.followUserCard.userInfo?.userId as string)!.fansCount = fansCount.value - 1 < 0 ? 0 : fansCount.value - 1
  MessagePlugin.success($t('community.unfollowSuccess'))
})

function handleFollow() {
  if (isFollowed.value) {
    console.log('cancelDialog.value', cancelDialog.value)
    cancelDialog.value?.open()
  } else {
    follow()
  }
}
function handleJumpPersonalDetail() {
  jumpPersonalDetail(communityStore.followUserCard.userInfo?.userId as string)
}
</script>

<template>
  <Transition name="follow-user-card">
    <div
      v-show="communityStore.followUserCard.show"
      class="follow-user-wrapper"
      :style="{ ...followUserCardStyle }"
      @mouseenter="cancelHideUserCard"
      @mouseleave="hideUserCardNow"
    >
      <div class="flex items-center justify-between mb-12px">
        <v-avatar shape="circle" :size="48" :image="communityStore.followUserCard.userInfo?.icon" class="cursor-pointer" @click="handleJumpPersonalDetail" />
        <t-button
          :theme="isFollowed ? 'default' : 'primary'"
          size="medium"
          :disabled="communityStore.followUserCard.userInfo?.userId === userStore.userInfo?.id"
          :loading="followLoading || unfollowLoading"
          @click="handleFollow"
        >
          {{ isFollowed ? $t('community.unfollow') : $t('community.follow') }}
        </t-button>
      </div>
      <div class="flex flex-col gap-8px mb-8px">
        <p class="username text-body-2b color-text-950 cursor-pointer" @click="handleJumpPersonalDetail">
          {{ communityStore.followUserCard.userInfo?.username }}
        </p>
        <p class="introduction text-body-3 color-text-500">
          {{ communityStore.followUserCard.userInfo?.introduction }}
        </p>
      </div>
      <div class="text-body-3 color-text-950 flex items-center gap-16px">
        <span>
          {{ $b(Number(fansCount)).toFormatKMB({ decimalPlaces: 0 }) }}
          <span class="color-text-500">{{ $t('community.fans') }}</span>
        </span>
        <span>
          {{ $b(Number(communityStore.followUserCard.userInfo?.followCount)).toFormatKMB({ decimalPlaces: 0 }) }}
          <span class="color-text-500">{{ $t('community.follow') }}</span>
        </span>
      </div>
      <ComfirmDialog
        ref="cancelDialog"
        icon="WarningTriangle"
        :icon-color="appStore.semanticColor.state.warning['500']"
        :tip="$t('community.unfollowTip', { username: communityStore.followUserCard.userInfo?.username })"
        :confirm-text="$t('common.confirm')"
        @save="unfollow"
      />
    </div>
  </Transition>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.follow-user-wrapper {
  position: absolute;
  width: 290px;
  background-color: var(--v-bg-000);
  border: 1px solid var(--v-border-200);
  padding: 16px;
  z-index: 1000;
  .username {
    white-space: pre-wrap;
    word-wrap: break-word;
    .text-overflow-ellipsis(2);
  }
  .introduction {
    white-space: pre-wrap;
    word-wrap: break-word;
    .text-overflow-ellipsis(3);
  }
}

.follow-user-card-enter-active,
.follow-user-card-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.follow-user-card-enter-from,
.follow-user-card-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
