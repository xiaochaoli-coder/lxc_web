<script setup lang="ts">
import { LocaleType, StorageKeyType } from '@valulu/enums'
import { Carousel, Slide } from 'vue3-carousel'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { SubDialog } from '@/utils/layoutDialogQueue.ts'
import { VSessionStorage } from '@/utils/storage.ts'
import 'vue3-carousel/carousel.css'

const props = defineProps<{
  weight: number
}>()

const visible = ref(false)
const router = useRouter()
const userStore = useUserStore()
const appStore = useAppStore()
const subDialog = new SubDialog({
  weight: props.weight,
  type: 'pending',
  onOpen: () => {
    visible.value = true
  }
})
const currentStep = ref(0)
const isCarouselLooping = ref(false)

function handleCarouselLoop() {
  isCarouselLooping.value = true
  requestAnimationFrame(() => {
    isCarouselLooping.value = false
  })
}

const step1ImgMap: Partial<Record<LocaleType, string>> = {
  [LocaleType.ZH_CN]: new URL('@/assets/images/noLogin/step1/zh-CN.png', import.meta.url).href,
  [LocaleType.ZH_TW]: new URL('@/assets/images/noLogin/step1/zh-TW.png', import.meta.url).href,
  [LocaleType.EN_US]: new URL('@/assets/images/noLogin/step1/en-US.png', import.meta.url).href,
  [LocaleType.VI_VN]: new URL('@/assets/images/noLogin/step1/vi-VN.png', import.meta.url).href
}
const step2ImgMap: Partial<Record<LocaleType, string>> = {
  [LocaleType.ZH_CN]: new URL('@/assets/images/noLogin/step2/zh-CN.png', import.meta.url).href,
  [LocaleType.ZH_TW]: new URL('@/assets/images/noLogin/step2/zh-TW.png', import.meta.url).href,
  [LocaleType.EN_US]: new URL('@/assets/images/noLogin/step2/en-US.png', import.meta.url).href,
  [LocaleType.VI_VN]: new URL('@/assets/images/noLogin/step2/vi-VN.png', import.meta.url).href
}
const step3ImgMap: Partial<Record<LocaleType, string>> = {
  [LocaleType.ZH_CN]: new URL('@/assets/images/noLogin/step3/zh-CN.png', import.meta.url).href,
  [LocaleType.ZH_TW]: new URL('@/assets/images/noLogin/step3/zh-TW.png', import.meta.url).href,
  [LocaleType.EN_US]: new URL('@/assets/images/noLogin/step3/en-US.png', import.meta.url).href,
  [LocaleType.VI_VN]: new URL('@/assets/images/noLogin/step3/vi-VN.png', import.meta.url).href
}

