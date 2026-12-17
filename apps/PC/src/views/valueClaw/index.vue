<script setup lang="ts">
import ValueClawChat from '@/components/ValueClawChat'

const valueClawChatRef = useTemplateRef<InstanceType<typeof ValueClawChat>>('valueClawChat')

onMounted(async () => {
  await nextTick()
  await valueClawChatRef.value?.onOpen()
})

onUnmounted(() => {
  valueClawChatRef.value?.onClose()
})
</script>

<template>
  <ValueClawChat ref="valueClawChat" presentation="page" />
</template>
