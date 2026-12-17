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

const level = computed(() => 'I'.repeat(Number(props.level)))
</script>

<template>
  <view class="AI-score">
    <view :style="`color: ${color};`">
      {{ props.score }}
    </view>
    <view v-if="props.level" :style="`background: ${color};`" class="risk-level">
      {{ level }}
    </view>
  </view>
</template>

<style scoped lang="less">
.AI-score {
  display: flex;
  align-items: center;
  gap: 8rpx;

  .risk-level {
    width: 48rpx;
    height: 28rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 14rpx;
    background: var(--v-bg-static-950);
    color: var(--v-text-static-0);
  }
}
</style>
