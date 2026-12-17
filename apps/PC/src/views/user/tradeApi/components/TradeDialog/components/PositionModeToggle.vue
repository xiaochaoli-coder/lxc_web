<script setup lang="ts">
import type { PositionMode } from '../types'

interface PositionModeOption {
  label: string
  value: PositionMode
}

const props = defineProps<{
  options?: PositionModeOption[]
}>()

const resolvedOptions = computed(() => props.options ?? [
  { label: $t('user.tradeDialogPositionOpen'), value: 'open' as PositionMode },
  { label: $t('user.tradeDialogPositionClose'), value: 'close' as PositionMode }
])

const model = defineModel<PositionMode>({ required: true })
</script>

<template>
  <div class="position-mode-toggle">
    <div class="position-mode-toggle__track">
      <div
        class="position-mode-toggle__indicator"
        :class="model === 'close' && 'is-close'"
      />
      <t-radio-group
        v-model="model"
        variant="default-filled"
        class="position-mode-toggle__group"
      >
        <t-radio-button
          v-for="option in resolvedOptions"
          :key="option.value"
          :value="option.value"
          :class="`position-mode-toggle__btn position-mode-toggle__btn--${option.value}`"
        >
          {{ option.label }}
        </t-radio-button>
      </t-radio-group>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

@toggle-inner-height: 36px;
@toggle-transition: 0.3s ease;

.position-mode-toggle {
  width: 100%;
  background-color: var(--v-bg-150);
}

.position-mode-toggle__track {
  position: relative;
  width: 100%;
  height: @toggle-inner-height;
  overflow: hidden;
}

.position-mode-toggle__indicator {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 0;
  width: 50%;
  height: 100%;
  pointer-events: none;
  background-color: var(--v-state-success-500);
  transition:
    left @toggle-transition,
    background-color @toggle-transition;

  &.is-close {
    left: 50%;
    background-color: var(--v-state-error-500);
  }
}

// class 挂在 t-radio-group 根节点上，勿用 :deep(.t-radio-group) 查子级
.position-mode-toggle__group {
  position: relative;
  z-index: 1;
  display: flex !important;
  width: 100% !important;
  max-width: 100% !important;
  height: 100%;
  padding: 0 !important;
  border: 0 !important;
  background-color: transparent !important;

  :deep(.t-radio-group__bg-block) {
    display: none !important;
    width: 0 !important;
    height: 0 !important;
    opacity: 0 !important;
    pointer-events: none !important;
  }

  :deep(.t-radio-button) {
    flex: 1;
    justify-content: center;
    height: 100%;
    margin: 0;
    border: 0 !important;
    border-radius: 0 !important;
    background-color: transparent !important;
    box-shadow: none !important;
    .text-caption-1();
    color: var(--v-text-500);
    transition: color @toggle-transition;
  }

  :deep(.t-radio-button::before),
  :deep(.t-radio-button::after) {
    display: none !important;
  }

  :deep(.t-radio-button__label) {
    position: relative;
    z-index: 1;
    .text-caption-1();
    color: inherit;
  }

  :deep(.t-radio-button.t-is-checked) {
    background-color: transparent !important;
    box-shadow: none !important;
    color: var(--v-text-static-0);

    .t-radio-button__label {
      .text-body-3();
      color: var(--v-text-static-0);
    }
  }
}
</style>
