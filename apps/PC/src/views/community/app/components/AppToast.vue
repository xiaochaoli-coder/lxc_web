<script setup lang="ts">
import type { Icon } from '@valulu/svg-library'
import type { AppToastType } from '../hooks/useAppToast'
import { useAppStore } from '@/stores/app'
import { useAppToastState } from '../hooks/useAppToast'

const toastState = useAppToastState()
const appStore = useAppStore()

const iconMap: Record<AppToastType, Icon> = {
  info: 'InformationCircle',
  warning: 'WarningTriangle',
  success: 'CheckCircleSucess',
  error: 'Close'
}
</script>

<template>
  <Teleport to="body">
    <Transition name="app-toast-fade">
      <div v-if="toastState.visible" class="app-toast">
        <div class="app-toast__box">
          <v-svg-icon
            :icon="iconMap[toastState.type]"
            size="24px"
            fixed-color
            :color="appStore.semanticColor.static.white"
          />
          <p class="app-toast__text text-caption-2 color-text-static-0">
            {{ toastState.message }}
          </p>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="less">
.app-toast {
  position: fixed;
  inset: 0;
  z-index: 10001;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;

  &__box {
    min-width: 120px;
    max-width: 200px;
    padding: 36px 24px;
    background: #4b4f58;
    opacity: 0.8;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    text-align: center;
  }

  &__text {
    margin: 0;
    word-break: break-word;
  }
}

.app-toast-fade-enter-active,
.app-toast-fade-leave-active {
  transition: opacity 0.2s ease;
}

.app-toast-fade-enter-from,
.app-toast-fade-leave-to {
  opacity: 0;
}
</style>
