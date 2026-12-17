Kiểm tra danh sách



| Tên | Tuổi | Giới tính |
| --- | ---- | --------- |
| Minh | 1    | Nam       |
| Lan  | 2    | Nữ        |
| Tuấn | 3    | Khác      |



Kiểm tra khối mã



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
