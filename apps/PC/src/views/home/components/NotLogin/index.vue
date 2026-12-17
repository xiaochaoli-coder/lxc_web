<script lang="ts" setup>
import { vIntersectionObserver } from '@vueuse/components'
import { scrollToView } from '@/utils'
import FAQs from './FAQs.vue'
import Feedback from './Feedback.vue'
import ForYou from './ForYou.vue'
import Main from './Main.vue'

const currentSectionIndex = ref(0)
const isScrolling = ref(false)

function scrollToIndex(index: number) {
  if (index < 0 || index >= 3) return

  isScrolling.value = true
  currentSectionIndex.value = index

  // 动画结束后释放锁（时间需与 CSS transition 一致）
  setTimeout(() => {
    isScrolling.value = false
  }, 1000)
}

const pageScrollVisible = ref(false)
const pageScrollRef = useTemplateRef<HTMLDivElement>('pageScroll')

function onElementVisibility(state: boolean) {
  pageScrollVisible.value = state
}

onMounted(() => {
  window.addEventListener('wheel', e => {
    if (!pageScrollVisible.value) return

    // 如果正在滚动中，则忽略
    if (isScrolling.value) {
      e.preventDefault()
      return
    }

    // console.log(pageScrollRef.value?.getBoundingClientRect())

    if (e.deltaY > 0) {
      // 向下滚动
      if (currentSectionIndex.value < 2) {
        e.preventDefault()
        scrollToIndex(currentSectionIndex.value + 1)
      }
    } else {
      // 向上滚动
      if (currentSectionIndex.value > 0) {
        e.preventDefault()
        if (pageScrollRef.value!.getBoundingClientRect().y === 64) {
          scrollToIndex(currentSectionIndex.value - 1)
        } else {
          scrollToView(pageScrollRef.value!)
        }
      }
    }
  }, {
    passive: false,
    capture: true
  })
})

const height = ref(`auto`)

function onFeedbackLoad(e: HTMLDivElement) {
  height.value = `${e.clientHeight}px`
}

const currentPage = ref(0)

const onMainIntersectionObserver: IntersectionObserverCallback = ([{ isIntersecting }]) => {
  if (!isIntersecting) return
  currentPage.value = 0
  console.log(currentPage)
}

const onForYouIntersectionObserver: IntersectionObserverCallback = ([{ isIntersecting }]) => {
  if (!isIntersecting) return
  currentPage.value = 1
  console.log(currentPage)
}

const onFeedbackIntersectionObserver: IntersectionObserverCallback = ([{ isIntersecting }]) => {
  if (!isIntersecting) return
  currentPage.value = 2
  console.log(currentPage)
}

const onFAQsIntersectionObserver: IntersectionObserverCallback = ([{ isIntersecting }]) => {
  if (!isIntersecting) return
  currentPage.value = 3
  console.log(currentPage)
}
</script>

<template>
  <div class="not-login">
    <!--    <div ref="pageScroll" v-element-visibility="onElementVisibility" class="page-scroll"> -->
    <!--      <div class="page-scroll_inner" :style="`transform: translateY(-${currentSectionIndex * 100}vh); height: ${height}`"> -->
    <!--        <Main /> -->
    <!--        <ForYou /> -->
    <!--        <Feedback @load="onFeedbackLoad" /> -->
    <!--      </div> -->
    <!--    </div> -->
    <Main v-intersection-observer="[onMainIntersectionObserver, { threshold: 0.5 }]" />
    <ForYou v-intersection-observer="[onForYouIntersectionObserver, { threshold: 0.5 }]" />
    <Feedback v-intersection-observer="[onFeedbackIntersectionObserver, { threshold: 0.5 }]" @load="onFeedbackLoad" />
    <FAQs v-intersection-observer="[onFAQsIntersectionObserver, { threshold: 0.5 }]" />
    <div class="navigator">
      <div v-for="i in 4" :key="i" class="navigator_item" :class="i - 1 === currentPage && 'active'" />
    </div>
  </div>
</template>

<style lang="less" scoped>
.not-login {
  .page-scroll {
    min-height: 100vh;
    overflow: hidden;

    .page-scroll_inner {
      transition: transform 1000ms cubic-bezier(0.6, 0.05, 0.35, 1);
    }
  }

  .navigator {
    position: fixed;
    right: 8px;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;

    &_item {
      width: 4px;
      height: 12px;
      background: var(--v-bg-300);
      transition: all 0.3s;
      border-radius: 2px;

      &.active {
        background: var(--v-state-brand-1-300);
        height: 20px;
      }
    }
  }
}
</style>
