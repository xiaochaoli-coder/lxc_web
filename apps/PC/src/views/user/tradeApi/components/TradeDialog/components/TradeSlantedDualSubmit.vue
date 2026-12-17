<script setup lang="ts">
defineProps<{
  primaryLabel: string
  secondaryLabel: string
  primaryLoading?: boolean
  secondaryLoading?: boolean
  disabled?: boolean
}>()

const emit = defineEmits<{
  primary: []
  secondary: []
  primaryHover: []
  secondaryHover: []
}>()

const SLANT_WIDTH_PX = 12
</script>

<template>
  <div class="trade-slanted-dual-submit">
    <div
      class="trade-slanted-dual-submit__track flex gap-12px w-full"
      :style="{ '--slant-width': `${SLANT_WIDTH_PX}px` }"
    >
      <t-button
        class="trade-slanted-dual-submit__btn trade-slanted-dual-submit__btn--primary"
        theme="success"
        size="large"
        block
        :loading="primaryLoading"
        :disabled="disabled"
        @click="emit('primary')"
        @mouseenter="emit('primaryHover')"
      >
        {{ primaryLabel }}
      </t-button>
      <t-button
        class="trade-slanted-dual-submit__btn trade-slanted-dual-submit__btn--secondary"
        theme="danger"
        size="large"
        block
        :loading="secondaryLoading"
        :disabled="disabled"
        @click="emit('secondary')"
        @mouseenter="emit('secondaryHover')"
      >
        {{ secondaryLabel }}
      </t-button>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

@submit-height: 36px;

.trade-slanted-dual-submit {
  width: 100%;
}

.trade-slanted-dual-submit__track {
  height: @submit-height;
}

// class 与 .t-button 在同一根节点，勿用 :deep(.t-button) 查子级
.trade-slanted-dual-submit__btn {
  position: relative;
  flex: 1;
  min-width: 0;
  height: @submit-height !important;
  border: 0 !important;
  border-radius: 0 !important;
  .text-caption-1b();
  color: var(--v-text-static-0) !important;

  :deep(.t-button__text) {
    .text-caption-1b();
    color: inherit;
  }

  &.t-is-disabled {
    cursor: not-allowed;

    &::after {
      content: '';
      position: absolute;
      inset: 0;
      background-color: rgba(255, 255, 255, 0.55);
      pointer-events: none;
    }
  }
}

.trade-slanted-dual-submit__btn--primary {
  background-color: var(--v-state-success-500) !important;
  // clip-path: polygon(0 0, 100% 0, calc(100% - var(--slant-width)) 100%, 0 100%);

  &:hover:not(.t-is-disabled),
  &:focus-visible:not(.t-is-disabled) {
    background-color: var(--v-state-success-500) !important;
  }

  &.t-is-disabled,
  &.t-is-disabled:hover,
  &.t-is-disabled:focus-visible {
    background-color: color-mix(in srgb, var(--v-state-success-500) 100%, var(--v-bg-000)) !important;
  }
}

.trade-slanted-dual-submit__btn--secondary {
  background-color: var(--v-state-error-500) !important;
  // clip-path: polygon(var(--slant-width) 0, 100% 0, 100% 100%, 0 100%);

  &:hover:not(.t-is-disabled),
  &:focus-visible:not(.t-is-disabled) {
    background-color: var(--v-state-error-500) !important;
  }

  &.t-is-disabled,
  &.t-is-disabled:hover,
  &.t-is-disabled:focus-visible {
    background-color: color-mix(in srgb, var(--v-state-error-500) 100%, var(--v-bg-000)) !important;
  }
}
</style>
