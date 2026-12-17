<script setup lang="ts">
import type { Font } from './types'
import { SkeletonText } from './index'

defineOptions({ name: 'SkeletonParagraph' })

const props = withDefaults(defineProps<Props>(), {
  row: 1
})

interface Props {
  font: Font
  row?: number | string
}
</script>

<template>
  <view class="skeleton_paragraph">
    <SkeletonText v-for="item in Number(props.row)" :key="item" :font="props.font" />
  </view>
</template>

<style scoped lang="less">

</style>
