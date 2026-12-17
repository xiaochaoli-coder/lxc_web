<script setup lang="ts">

</script>

<template>
  <div class="box">
    <slot />
  </div>
</template>

<style scoped lang="less">
.box {
  border: 1px solid var(--v-border-200);
  padding: 16px;
}
</style>
