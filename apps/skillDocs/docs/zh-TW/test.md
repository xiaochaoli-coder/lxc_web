列表測試



| 姓名 | 年齡 | 性別         |
| ---- | ---- | ------------ |
| 張三 | 1    | 男           |
| 李四 | 2    | 女           |
| 王五 | 3    | 沃爾瑪塑膠袋 |



程式碼塊測試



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