const stepSlides = computed(() => {
  const fallbackImg = step1ImgMap[LocaleType.ZH_CN]!
  return [
    {
      img: step1ImgMap[appStore.locale] ?? fallbackImg,
      descKey: 'layout.noLoginDialogStep1Desc'
    },
    {
      img: step2ImgMap[appStore.locale] ?? step2ImgMap[LocaleType.ZH_CN]!,
      descKey: 'layout.noLoginDialogStep2Desc'
    },
    {
      img: step3ImgMap[appStore.locale] ?? step3ImgMap[LocaleType.ZH_CN]!,
      descKey: 'layout.noLoginDialogStep3Desc'
    }
  ]
})
function open() {
  visible.value = true
}
function close() {
  visible.value = false
  VSessionStorage.set(StorageKeyType.NO_LOGIN_DIALOG_SEEN, true)
  subDialog.done()
}
function initSeen() {
  if (userStore.isLogin) {
    subDialog.setSkip()
    return
  }
  const seen = VSessionStorage.get(StorageKeyType.NO_LOGIN_DIALOG_SEEN)
  if (seen) {
    subDialog.setSkip()
    return
  }
  subDialog.setOpen()
}
function handleConfirm() {
  close()
  router.push('/login')
}
onMounted(() => {
  initSeen()
})
defineExpose({
  open,
  close
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="false"
    :footer="false"
    :close-btn="false"
    top="5%"
    class="no-login-dialog-container"
    :width="[LocaleType.ZH_CN, LocaleType.ZH_TW].includes(appStore.locale) ? 1100 : 1150"
    destroy-on-close
    @close="close"
  >
    <div class="no-login-dialog flex flex-col items-start justify-center">
      <div class="no-login-dialog-close-btn" @click="close">
        <v-svg-icon icon="Delete1" size="16" :color="appStore.semanticColor.icon['950']" />
      </div>
      <div class="no-login-dialog-title flex items-center gap-4px mb-16px w-90%">
        <v-svg-icon icon="Stars3" size="56" :color="appStore.semanticColor.icon['brand-1']" />
        <span class="text-headline-3 text-color-950">{{ $t('layout.noLoginDialogTitle') }}</span>
      </div>
      <div class="no-login-dialog-desc w-82%">
        <p class="text-body-2 text-color-950 mb-12px">
          <i18n-t
            keypath="layout.noLoginDialogDesc1"
          >
            <template #number>
              <span class="text-body-1b text-state-success-500">+31.85%</span>
            </template>
          </i18n-t>
        </p>
        <p class="text-body-2b text-color-950">
          {{ $t('layout.noLoginDialogDesc2') }}
        </p>
      </div>
      <div class="no-login-dialog-steps">
        <div class="no-login-dialog-step-valulu">
          <img src="@/assets/images/noLogin/valulu.png">
        </div>
        <Carousel
          v-model="currentStep"
          class="no-login-dialog-carousel w-full"
          :class="isCarouselLooping && 'is-looping'"
          :height="360"
          :autoplay="3000"
          :items-to-show="2.9"
          snap-align="center"
          wrap-around
          mouse-drag
          touch-drag
          @loop="handleCarouselLoop"
        >
          <Slide
            v-for="(step, index) in stepSlides"
            :key="index"
          >
            <div class="no-login-dialog-step-inner">
              <img :src="step.img" class="no-login-dialog-step-img">
              <div class="no-login-dialog-step-desc text-caption-2b text-color-950 p-8px">
                {{ $t(step.descKey) }}
              </div>
            </div>
          </Slide>
        </Carousel>
      </div>
      <div class="no-login-dialog-tips w-full text-body-2b text-color-950 text-center mb-22px">
        {{ $t('layout.noLoginDialogTips') }}
      </div>
      <div class="no-login-dialog-action w-full mb-22px">
        <t-button theme="primary" size="large" block @click="handleConfirm">
          {{ $t('layout.noLoginDialogAction') }}
        </t-button>
      </div>
      <div class="no-login-dialog-features w-full flex items-center justify-center" :class="[LocaleType.ZH_CN, LocaleType.ZH_TW].includes(appStore.locale) ? 'gap-32px' : 'gap-24px'">
        <div class="flex items-center gap-4px">
          <v-svg-icon icon="Long" size="24" :color="appStore.semanticColor.icon['brand-1']" />
          <span>
            {{ $t('layout.noLoginDialogFeature1') }}
          </span>
        </div>
        <div class="flex items-center gap-4px">
          <v-svg-icon icon="ChartColumn" size="24" :color="appStore.semanticColor.icon['brand-1']" />
          <span>
            {{ $t('layout.noLoginDialogFeature2') }}
          </span>
        </div>
        <div class="flex items-center gap-4px">
          <v-svg-icon icon="ShieldCheck" size="24" :color="appStore.semanticColor.icon['brand-1']" />
          <span>
            {{ $t('layout.noLoginDialogFeature3') }}
          </span>
        </div>
      </div>
    </div>
  </t-dialog>
</template>

<style scoped lang="less">
.no-login-dialog {
  overflow: hidden;
  .no-login-dialog-close-btn {
    position: absolute;
    right: 12px;
    top: 12px;
    cursor: pointer;
  }
  .no-login-dialog-steps {
    position: relative;
    width: 100%;
    .no-login-dialog-step-inner {
      position: relative;
      height: 360px;
      transform: scale(0.8);
      transform-origin: center center;
      transition: transform 0.3s cubic-bezier(0.42, 0, 0.58, 1);
      width: 100%;
    }
    .no-login-dialog-step-img {
      display: block;
      height: 100%;
      object-fit: contain;
      width: 100%;
    }
    .no-login-dialog-step-desc {
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      bottom: 36px;
      width: 85%;
      background: var(--v-bg-50);
      text-align: center;
    }
    .no-login-dialog-step-valulu {
      position: absolute;
      right: 0;
      top: -138px;
      z-index: 0;
      img {
        width: 180px;
      }
    }
  }
  .no-login-dialog-carousel {
    :deep(.carousel__viewport) {
      height: 360px;
      overflow: visible;
    }
    :deep(.carousel__track) {
      align-items: center;
    }
    :deep(.carousel__slide) {
      display: flex;
      align-items: center;
      justify-content: center;
    }
    :deep(.carousel__slide--active) {
      z-index: 1;
      .no-login-dialog-step-inner {
        transform: scale(1);
      }
    }
    &.is-looping :deep(.no-login-dialog-step-inner) {
      transition: none;
    }
    :deep(.carousel__slide--clone) .no-login-dialog-step-inner {
      transition: none;
    }
  }
  .no-login-dialog-tips {
    padding: 12px 0px;
    border-top: 1px solid rgba(61, 106, 242, 0);
    border-bottom: 1px solid rgba(61, 106, 242, 0);
    background: linear-gradient(
      90deg,
      rgba(235, 240, 255, 0) 0%,
      var(--v-bg-brand-1-light) 50%,
      rgba(235, 240, 255, 0) 100%
    );
  }
}
</style>

<style lang="less">
.no-login-dialog-container {
  .t-dialog__body {
    background: linear-gradient(180deg, var(--v-bg-brand-1-light) 0%, rgba(235, 240, 255, 0) 100%), var(--v-bg-000);
  }
}
</style>
