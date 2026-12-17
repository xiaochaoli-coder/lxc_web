<script setup lang="ts">
const checked = ref(true)
</script>

<template>
  <div class="flex flex-col gap-16px max-wdith-600px">
    <div>
      <div class="text-body-1b">
        尺寸
      </div>
      <t-space direction="horizontal" class="p-y-16px">
        <t-switch v-model="checked" size="large" />
        <t-switch size="medium" />
        <t-switch size="small" />
      </t-space>
    </div>
  </div>
</template>

<style scoped>

</style>
