<script setup lang="ts">
import type { VIPMaskOption } from '@/components/VIPMask/hooks.ts'
import { useVIPMask } from '@/components/VIPMask/hooks.ts'

const props = withDefaults(defineProps<VIPMaskOption>(), {
  position: () => ({}),
  opacity: 24
})

const option = computed(() => props)

const id = useId()

useVIPMask(`#${id}`, option)
</script>

<template>
  <div :id="id" class="vip-mask">
    <slot />
  </div>
</template>

<style scoped lang="less">

</style>
