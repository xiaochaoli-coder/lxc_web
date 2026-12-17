<script setup lang="ts">
import type { SpotSubmitDirection } from './types'

interface TradeDirectionOption {
  label: string
  value: SpotSubmitDirection
}

const props = defineProps<{
  options?: TradeDirectionOption[]
}>()

const resolvedOptions = computed(() => props.options ?? [
  { label: $t('mock.buy'), value: 'buy' as SpotSubmitDirection },
  { label: $t('mock.sell'), value: 'sell' as SpotSubmitDirection }
])

const model = defineModel<SpotSubmitDirection>({ default: 'buy' })

const SLIDER_OVERLAP_PX = 12
const SLIDER_HALF_OVERLAP_PX = SLIDER_OVERLAP_PX / 2

function handleSelect(value: SpotSubmitDirection) {
  model.value = value
}
</script>

<template>
  <div class="trade-direction-toggle" role="radiogroup">
    <div
      class="trade-direction-toggle__track"
      :style="{
        '--slider-overlap': `${SLIDER_OVERLAP_PX}px`,
        '--slider-half-overlap': `${SLIDER_HALF_OVERLAP_PX}px`,
      }"
    >
      <div
        class="trade-direction-toggle__slider"
        :class="model === 'sell' && 'is-sell'"
      />
      <button
        v-for="option in resolvedOptions"
        :key="option.value"
        type="button"
        class="trade-direction-toggle__option"
        :class="model === option.value && 'is-active'"
        role="radio"
        :aria-checked="model === option.value"
        @click="handleSelect(option.value)"
      >
        {{ option.label }}
      </button>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

@toggle-height: 50px;
@toggle-transition: 0.3s ease;

.trade-direction-toggle {
  width: 100%;
}

.trade-direction-toggle__track {
  position: relative;
  display: flex;
  height: 36px !important;
  width: 100%;
  height: @toggle-height;
  overflow: hidden;
  border: 1px solid var(--v-border-200);
}

.trade-direction-toggle__slider {
  position: absolute;
  top: 0;
  left: calc(-1 * var(--slider-overlap) - var(--slider-half-overlap));
  z-index: 0;
  width: calc(50% + var(--slider-overlap) * 2);
  height: 100%;
  background-color: var(--v-state-success-500);
  // clip-path: polygon(var(--slider-overlap) 0, 100% 0, calc(100% - var(--slider-overlap)) 100%, 0 100%);
  transition:
    left @toggle-transition,
    background-color @toggle-transition;

  &.is-sell {
    left: calc(50% - var(--slider-half-overlap));
    background-color: var(--v-state-error-500);
  }
}

.trade-direction-toggle__option {
  position: relative;
  z-index: 1;
  flex: 1;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  height: 36px;
  .text-caption-1b();
  color: var(--v-text-500);
  transition: color @toggle-transition;

  &.is-active {
    color: var(--v-text-static-0);
  }
}
</style>
