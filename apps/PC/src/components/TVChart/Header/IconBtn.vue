<script setup lang="ts">
import type { Icon } from '@valulu/svg-library'
import { useAppStore } from '@/stores/app'

defineProps<{
  icon: Icon
  tooltip?: string
  id?: string
}>()

defineEmits(['click'])

const appStore = useAppStore()
</script>

<template>
  <t-tooltip :content="tooltip" :show-arrow="false">
    <div :id="id" class="w-32px h-32px flex justify-center items-center cursor-pointer" @click="$emit('click')">
      <v-svg-icon :icon="icon" size="18" :color="appStore.semanticColor.icon['950']" />
    </div>
  </t-tooltip>
</template>

<style scoped lang="less"></style>
