<script setup lang="ts">
interface Props {
  theme?: 'default' | 'primary' | 'success' | 'warning'
}

const props = withDefaults(defineProps<Props>(), {
  theme: 'default'
})
</script>

<template>
  <view class="tag" :class="props.theme">
    <slot />
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.tag {
  width: fit-content;
  height: 48rpx;
  padding: 0 8rpx;
  background: var(--v-bg-200);
  display: flex;
  align-items: center;
  justify-content: center;
  .text-caption-2();

  &.default {
    background: var(--v-bg-200);
    color: var(--v-text-950);
  }

  &.primary {
    background: var(--v-bg-brand-1);
    color: var(--v-text-static-0);
  }

  &.success {
    background: var(--v-alpha-green);
    color: var(--v-state-success-500);
  }

  &.warning {
    background: var(--v-alpha-orange);
    color: var(--v-state-warning-500);
  }
}
</style>
