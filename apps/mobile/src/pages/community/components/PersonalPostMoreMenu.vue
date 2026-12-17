<script setup lang="ts">
import {
  api_deleteFeedback,
  api_featuredPick,
  api_postDel,
  api_postDraftPublish,
  api_switchCommentEnabled,
  api_switchPin
} from '@valulu/api/community'
import { PostStatus } from '@valulu/enums'
import { useWotToast } from '@/hooks/useWotMessage'
import { useUserStore } from '@/stores/user'
import { useOpenCommunityWeb } from '../hooks/useOpenCommunityWeb'

const props = defineProps<{
  info: any
  isFeedbackTab?: boolean
}>()

const emit = defineEmits<{
  refresh: []
}>()

const userStore = useUserStore()
const toast = useWotToast()
const { openPostEdit } = useOpenCommunityWeb()

const visible = ref(false)
const deleteConfirmVisible = ref(false)
const loading = ref(false)

const showReleasedActions = computed(() => {
  return Number(props.info?.status) === PostStatus.RELEASED && !props.isFeedbackTab
})

const showFeaturedPick = computed(() => {
  return !!userStore.userInfo?.communityFeaturedPickEnabled && showReleasedActions.value
})

const actions = computed(() => {
  const list: Array<{ value: string, label: string, danger?: boolean }> = []
  const status = Number(props.info?.status)

  if (status === PostStatus.DRAFT) {
    list.push({ value: 'publish', label: $t('community.publish') })
    list.push({ value: 'edit', label: $t('community.editPage') })
  }

  if (showReleasedActions.value) {
    list.push({
      value: 'pin',
      label: props.info?.profilePinned ? $t('community.unpin') : $t('community.pin')
    })
  }

  list.push({ value: 'delete', label: $t('community.del'), danger: true })

  if (showReleasedActions.value) {
    list.push({
      value: 'comment',
      label: props.info?.commentEnabled ? $t('community.closeComment') : $t('community.openComment')
    })
  }

  if (showFeaturedPick.value) {
    list.push({
      value: 'featured',
      label: props.info?.featured ? $t('community.unfeaturedPick') : $t('community.featuredPick'),
      danger: !!props.info?.featured
    })
  }

  return list
})

function open() {
  visible.value = true
}

function close() {
  visible.value = false
}

async function handleAction(value: string) {
  close()
  if (value === 'edit') {
    openPostEdit(props.info.postCode, props.info.postType, 'edit')
    return
  }
  if (value === 'publish') {
    if (loading.value) return
    loading.value = true
    try {
      await api_postDraftPublish(props.info.postCode)
      toast.success($t('community.publish'))
      emit('refresh')
    } finally {
      loading.value = false
    }
    return
  }
  if (value === 'pin') {
    if (loading.value) return
    loading.value = true
    try {
      await api_switchPin({
        postCode: props.info.postCode,
        pinned: !props.info.profilePinned
      })
      toast.success(props.info.profilePinned ? $t('community.unpinSuccess') : $t('community.pinSuccess'))
      emit('refresh')
    } finally {
      loading.value = false
    }
    return
  }
  if (value === 'featured') {
    if (loading.value) return
    loading.value = true
    try {
      const next = !props.info?.featured
      await api_featuredPick({
        postCode: props.info.postCode,
        featured: next
      })
      toast.success(next ? $t('community.featuredPickSuccess') : $t('community.unfeaturedPickSuccess'))
      emit('refresh')
    } finally {
      loading.value = false
    }
    return
  }
  if (value === 'comment') {
    if (loading.value) return
    loading.value = true
    try {
      const nextEnabled = !props.info?.commentEnabled
      await api_switchCommentEnabled({
        postCode: props.info.postCode,
        commentEnabled: nextEnabled ? 1 : 0
      })
      toast.success(nextEnabled ? $t('community.openCommentSuccess') : $t('community.closeCommentSuccess'))
      emit('refresh')
    } finally {
      loading.value = false
    }
    return
  }
  if (value === 'delete') {
    deleteConfirmVisible.value = true
  }
}

async function confirmDelete() {
  if (loading.value) return
  loading.value = true
  try {
    if (props.isFeedbackTab) {
      await api_deleteFeedback(props.info.postCode)
    } else {
      await api_postDel(props.info.postCode)
    }
    toast.success($t('community.delDone'))
    deleteConfirmVisible.value = false
    emit('refresh')
  } finally {
    loading.value = false
  }
}

defineExpose({ open })
</script>

<template>
  <v-popup v-model="visible" :header="false">
    <view class="bg-bg-50">
      <view
        v-for="(action, index) in actions"
        :key="action.value"
        class="personal-post-menu__item text-body-3"
        :class="[
          action.danger ? 'color-state-error-500' : 'color-text-950',
          index < actions.length - 1 ? 'personal-post-menu__item--divider' : '',
        ]"
        @click="handleAction(action.value)"
      >
        {{ action.label }}
      </view>
      <view
        class="personal-post-menu__item personal-post-menu__cancel text-body-3b color-text-950"
        @click="close"
      >
        {{ $t('common.cancel') }}
      </view>
    </view>
  </v-popup>

  <v-popup v-model="deleteConfirmVisible" :header="false">
    <view class="personal-post-menu__confirm">
      <text class="personal-post-menu__confirm-text text-body-3 color-text-950">
        {{ $t('community.delSubTip') }}
      </text>
      <view class="personal-post-menu__confirm-delete text-body-3 color-state-error-500" @click="confirmDelete">
        {{ $t('community.del') }}
      </view>
      <view class="personal-post-menu__confirm-cancel text-body-3b color-text-950" @click="deleteConfirmVisible = false">
        {{ $t('common.cancel') }}
      </view>
    </view>
  </v-popup>
</template>

<style scoped lang="less">
.personal-post-menu {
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

  &__confirm {
    background: var(--v-bg-000);
    border-radius: 24rpx 24rpx 0 0;
    overflow: hidden;
  }

  &__confirm-text {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 120rpx;
    padding: 24rpx 32rpx;
    text-align: center;
    border-bottom: 1px solid var(--v-border-200);
  }

  &__confirm-delete,
  &__confirm-cancel {
    height: 108rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__confirm-delete {
    border-bottom: 1px solid var(--v-border-200);
  }

  &__confirm-cancel {
    margin-top: 16rpx;
    background: var(--v-bg-000);
  }
}
</style>
