<script setup lang="ts">
const checked = ref(true)

const current = ref(1)
const pageSize = ref(5)
</script>

<template>
  <div class="flex flex-col gap-16px">
    <t-pagination
      v-model="current"
      v-model:page-size="pageSize"
      :total="100"
    />

    <t-pagination
      v-model="current"
      :page-size="10"
      :total="36"
      show-first-and-last-page-btn
    />
  </div>
</template>

<style scoped>

</style>
