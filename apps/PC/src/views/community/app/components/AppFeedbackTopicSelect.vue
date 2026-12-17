<script setup lang="ts">
import type { AppFeedbackTopic } from '../composables/useAppFeedbackPostEditor'

defineProps<{
  options: AppFeedbackTopic[]
}>()

const modelValue = defineModel<string | number>({ default: '' })
</script>

<template>
  <div class="app-feedback-topic-select">
    <t-select
      v-model="modelValue"
      class="app-feedback-topic-select__control"
      :options="options.map(item => ({ label: item.name, value: item.id }))"
      :placeholder="$t('community.selectFeedbackTopic')"
      size="medium"
    />
  </div>
</template>

<style scoped lang="less">
.app-feedback-topic-select {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--v-border-200);
  background: var(--v-bg-000);

  &__label {
    flex-shrink: 0;
  }

  &__control {
    flex: 1;
    min-width: 0;
  }
}
</style>
