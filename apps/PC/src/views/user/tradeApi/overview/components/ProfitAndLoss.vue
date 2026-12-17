<script setup lang="ts">
import { useAppStore } from '@/stores/app'

const props = defineProps<{
  title: string
  profitOrLoss: number | string
  radioValue: number | string
}>()
const appStore = useAppStore()
const isProfit = computed(() => {
  return Number(props.radioValue) >= 0
})
</script>

<template>
  <div class="min-h-150px">
    <v-card style="height: 150px;">
      <template #title>
        <div class="flex items-center gap-8px">
          <p class="text-body-1b color-text-950">
            {{ props.title }}
          </p>
        </div>
      </template>
      <div class="flex flex-col items-start">
        <p class="profit-or-loss text-headline-4 color-text-brand-1" :class="{ 'is-profit': isProfit }">
          {{ isProfit ? `+${$b(props.profitOrLoss).toFormat(2)}` : `${$b(props.profitOrLoss).toFormat(2)}` }}
        </p>
        <p class="radio-value flex items-center text-body-3b color-text-600 px-5px" :class="{ 'is-profit': isProfit }">
          <v-svg-icon
            :icon="isProfit ? 'GraphArrowIncrease' : 'GraphArrowDecrease'"
            :size="12"
            class="mr-4px"
            :color="isProfit ? appStore.semanticColor.state.success['500'] : appStore.semanticColor.state.error['500']"
          />
          {{ props.radioValue }} %
        </p>
      </div>
    </v-card>
  </div>
</template>

<style scoped lang="less">
.profit-or-loss {
  color: var(--v-state-error-500);
  &.is-profit {
    color: var(--v-state-success-500);
  }
}
.radio-value {
  background-color: var(--v-state-error-50);
  color: var(--v-state-error-500);
  &.is-profit {
    background-color: var(--v-state-success-50);
    color: var(--v-state-success-500);
  }
}
</style>
