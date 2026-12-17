<script setup lang="ts">
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
</script>

<template>
  <wd-toast direction="vertical" :z-index="1000">
    <template #error>
      <v-svg-icon icon="WarningCircle" :fixed-color="false" :color="appStore.semanticColor.state.error['500']" size="56rpx" />
    </template>

    <template #success>
      <v-svg-icon icon="CheckCircle" :fixed-color="false" :color="appStore.semanticColor.state.success['500']" size="56rpx" />
    </template>

    <template #warning>
      <v-svg-icon icon="WarningTriangle" :fixed-color="false" :color="appStore.semanticColor.state.warning['500']" size="56rpx" />
    </template>
    <template #info>
      <v-svg-icon icon="InformationCircle" :fixed-color="false" :color="appStore.semanticColor.icon['brand-1']" size="56rpx" />
    </template>
  </wd-toast>
</template>

<style scoped lang="scss"></style>
