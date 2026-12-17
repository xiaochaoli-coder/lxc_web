<script setup lang="ts">
import { useAIScore } from '@/components/AIScore/useAIScore'

interface Props {
  level: number
}

const props = withDefaults(defineProps<Props>(), {})

const { getColor } = useAIScore()

const color = computed(() => getColor({
  level: props.level
}))

const level = computed(() => 'I'.repeat(Number(props.level)))
</script>

<template>
  <span v-if="props.level" :style="`background: ${color};`" class="risk-level">
    {{ level }}
  </span>
</template>

<style scoped lang="less">
.risk-level {
  width: 24px;
  height: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 7px;
  background: var(--v-bg-static-950);
  color: var(--v-text-static-0);
}
</style>
