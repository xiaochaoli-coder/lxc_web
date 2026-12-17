<script setup lang="ts">
interface Props {
  theme?: 'default' | 'primary' | 'info'
}

const props = withDefaults(defineProps<Props>(), {
  theme: 'default'
})
</script>

<template>
  <div class="tag" :class="props.theme">
    <slot />
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.tag {
  width: fit-content;
  height: 24px;
  padding: 0 4px;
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

  &.info {
    background: var(--v-bg-brand-1-light);
    color: var(--v-text-brand-1);
  }
}
</style>
