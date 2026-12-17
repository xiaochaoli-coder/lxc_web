<script setup lang="ts">
import { useAppStore } from '@/stores/app'
import { useAppDialogHook, useAppDialogState } from '../hooks/useAppDialog'

const dialogState = useAppDialogState()
const dialog = useAppDialogHook()
const appStore = useAppStore()

function handleMaskClick() {
  if (!dialogState.value.maskClosable) return
  dialog.cancel()
}
</script>

<template>
  <Teleport to="body">
    <Transition name="app-action-dialog-fade">
      <div v-if="dialogState.visible" class="app-action-dialog">
        <div class="app-action-dialog__mask" @click="handleMaskClick" />
        <div
          class="app-action-dialog__panel"
          :class="{ 'app-action-dialog__panel--success': dialogState.variant === 'success' }"
          role="dialog"
          aria-modal="true"
        >
          <div v-if="dialogState.variant === 'success'" class="app-action-dialog__success">
            <div class="app-action-dialog__success-icon">
              <v-svg-icon
                icon="CheckCircle"
                size="24px"
                :fixed-color="false"
                :color="appStore.semanticColor.state.success['500']"
              />
            </div>
            <p v-if="dialogState.message" class="app-action-dialog__success-title text-body-3b color-text-950">
              {{ dialogState.message }}
            </p>
            <p v-if="dialogState.subMessage" class="app-action-dialog__success-sub text-caption-1 color-text-600">
              {{ dialogState.subMessage }}
            </p>
          </div>
          <div v-else class="app-action-dialog__content">
            <div v-if="dialogState.title" class="app-action-dialog__title text-body-3b color-text-950">
              {{ dialogState.title }}
            </div>
            <div v-if="dialogState.message" class="app-action-dialog__message text-body-3 color-text-500">
              {{ dialogState.message }}
            </div>
          </div>
          <div
            class="app-action-dialog__footer"
            :class="{
              'app-action-dialog__footer--single': !dialogState.showCancel,
              'app-action-dialog__footer--success': dialogState.variant === 'success',
            }"
          >
            <button
              v-if="dialogState.showCancel"
              type="button"
              class="app-action-dialog__btn app-action-dialog__btn--cancel text-body-3 color-text-950"
              @click="dialog.cancel()"
            >
              {{ dialogState.cancelText }}
            </button>
            <button
              type="button"
              class="app-action-dialog__btn app-action-dialog__btn--confirm text-body-3b color-text-brand-1"
              :class="{ 'app-action-dialog__btn--primary': dialogState.variant === 'success' }"
              @click="dialog.confirm()"
            >
              {{ dialogState.confirmText }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="less">
.app-action-dialog {
  position: fixed;
  inset: 0;
  z-index: 10004;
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
    max-width: 280px;
    background: var(--v-bg-000);
    overflow: hidden;

    &--success {
      max-width: 320px;
    }
  }

  &__success {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 24px 24px 20px;
    text-align: center;
  }

  &__success-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    background: var(--v-state-success-50);
  }

  &__success-title,
  &__success-sub {
    margin: 0;
    word-break: break-word;
  }

  &__content {
    padding: 24px 24px 20px;
    text-align: center;
  }

  &__title {
    margin-bottom: 8px;
  }

  &__message {
    margin: 0;
    word-break: break-word;
  }

  &__footer {
    display: flex;
    border-top: 1px solid var(--v-border-200);

    &--single {
      .app-action-dialog__btn--confirm {
        width: 100%;
      }
    }

    &--success {
      padding: 0 24px 24px;
      border-top: none;

      .app-action-dialog__btn--primary {
        width: 100%;
        height: 40px;
        background: var(--v-bg-brand-1);
        color: var(--v-text-static-0);
      }
    }
  }

  &__btn {
    flex: 1;
    height: 48px;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;

    &--cancel {
      border-right: 1px solid var(--v-border-200);
    }
  }
}

.app-action-dialog-fade-enter-active,
.app-action-dialog-fade-leave-active {
  transition: opacity 0.2s ease;
}

.app-action-dialog-fade-enter-from,
.app-action-dialog-fade-leave-to {
  opacity: 0;
}
</style>
