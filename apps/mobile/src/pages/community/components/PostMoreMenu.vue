<script setup lang="ts">
import { api_featuredPick, api_follow, api_getPostDetail, api_unfollow } from '@valulu/api/community'
import { useRequest } from 'alova/client'
import { SkeletonParagraph } from '@/components/Skeleton'
import { useWotDialog, useWotToast } from '@/hooks/useWotMessage'
import { useUserStore } from '@/stores/user'

const props = defineProps<{
  postCode: string
}>()

const emit = defineEmits<{
  changed: [payload: { type: 'follow' | 'unfollow' | 'featured', featured?: boolean }]
}>()

const userStore = useUserStore()
const toast = useWotToast()
const dialog = useWotDialog()

const visible = ref(false)
const featured = ref(false)
const followed = ref(false)
const loading = ref(false)

const { send: getInfo, data: info, loading: infoLoading } = useRequest(api_getPostDetail(props.postCode), {
  immediate: false
})

watch(() => info.value?.featured, value => {
  featured.value = !!value
}, { immediate: true })

watch(() => info.value?.followFlag, value => {
  followed.value = !!value
}, { immediate: true })

const isSelf = computed(() => info.value?.author?.userId === userStore.userInfo?.id)

const showFollowAction = computed(() => {
  return userStore.isLogin && info.value?.author?.userId && !isSelf.value
})

const showFeaturedPick = computed(() => {
  return userStore.userInfo?.communityFeaturedPickEnabled
    && info.value?.status === 300
})

const actions = computed(() => {
  const list: Array<{ name: string, value: string, danger?: boolean }> = []
  if (showFollowAction.value) {
    if (followed.value) {
      list.push({
        name: $t('community.cancelFollow'),
        value: 'unfollow',
        danger: true
      })
    } else {
      list.push({
        name: $t('community.followAuthor'),
        value: 'follow'
      })
    }
  }
  if (showFeaturedPick.value) {
    list.push({
      name: featured.value ? $t('community.unfeaturedPick') : $t('community.featuredPick'),
      value: 'featured',
      danger: featured.value
    })
  }
  return list
})

function open() {
  if (infoLoading.value) return
  visible.value = true
  getInfo()
}

function close() {
  visible.value = false
}

async function handleAction(value: string) {
  close()
  if (value === 'follow') {
    if (!userStore.isLogin || loading.value) return
    loading.value = true
    try {
      await api_follow({ followeeId: info.value.author.userId })
      followed.value = true
      toast.success($t('community.followSuccess'))
      emit('changed', { type: 'follow' })
    } finally {
      loading.value = false
    }
    return
  }

  if (value === 'unfollow') {
    try {
      await dialog.confirm({
        title: $t('community.cancelFollow'),
        msg: $t('community.unfollowTip', { username: info.value?.author?.username }),
        confirmButtonText: $t('community.cancelFollow'),
        cancelButtonText: $t('common.cancel')
      })
      if (loading.value) return
      loading.value = true
      try {
        await api_unfollow({ followeeId: info.value.author.userId })
        followed.value = false
        toast.success($t('community.unfollowSuccess'))
        emit('changed', { type: 'unfollow' })
      } finally {
        loading.value = false
      }
    } catch {
      // cancelled
    }
    return
  }

  if (value === 'featured') {
    if (loading.value) return
    loading.value = true
    try {
      const next = !featured.value
      await api_featuredPick({
        postCode: info.value.postCode,
        featured: next
      })
      featured.value = next
      toast.success(next ? $t('community.featuredPickSuccess') : $t('community.unfeaturedPickSuccess'))
      emit('changed', { type: 'featured', featured: next })
    } finally {
      loading.value = false
    }
  }
}

defineExpose({ open })
</script>

<template>
  <v-popup v-model="visible" :header="false">
    <view class="bg-bg-50">
      <view v-if="infoLoading" class="bg-bg-50">
        <view class="post-more-menu__item">
          <SkeletonParagraph class="w-full px-32rpx" font="text-body-3" row="1" />
        </view>
        <view class="post-more-menu__item">
          <SkeletonParagraph class="w-full px-32rpx" font="text-body-3" row="1" />
        </view>
      </view>
      <template v-else>
        <view
          v-for="(action, index) in actions"
          :key="action.value"
          class="post-more-menu__item text-body-3"
          :class="[
            action.danger ? 'color-state-error-500' : 'color-text-950',
            index < actions.length - 1 ? 'post-more-menu__item--divider' : '',
          ]"
          @click="handleAction(action.value)"
        >
          {{ action.name }}
        </view>
      </template>
      <view
        class="post-more-menu__item post-more-menu__cancel text-body-3b color-text-950"
        @click="close"
      >
        {{ $t('common.cancel') }}
      </view>
    </view>
  </v-popup>
</template>

<style scoped lang="less">
.post-more-menu {
  &__item {
    height: 108rpx;
    display: flex;
    justify-content: center;
    align-items: center;
    background: var(--v-bg-000);

    &--divider {
      border-bottom: 4rpx solid var(--v-border-100);
    }
  }

  &__cancel {
    margin-top: 16rpx;
  }
}
</style>
