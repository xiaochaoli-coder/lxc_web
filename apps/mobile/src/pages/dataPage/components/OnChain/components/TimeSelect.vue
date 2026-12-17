<script setup lang="ts">
import type { Time } from '@/components/TimeSelectPopup/types'
import TagTabs from '@/components/TagTabs'
import { formatTime } from '@/utils'

const props = withDefaults(defineProps<Props>(), {
  options: () => []
})

interface Props {
  options?: Array<Time | string> | Array<{ time: Time, value: string | number }>
}

const modelValue = defineModel<string | number>()

const tagOptions = computed(() => {
  return props.options.map(item => {
    const time = typeof item === 'string' ? item : item.time
    return {
      label: formatTime(time as Time),
      value: typeof item === 'string' ? item : item.value
    }
  })
})
</script>

<template>
  <TagTabs v-model="modelValue" :options="tagOptions" />
</template>
