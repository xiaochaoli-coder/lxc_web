<script setup lang="ts">
import LeftBar from './components/LeftBar/index.vue'
</script>

<template>
  <v-page>
    <div class="flex items-start gap-16px h-full">
      <LeftBar class="flex-[0_0_300px]" />
      <div class="min-w-0 flex-1 h-full">
        <router-view />
      </div>
    </div>
  </v-page>
</template>

<style scoped lang="less"></style>
