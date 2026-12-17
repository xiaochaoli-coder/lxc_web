<script setup lang="ts">
import type { Icon } from '@valulu/svg-library'
import type { IconColor } from '@/components/SvgIcon/types'
import { useAppStore } from '@/stores/app'

const props = defineProps<{
  icon: Icon
  iconColor: IconColor
  iconBg?: IconColor
  tip: string
  subTip?: string
  cancelText?: string
  confirmText?: string
}>()
const emit = defineEmits<{
  (e: 'cancel'): void
  (e: 'save'): void
}>()
const appStore = useAppStore()
const visible = ref<boolean>(false)
function open() {
  visible.value = true
}
function handleConfirm() {
  visible.value = false
  emit('save')
}
defineExpose({
  open
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    width="420"
    destroy-on-close
    :cancel-btn="props.cancelText || $t('community.cancel')"
    :confirm-btn="props.confirmText || $t('community.save')"
    attach="body"
    @close="emit('cancel')"
    @confirm="handleConfirm"
  >
    <div class="draft-dialog-wrapper flex flex-col items-center justify-center gap-8px">
      <div class="draft-dialog-icon" :style="{ 'background-color': props.iconBg ? `${props.iconBg}` : 'var(--v-state-warning-50)' }">
        <v-svg-icon :icon="props.icon" size="24px" :fixed-color="false" :color="iconColor" />
      </div>
      <div class="draft-dialog-tip text-body-3b color-text-950">
        {{ tip }}
      </div>
      <div class="draft-dialog-sub-tip text-caption-1 color-text-600">
        {{ subTip }}
      </div>
    </div>
  </t-dialog>
</template>

<style scoped lang="less">
.draft-dialog-wrapper {
  .draft-dialog-icon {
    display: flex;
    width: 40px;
    height: 40px;
    padding: 10px 12px;
    justify-content: center;
    align-items: center;
  }
}
</style>
