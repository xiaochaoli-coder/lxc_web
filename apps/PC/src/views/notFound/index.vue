<script setup lang="ts">
import Empty from '@/components/Empty'
</script>

<template>
  <div class="not-found">
    <Empty>
      <template #tip>
        <span class="mt-32px text-headline-4 color-text-600">404</span>
      </template>
    </Empty>
  </div>
</template>

<style lang="less" scoped>
.not-found {
  height: calc(100vh - 64px);
}
</style>
