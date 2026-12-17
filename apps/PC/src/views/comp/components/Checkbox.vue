<script setup lang="ts">
const checked = ref(true)
</script>

<template>
  <div class="flex flex-col gap-16px max-wdith-600px">
    <div>
      <div class="text-body-1b">
        默认复选框
      </div>
      <t-space direction="vertical" class="p-y-16px ">
        <t-checkbox v-model="checked" />
      </t-space>
    </div>
    <div>
      <div class="text-body-1b">
        文本复选框
      </div>
      <t-space direction="vertical" class="p-y-16px ">
        <t-checkbox v-model="checked" label="文本" />
      </t-space>
    </div>
  </div>
</template>

<style scoped>

</style>
