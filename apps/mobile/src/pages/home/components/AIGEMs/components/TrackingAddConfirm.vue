<script setup lang="ts">
import Popup from '@/components/Popup/index'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const emit = defineEmits<{
  success: [any]
}>()

const visible = ref(false)
const detail = ref<any>(null)

function open(data: Record<string, any>) {
  visible.value = true
  detail.value = data
}

function close() {
  visible.value = false
  setTimeout(() => {
    detail.value = null
  }, 300)
}

function handleConfirm() {
  emit('success', detail.value)
  close()
}

const appStore = useAppStore()

defineExpose({
  open,
  close
})
</script>

<template>
  <Popup v-model="visible" :title="$t('common.tips')">
    <view v-if="detail" class="px-32rpx">
      {{ $t('common.AddToTrackingTip', { token: detail.symbol }) }}
    </view>
    <wd-divider :color="appStore.semanticColor.border['200']" />
    <view class="footer">
      <wd-button
        class="flex-1"
        variant="plain"
        size="large"
        type="info"
        @click="close"
      >
        {{ $t('common.cancel') }}
      </wd-button>
      <wd-button
        class="flex-1"
        size="large"
        @click="handleConfirm"
      >
        {{ $t('common.confirm') }}
      </wd-button>
    </view>
  </Popup>
</template>

<style lang="less" scoped>
.footer {
  padding: 0 32rpx 48rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32rpx;
}
</style>
