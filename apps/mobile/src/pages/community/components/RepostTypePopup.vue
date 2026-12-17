<script setup lang="ts">
import { PostType } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { useOpenCommunityWeb } from '../hooks/useOpenCommunityWeb'

const appStore = useAppStore()

const visible = ref(false)
const postCode = ref('')

const { openPostEdit } = useOpenCommunityWeb()

const actions = computed(() => [
  { value: PostType.TEXT_IMG, label: $t('community.postDetail'), icon: 'Edit' },
  { value: PostType.VIDEO, label: $t('community.video'), icon: 'Video' }
])

function open(code: string) {
  postCode.value = code
  visible.value = true
}

function close() {
  visible.value = false
}

function handleSelect(postType: number) {
  close()
  if (!postCode.value) return
  openPostEdit(postCode.value, postType, 'repost')
}

defineExpose({ open })
</script>

<template>
  <v-popup v-model="visible" :header="false">
    <view class="repost-type-popup">
      <view
        v-for="(action, index) in actions"
        :key="action.value"
        class="repost-type-popup__item text-body-3 color-text-950"
        :class="index < actions.length - 1 ? 'repost-type-popup__item--divider' : ''"
        @click="handleSelect(action.value)"
      >
        <v-svg-icon :icon="action.icon" size="40" :color="appStore.semanticColor.icon['950']" />
        <text>{{ action.label }}</text>
      </view>
      <view
        class="repost-type-popup__item repost-type-popup__cancel text-body-3b color-text-950"
        @click="close"
      >
        {{ $t('common.cancel') }}
      </view>
    </view>
  </v-popup>
</template>

<style scoped lang="less">
.repost-type-popup {
  background: var(--v-bg-50);

  &__item {
    height: 108rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16rpx;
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
