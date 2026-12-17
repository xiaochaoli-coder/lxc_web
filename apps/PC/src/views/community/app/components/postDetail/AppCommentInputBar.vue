<script setup lang="ts">
defineEmits<{
  click: []
}>()
</script>

<template>
  <button type="button" class="app-comment-input-bar" @click="$emit('click')">
    <span class="app-comment-input-bar__placeholder text-body-3 color-text-500">
      {{ $t('community.commentInputPlaceholder') }}
    </span>
  </button>
</template>

<style scoped lang="less">
.app-comment-input-bar {
  width: 100%;
  padding: 12px 16px;
  border: none;
  border-top: 1px solid var(--v-border-200);
  background: var(--v-bg-000);
  cursor: pointer;
  text-align: left;

  &__placeholder {
    display: block;
    width: 100%;
    padding: 12px 16px;
    background: var(--v-bg-50);
  }
}
</style>
