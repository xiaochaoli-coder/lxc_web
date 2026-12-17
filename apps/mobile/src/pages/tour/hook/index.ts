import type { TourAnswer, TourQuestion } from '../types'
import { $t } from '@/utils'
import { getA1, getA2, getA3, getA4 } from '../nodes'
import { TourStep } from '../types'

const stepsInfo = ref(new Map<TourStep, TourQuestion | TourAnswer>())
// 当前步骤
const curStep = ref<TourStep>(TourStep.Q1)
// 步骤序列
const steps = computed(() => Array.from(stepsInfo.value.keys()))
// 当前步骤的信息
const curStepInfo = computed(() => stepsInfo.value.get(curStep.value))
// 是否是最后一步
const isLastStep = computed(() => {
  const curIndex = steps.value.indexOf(curStep.value)
  return curIndex === steps.value.length - 1
})
const isFinish = ref<boolean>(false)
const tourType = ref<'default' | 'rank' | 'chart' | 'long' | 'short'>('default')

function _initDefaultStepsInfo() {
  curStep.value = TourStep.Q1
  stepsInfo.value.clear()
  stepsInfo.value.set(TourStep.Q1, {
    question: $t('tutorial.Q1Title'),
    desc: $t('tutorial.Q1SubTitle'),
    options: [$t('tutorial.Q1AnswerA'), $t('tutorial.Q1AnswerB')]
  })
  stepsInfo.value.set(TourStep.A1, {
    img: 'a1',
    tip: $t('tutorial.intro1'),
    answer: getA1
  })
  stepsInfo.value.set(TourStep.Q2, {
    question: $t('tutorial.Q2Title'),
    desc: $t('tutorial.Q2SubTitle'),
    options: [$t('tutorial.Q2AnswerA'), $t('tutorial.Q2AnswerB')]
  })
  stepsInfo.value.set(TourStep.A2, {
    img: 'a2',
    tip: $t('tutorial.intro2'),
    answer: getA2
  })
  stepsInfo.value.set(TourStep.Q3, {
    question: $t('tutorial.Q3Title'),
    desc: $t('tutorial.Q3SubTitle'),
    options: [$t('tutorial.Q3AnswerA'), $t('tutorial.Q3AnswerB')]
  })
  stepsInfo.value.set(TourStep.A3, {
    img: 'a3',
    tip: $t('tutorial.intro3'),
    answer: getA3
  })
  stepsInfo.value.set(TourStep.Q4, {
    question: $t('tutorial.Q4Title'),
    desc: $t('tutorial.Q4SubTitle'),
    options: [$t('tutorial.Q4AnswerA'), $t('tutorial.Q4AnswerB')]
  })
  stepsInfo.value.set(TourStep.A4, {
    img: 'a4',
    tip: $t('tutorial.intro4'),
    answer: getA4
  })
}
function _initRankStepsInfo() {
  curStep.value = TourStep.A1
  stepsInfo.value.clear()
  stepsInfo.value.set(TourStep.A1, {
    img: 'a1',
    tip: $t('tutorial.intro1'),
    answer: getA1
  })
}
function _initLongStepsInfo() {
  curStep.value = TourStep.A5
  stepsInfo.value.clear()
  stepsInfo.value.set(TourStep.A5, {
    img: 'long',
    justImg: true,
    tip: '',
    answer: () => ''
  })
}
function _initShortStepsInfo() {
  curStep.value = TourStep.A6
  stepsInfo.value.clear()
  stepsInfo.value.set(TourStep.A6, {
    img: 'short',
    justImg: true,
    tip: '',
    answer: () => ''
  })
}
function _initChartStepsInfo() {
  curStep.value = TourStep.Q1
  stepsInfo.value.clear()
}

export function useTour() {
  function initStepsInfo(type: 'default' | 'rank' | 'chart' | 'long' | 'short') {
    tourType.value = type
    switch (type) {
      case 'default':
        _initDefaultStepsInfo()
        break
      case 'rank':
        _initRankStepsInfo()
        break
      case 'long':
        _initLongStepsInfo()
        break
      case 'short':
        _initShortStepsInfo()
        break
      case 'chart':
        _initChartStepsInfo()
        break
    }
  }
  function next() {
    if (isLastStep.value) {
      isFinish.value = true
      return
    }
    // TODO: 下一题逻辑
    const curIndex = steps.value.indexOf(curStep.value)
    if (curIndex < steps.value.length - 1) {
      curStep.value = steps.value[curIndex + 1]
    }
    console.log('next step:', curStep.value)
  }
  return {
    curStep,
    curStepInfo,
    tourType,
    isFinish,
    isLastStep,
    initStepsInfo,
    next
  }
}
