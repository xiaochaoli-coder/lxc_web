<script setup lang="ts">
import type { TourQuestion } from '../types'
import { useTour } from '../hook'

const { curStepInfo, next } = useTour()
const questionText = computed(() => {
  return (curStepInfo.value as TourQuestion).question || ''
})
const questionDesc = computed(() => {
  return (curStepInfo.value as TourQuestion).desc || ''
})
const questionOptions = computed(() => {
  return (curStepInfo.value as TourQuestion).options || []
})
</script>

<template>
  <view class="question-step">
    <view class="question-top flex items-center">
      <image src="/static/images/tour/question.png" mode="widthFix" />
      <view class="question-content text-body-3b">
        {{ questionText }}
        <view class="question-pointer" />
      </view>
    </view>
    <view class="question-bottom p-48rpx">
      <view class="question-tips text-caption-1 mb-32rpx">
        {{ questionDesc }}
      </view>
      <template v-for="option in questionOptions" :key="option">
        <view class="question-option text-caption-1 flex items-center mb-32rpx" @click="next">
          {{ option }}
        </view>
      </template>
    </view>
  </view>
</template>

<style scoped lang="less">
.question-step {
  width: 100%;
  .question-top {
    width: 100%;
    padding: 32rpx;
    image {
      width: 50%;
    }
    .question-content {
      position: relative;
      width: 50%;
      padding: 40rpx 18rpx;
      border: 1px solid var(--v-neutral-950);
      height: fit-content;
      color: var(--v-neutral-950);
      .question-pointer {
        position: absolute;
        top: 50%;
        transform: translateY(-50%) rotateZ(45deg);
        left: -17rpx;
        width: 32rpx;
        height: 32rpx;
        border: 1px solid var(--v-neutral-950);
        border-top: none;
        border-right: none;
        background-color: var(--v-neutral-0);
      }
    }
  }
  .question-bottom {
    .question-tips {
      color: var(--v-neutral-500);
    }
    .question-option {
      width: 100%;
      height: 168rpx;
      padding: 20rpx 24rpx;
      border: 1px solid var(--v-neutral-200);
      color: var(--v-neutral-950);
    }
  }
}
</style>
