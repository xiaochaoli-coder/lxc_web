<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'

withDefaults(defineProps<{
  amount: string
  unit: string
  showSwap?: boolean
  swapDisabled?: boolean
}>(), {
  showSwap: true
})

const emit = defineEmits<{ swap: [] }>()

const appStore = useAppStore()
</script>

<template>
  <div class="flex items-center justify-between gap-8px">
    <span class="text-caption-2 color-text-500">{{ $t('mock.available') }}</span>
    <div class="flex items-center gap-8px text-caption-2 color-text-500">
      <span>{{ amount }} {{ unit }}</span>
      <button
        v-if="showSwap"
        type="button"
        class="flex items-center border-0 bg-transparent p-0"
        :class="swapDisabled ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'"
        :disabled="swapDisabled"
        @click="emit('swap')"
      >
        <SvgIcon icon="SwitchIcon" size="16" :color="appStore.semanticColor.icon['500']" />
      </button>
    </div>
  </div>
</template>
