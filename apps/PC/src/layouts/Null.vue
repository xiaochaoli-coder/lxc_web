<script setup lang="ts">
import { FadeTransition } from '@/components/Transition'
</script>

<template>
  <router-view v-slot="{ Component }">
    <FadeTransition>
      <component :is="Component" />
    </FadeTransition>
  </router-view>
</template>

<style scoped lang="less">

</style>
