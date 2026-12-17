<script setup lang="ts">
const apiKey = ref('a120d800-9bc5-4c40-8cf8-09698bbe1299')
</script>

<template>
  <v-card :title="$t('devPortal.apiKey')" font="text-body-3b" class="api-key-card">
    <div class="flex items-center gap-8px">
      <t-input
        :model-value="apiKey"
        readonly
        class="flex-1"
      />
      <v-copy :content="apiKey" />
    </div>
  </v-card>
</template>

<style scoped lang="less">
.api-key-card {
  :deep(.t-input) {
    .t-input__inner {
      background: var(--v-bg-100);
    }
  }
}
</style>
