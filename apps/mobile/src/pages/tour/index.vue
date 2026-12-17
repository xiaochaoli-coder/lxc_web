<script setup lang="ts">
import Answer from './components/Answer.vue'
import Question from './components/Question.vue'
import { useTour } from './hook'
import { TourStep } from './types'

const router = useRouter()
const { curStep, initStepsInfo } = useTour()
onLoad((options: any) => {
  console.log('tour options', options)
  initStepsInfo(options?.type ?? 'default')
})

const isQuestionStep = computed(() => {
  return [
    TourStep.Q1,
    TourStep.Q2,
    TourStep.Q3,
    TourStep.Q4
  ].includes(curStep.value)
})
</script>

<template>
  <view class="tour-wrapper">
    <template v-if="isQuestionStep">
      <Question />
    </template>
    <template v-else>
      <Answer />
    </template>
  </view>
</template>

<style scoped lang="less">
.tour-wrapper {
  height: 100vh;
  background-color: var(--v-neutral-0);
  overflow: auto;
}
</style>
