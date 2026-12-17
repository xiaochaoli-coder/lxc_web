<script setup lang="ts">
import type { Icon } from '@/components/SvgIcon'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'

interface Props {
  title: string
  icon: Icon
  chart?: boolean
}

const props = defineProps<Props>()

const appStore = useAppStore()
</script>

<template>
  <div class="card">
    <div class="card_header flex flex-items-center flex-justify-between gap-8px">
      <div class="flex flex-items-center gap-8px">
        <SvgIcon
          :icon="props.icon"
          size="24"
          :color="appStore.semanticColor.icon['950']"
        />
        <div class="text-body-3b color-text-950 flex-shrink-0">
          {{ props.title }}
        </div>
      </div>
      <slot name="actions" />
    </div>
    <div v-if="props.chart" class="mt-16px flex-1 flow-root pos-relative">
      <div class="pos-absolute top-0 right-0 bottom-0 left-0">
        <slot />
      </div>
    </div>
    <div v-else class="mt-16px flex-1 overflow-hidden">
      <slot />
    </div>
  </div>
</template>

<style scoped lang="less">
.card {
  padding: 16px;
  border: 1px solid var(--v-border-200);
  background: var(--v-bg-000);
  display: flex;
  flex-direction: column;
}
</style>
