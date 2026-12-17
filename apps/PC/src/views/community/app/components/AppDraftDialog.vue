<script setup lang="ts">
import type { Icon } from '@valulu/svg-library'
import type { IconColor } from '@/components/SvgIcon/types'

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
  cancel: []
  save: []
}>()

const visible = ref(false)

function open() {
  visible.value = true
}

function close() {
  visible.value = false
}

function handleCancel() {
  close()
  emit('cancel')
}

function handleConfirm() {
  close()
  emit('save')
}

defineExpose({
  open
})
</script>

<template>
  <Teleport to="body">
    <div v-if="visible" class="app-draft-dialog">
      <div class="app-draft-dialog__mask" />
      <div class="app-draft-dialog__panel" role="dialog" aria-modal="true">
        <div class="app-draft-dialog__content">
          <div
            class="app-draft-dialog__icon"
            :style="{ backgroundColor: props.iconBg ? `${props.iconBg}` : 'var(--v-state-warning-50)' }"
          >
            <v-svg-icon :icon="props.icon" size="24px" :fixed-color="false" :color="props.iconColor" />
          </div>
          <div class="app-draft-dialog__tip text-body-3b color-text-950">
            {{ props.tip }}
          </div>
          <div v-if="props.subTip" class="app-draft-dialog__sub-tip text-caption-1 color-text-500">
            {{ props.subTip }}
          </div>
        </div>
        <div class="app-draft-dialog__footer">
          <button
            type="button"
            class="app-draft-dialog__btn app-draft-dialog__btn--cancel text-body-3 color-text-950"
            @click="handleCancel"
          >
            {{ props.cancelText || $t('community.cancel') }}
          </button>
          <button
            type="button"
            class="app-draft-dialog__btn app-draft-dialog__btn--confirm text-body-3b"
            @click="handleConfirm"
          >
            {{ props.confirmText || $t('community.save') }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped lang="less">
.app-draft-dialog {
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 32px;

  &__mask {
    position: absolute;
    inset: 0;
    background: var(--v-overlay-950);
  }

  &__panel {
    position: relative;
    width: 100%;
    max-width: 320px;
    background: var(--v-bg-000);
    overflow: hidden;
  }

  &__content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 24px 24px 20px;
    text-align: center;
  }

  &__icon {
    display: flex;
    width: 40px;
    height: 40px;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
  }

  &__tip {
    margin-top: 4px;
  }

  &__footer {
    display: flex;
    border-top: 1px solid var(--v-border-200);
  }

  &__btn {
    flex: 1;
    height: 48px;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;

    &--cancel {
      background: var(--v-bg-000);
      border-right: 1px solid var(--v-border-200);
    }

    &--confirm {
      background: var(--v-bg-brand-1);
      color: var(--v-text-static-0);
    }
  }
}
</style>
