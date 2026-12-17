List Test



| Name | Age | Gender      |
| ---- | --- | ----------- |
| John | 1   | Male        |
| Jane | 2   | Female      |
| Doe  | 3   | Other       |



Code Block Test



```vue
<script setup lang="ts">
import { useAIScore } from '@/components/AIScore/useAIScore'

defineOptions({ name: 'AIScore' })

const props = withDefaults(defineProps<Props>(), {
  level: false
})

interface Props {
  score: number
  level?: number | false
}

const { getColor } = useAIScore()

const color = computed(() => getColor({
  level: props.level || void 0,
  score: props.score
}))
</script>

<template>
  <span class="AI-score" :style="`color: ${color};`">
    {{ props.score }}
  </span>
</template>

<style scoped lang="less">

</style>
```
