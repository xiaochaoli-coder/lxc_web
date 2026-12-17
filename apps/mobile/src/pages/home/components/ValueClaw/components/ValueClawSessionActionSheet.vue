<script setup lang="ts">
const emit = defineEmits<{
  rename: []
  delete: []
}>()

const visible = defineModel<boolean>({
  default: false
})

function handleRename() {
  visible.value = false
  emit('rename')
}

function handleDelete() {
  visible.value = false
  emit('delete')
}
</script>

<template>
  <v-popup v-model="visible" :header="false">
    <template #default>
      <view class="bg-bg-50">
        <view
          class="vc-session-action-sheet__item text-body-3 color-text-950"
          style="border-bottom: solid 4rpx var(--v-border-100)"
          @click="handleRename"
        >
          {{ $t('valueClaw.rename') }}
        </view>
        <view
          class="vc-session-action-sheet__item text-body-3 color-state-error-500"
          @click="handleDelete"
        >
          {{ $t('valueClaw.delete') }}
        </view>
        <view
          class="mt-16rpx vc-session-action-sheet__item text-body-3b color-text-950"
          @click="visible = false"
        >
          {{ $t('common.cancel') }}
        </view>
      </view>
    </template>
  </v-popup>
</template>

<style scoped lang="less">
.vc-session-action-sheet__item {
  height: 108rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  background: var(--v-bg-000);
}
</style>
