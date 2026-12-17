<script setup lang="ts">
import type { Icon } from '@valulu/svg-library'
import { useAppStore } from '@/stores/app'

withDefaults(
  defineProps<{
    icon?: Icon
    iconSize?: number | string
    title?: string
    font?: string
    noBorder?: boolean
    backgroundColor?: string
  }>(),
  {
    iconSize: 28,
    font: 'text-body-1b'
  }
)

const appStore = useAppStore()
</script>

<template>
  <div
    class="p-16px flex flex-col"
    :style="{ border: noBorder ? 'none' : 'solid 1px var(--v-border-200)', backgroundColor: backgroundColor || '' }"
  >
    <div
      v-if="icon || title || $slots.title || $slots.action "
      class="flex items-center justify-between m-b-16px"
    >
      <div class="flex items-center">
        <v-svg-icon
          v-if="icon"
          :icon="icon"
          :size="iconSize"
          class="m-r-8px"
          :color="appStore.semanticColor.icon['950']"
        />
        <slot name="title">
          <div v-if="title" :class="font">
            {{ title }}
          </div>
        </slot>
      </div>
      <div class="flex-1">
        <slot name="action" />
      </div>
    </div>
    <slot />
  </div>
</template>

<style scoped lang="scss"></style>
