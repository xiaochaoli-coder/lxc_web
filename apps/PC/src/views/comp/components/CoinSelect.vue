<script setup lang="ts">
function change(val: any) {
  console.log(val)
}

const value = ref()
</script>

<template>
  <div class="flex flex-col gap-16px max-wdith-600px">
    <div>
      <div class="text-body-1b">
        尺寸
      </div>
      <t-space direction="vertical" class="p-y-16px">
        <v-token-select size="large" />
        <v-token-select v-model="value" @update:model-value="change" />
        <v-token-select size="small" />
      </t-space>
    </div>
  </div>
</template>

<style scoped></style>
