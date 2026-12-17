import type { EventBusKey } from '@vueuse/core'
import { useEventBus } from '@vueuse/core'
import { $t } from '@/utils'

const eventBusKey: EventBusKey<Array<string>> = Symbol('tutorial')

export function useTutorial() {
  const bus = useEventBus(eventBusKey)

  function setupTutorial(callback: (steps?: Array<string>) => void) {
    bus.on(callback)
  }

  function openTutorial(steps?: Array<string>) {
    bus.emit(steps)
  }

  const questionMap = new Map()
  questionMap.set('Q1', () => ({
    title: $t('tutorial.Q1Title'),
    subTitle: $t('tutorial.Q1SubTitle'),
    answers: [
      $t('tutorial.Q1AnswerA'),
      $t('tutorial.Q1AnswerB')
    ]
  }))
  questionMap.set('Q2', () => ({
    title: $t('tutorial.Q2Title'),
    subTitle: $t('tutorial.Q2SubTitle'),
    answers: [
      $t('tutorial.Q2AnswerA'),
      $t('tutorial.Q2AnswerB')
    ]
  }))
  questionMap.set('Q3', () => ({
    title: $t('tutorial.Q3Title'),
    subTitle: $t('tutorial.Q3SubTitle'),
    answers: [
      $t('tutorial.Q3AnswerA'),
      $t('tutorial.Q3AnswerB')
    ]
  }))
  questionMap.set('Q4', () => ({
    title: $t('tutorial.Q4Title'),
    subTitle: $t('tutorial.Q4SubTitle'),
    answers: [
      $t('tutorial.Q4AnswerA'),
      $t('tutorial.Q4AnswerB')
    ]
  }))

  const introMap = new Map()
  introMap.set('intro1', () => ({
    image: 'intro1',
    tag: $t('tutorial.intro1'),
    content: 'intro1'
  }))
  introMap.set('intro2', () => ({
    image: 'intro2',
    tag: $t('tutorial.intro2'),
    content: 'intro2'
  }))
  introMap.set('intro3', () => ({
    image: 'intro3',
    tag: $t('tutorial.intro3'),
    content: 'intro3'
  }))
  introMap.set('intro4', () => ({
    image: 'intro4',
    tag: $t('tutorial.intro4'),
    content: 'intro4'
  }))
  introMap.set('intro5', () => ({
    image: 'intro5',
    tag: $t('tutorial.intro5'),
    content: 'intro5'
  }))

  return {
    setupTutorial,
    openTutorial,
    questionMap,
    introMap
  }
}
