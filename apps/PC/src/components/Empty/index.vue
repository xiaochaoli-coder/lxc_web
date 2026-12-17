<script setup lang="ts">
import { $t } from '@/utils'

interface Props {
  tip?: string
}

const props = withDefaults(defineProps<Props>(), {})

const tipText = computed(() => {
  return props.tip || $t('common.noData')
})
</script>

<template>
  <div class="empty">
    <slot>
      <slot name="image">
        <img class="w-100% max-w-220px" src="@/assets/images/common/empty.png" alt="">
      </slot>
      <slot name="tip">
        <div class="mt-16px text-caption-1 color-text-500">
          {{ tipText }}
        </div>
      </slot>
    </slot>
  </div>
</template>

<style lang="scss" scoped>
.empty {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
</style>
