<script setup lang="ts">
import { api_featuredPick, api_follow, api_getPostDetail, api_unfollow } from '@valulu/api/community'
import { PostStatus } from '@valulu/enums'
import { useRequest } from 'alova/client'
import { SkeletonParagraph } from '@/components/Skeleton'
import { useUserStore } from '@/stores/user'
import { showAppLoginDialog, showAppUnfollowDialog } from '../../hooks/useAppDialog'
import { useAppToastHook } from '../../hooks/useAppToast'

const props = defineProps<{
  postCode: string
}>()

const emit = defineEmits<{
  changed: [payload: { type: 'follow' | 'unfollow' | 'featured', featured?: boolean }]
}>()

const userStore = useUserStore()
const toast = useAppToastHook()

const visible = ref(false)
const featured = ref(false)
const followed = ref(false)
const loading = ref(false)

const { send: getInfo, data: info, loading: infoLoading } = useRequest(() => api_getPostDetail(props.postCode), {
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
    && info.value?.status === PostStatus.RELEASED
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
    if (!userStore.isLogin) {
      showAppLoginDialog()
      return
    }
    if (loading.value) return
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
    showAppUnfollowDialog(info.value?.author?.username ?? '', async () => {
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
    })
    return
  }

  if (value === 'featured') {
    if (!userStore.isLogin) {
      showAppLoginDialog()
      return
    }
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
  <Teleport to="body">
    <div v-if="visible" class="app-post-more-menu">
      <div class="app-post-more-menu__mask" @click="close" />
      <div class="app-post-more-menu__panel">
        <div v-if="infoLoading" class="app-post-more-menu__group">
          <div class="app-post-more-menu__item">
            <SkeletonParagraph class="app-post-more-menu__skeleton" font="text-body-3" :row="1" />
          </div>
          <div class="app-post-more-menu__item">
            <SkeletonParagraph class="app-post-more-menu__skeleton" font="text-body-3" :row="1" />
          </div>
        </div>
        <div v-else-if="actions.length" class="app-post-more-menu__group">
          <button
            v-for="(action, index) in actions"
            :key="action.value"
            type="button"
            class="app-post-more-menu__item text-body-3"
            :class="[
              action.danger ? 'color-state-error-500' : 'color-text-950',
              index < actions.length - 1 ? 'app-post-more-menu__item--divider' : '',
            ]"
            @click="handleAction(action.value)"
          >
            {{ action.name }}
          </button>
        </div>
        <button
          type="button"
          class="app-post-more-menu__item app-post-more-menu__cancel text-body-3b color-text-950"
          @click="close"
        >
          {{ $t('common.cancel') }}
        </button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped lang="less">
.app-post-more-menu {
  position: fixed;
  inset: 0;
  z-index: 10003;
  display: flex;
  align-items: flex-end;

  &__mask {
    position: absolute;
    inset: 0;
    background: var(--v-overlay-950);
  }

  &__panel {
    position: relative;
    width: 100%;
    padding: 0 0 8px;
    background: var(--v-bg-50);
  }

  &__group {
    background: var(--v-bg-000);
  }

  &__item {
    display: flex;
    width: 100%;
    height: 54px;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: none;
    background: var(--v-bg-000);
    cursor: pointer;

    &--divider {
      border-bottom: 1px solid var(--v-border-100);
    }
  }

  &__skeleton {
    width: 100%;
    padding: 0 16px;
    box-sizing: border-box;
  }

  &__cancel {
    margin-top: 8px;
  }
}
</style>
