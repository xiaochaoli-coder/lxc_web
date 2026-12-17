<script setup lang="ts">
const checked = ref(true)
</script>

<template>
  <div class="flex flex-col gap-16px max-wdith-600px">
    <div>
      <div class="text-body-1b">
        基础单选框
      </div>
      <t-space class="p-y-16px">
        <t-radio>未选中项</t-radio>
        <t-radio :checked="true">
          选中项
        </t-radio>
        <t-radio :checked="true" disabled>
          选中禁用态
        </t-radio>
        <t-radio disabled>
          未选中禁用态
        </t-radio>
      </t-space>
    </div>
  </div>
</template>

<style scoped>

</style>
