<script setup lang="ts">
import type { TourAnswer } from '../types'
import { LocaleType } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { useTour } from '../hook'
import Finsh from './finsh.vue'

const appStore = useAppStore()
const router = useRouter()
const { curStepInfo, next, isLastStep, isFinish, tourType } = useTour()
const answerImg = computed(() => {
  const imgName = (curStepInfo.value as TourAnswer).img || ''
  const locale = appStore.locale === LocaleType.ZH_TW ? LocaleType.ZH_CN : appStore.locale
  return `/static/images/tour/${imgName}/${locale}.png`
})
const answerNodes = computed(() => {
  return (curStepInfo.value as TourAnswer).answer(appStore.locale)
})
const answerTip = computed(() => {
  return (curStepInfo.value as TourAnswer).tip || ''
})
const isFinishStep = computed(() => {
  return tourType.value === 'default' && isFinish.value
})
function finsh() {
  const pages = getCurrentPages()
  if (pages.length > 1) {
    router.back()
  } else {
    router.replace({ path: '/' })
  }
}
</script>

<template>
  <view class="answer-step" :class="{ 'just-img': (curStepInfo as TourAnswer).justImg }">
    <view v-if="!isFinishStep" class="answer-content flex flex-col items-center">
      <image :src="answerImg" mode="widthFix" class="mb-48rpx" />
      <view v-if="!(curStepInfo as TourAnswer).justImg" class="answer-info w-full">
        <view class="answer-tip text-caption-2">
          {{ answerTip }}
        </view>
        <scroll-view class="answer-text text-caption-1" :scroll-y="true">
          <rich-text :nodes="answerNodes" />
        </scroll-view>
        <wd-button v-if="tourType !== 'default' && isLastStep" theme="primary" class="mt-48rpx w-full" @click="finsh">
          {{ $t('welcome.iKnow') }}
        </wd-button>
        <wd-button v-else theme="primary" class="mt-48rpx w-full" @click="next">
          {{ $t('tutorial.next') }}
        </wd-button>
      </view>
    </view>
    <Finsh v-else />
  </view>
</template>

<style scoped lang="less">
.answer-step {
  &.just-img {
    height: 100%;
    .answer-content {
      image {
        height: calc(100vh - 165rpx) !important;
      }
    }
  }
  .answer-content {
    padding: 48rpx 48rpx 0px 48rpx;
    width: 100%;
    image {
      height: 520rpx !important;
    }
    .answer-info {
      background-color: var(--v-primitive-brand-primary-50);
      position: relative;
      padding: 88rpx 32rpx 48rpx 32rpx;
      .answer-tip {
        position: absolute;
        left: 0px;
        top: 0px;
        color: var(--v-primitive-brand-primary-500);
        padding: 12rpx 32rpx;
        background: rgba(61, 106, 242, 0.24);
      }
      .answer-text {
        max-height: 344rpx;
      }
    }
  }
}
</style>
