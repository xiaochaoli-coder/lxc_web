<script setup lang="ts">
import { useAppStore } from '@/stores/app'
import { BASE_PATH } from '@/utils/alova'

interface CaptchaData {
  id: string
  captcha: {
    type: string
    backgroundImage: string
    templateImage: string
    backgroundImageTag: string
    templateImageTag: string
    backgroundImageWidth: number
    backgroundImageHeight: number
    templateImageWidth: number
    templateImageHeight: number
    data: string
  }
}

interface TrackPoint {
  x: number
  y: number
  type: 'down' | 'move' | 'up'
  t: number
}

interface RequestOptions {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: any
  header?: Record<string, string>
}

type FeedbackType = 'success' | 'error' | ''

const props = defineProps<{
  account: string
  /** 为 true 时不触发获取验证码（如邮箱命中注册黑名单） */
  triggerDisabled?: boolean
}>()

const emit = defineEmits<{
  (e: 'success'): void
  (e: 'open', show: () => void): void
}>()

const appStore = useAppStore()

const isVisible = ref(false)

watch(isVisible, newVal => {
  if (newVal) {
    nextTick(() => {
      initCaptcha()
    })
  }
})

function uniRequest<T = any>(options: RequestOptions): Promise<T> {
  return new Promise((resolve, reject) => {
    uni.request({
      ...options,
      header: {
        'Content-Type': 'application/json;charset=UTF-8',
        ...options.header
      },
      success: res => {
        if (res.statusCode === 200 && res.data) {
          resolve(res.data as T)
        } else {
          reject(new Error(`Request failed with status: ${res.statusCode}`))
        }
      },
      fail: reject
    })
  })
}

const count = ref(0)
const activeCaptcha = computed(() => count.value === 0)
const tips = computed(() => {
  return count.value === 0 ? $t('login.sendCaptcha') : `${$t('login.resend')}(${count.value}S)`
})

function showCaptcha(): void {
  if (!activeCaptcha.value) return
  isVisible.value = true
}

function getCaptcha(): void {
  if (props.triggerDisabled) return
  emit('open', showCaptcha)
}

function handleClose(): void {
  isVisible.value = false
  clearTimers()
}

let verifySuccessTimer: NodeJS.Timeout | null = null
let verifyFailedTimer: NodeJS.Timeout | null = null
const isSuccess = ref(false)

function handleRefresh(): void {
  if (isSuccess.value) return

  if (verifyFailedTimer) {
    clearTimeout(verifyFailedTimer)
    verifyFailedTimer = null
  }
  initCaptcha()
}

async function requestCaptchaData(): Promise<CaptchaData> {
  return uniRequest<CaptchaData>({
    url: `${BASE_PATH}/authority/gen?type=SLIDER`,
    method: 'POST'
  })
}

async function doVerifyRequest(dataToVerify: any): Promise<any> {
  return uniRequest({
    url: `${BASE_PATH}/authority/getCaptchaCode/${props.account}`,
    method: 'POST',
    data: dataToVerify
  })
}

const isLoading = ref(false)
const captchaData = ref<CaptchaData | null>(null)

async function initCaptcha(): Promise<void> {
  isLoading.value = true
  resetState()

  try {
    captchaData.value = await requestCaptchaData()
    await nextTick()
    await getRenderedSizes()
  } catch (error) {
    showFeedback($t('common.loadFailedTip'), 'error')
  } finally {
    isLoading.value = false
  }
}

async function verifyCaptcha(dataToVerify: any): Promise<void> {
  try {
    const res = await doVerifyRequest(dataToVerify)
    if (res.code === 200) {
      showFeedback($t('common.captchaSuccess'), 'success')
      isSuccess.value = true
      verifySuccess()

      verifySuccessTimer = setTimeout(() => {
        handleClose()
      }, 800)
    } else {
      throw new Error(res.message || $t('common.captchaFailed'))
    }
  } catch (error: any) {
    showFeedback(error.message || $t('common.captchaFailedTip'), 'error')

    verifyFailedTimer = setTimeout(() => {
      initCaptcha()
    }, 1000)
  }
}

function verifySuccess(): void {
  emit('success')
  startCountdown()
}

const COUNTDOWN_INTERVAL = 60
let countdownTimer: NodeJS.Timeout | null = null

function startCountdown(): void {
  if (countdownTimer) {
    clearInterval(countdownTimer)
  }

  count.value = COUNTDOWN_INTERVAL
  countdownTimer = setInterval(() => {
    count.value--
    if (count.value === 0 && countdownTimer) {
      clearInterval(countdownTimer)
      countdownTimer = null
    }
  }, 1000)
}

const movableX = ref(0)
const isMoving = ref(false)
const renderedBgWidth = ref(0)
const renderedBgHeight = ref(0)
const startTime = ref<Date | null>(null)
const trackArr = ref<TrackPoint[]>([])
const resetSliderKey = ref(0)

function handleDown(event: any): void {
  if (isMoving.value) return

  isMoving.value = true
  startTime.value = new Date()
  trackArr.value.push({ x: 0, y: 0, type: 'down', t: 0 })
}

function handleMove(event: any): void {
  if (!isMoving.value) return

  const currentX = event.detail.x
  movableX.value = currentX

  if (startTime.value) {
    const timeDelta = new Date().getTime() - startTime.value.getTime()
    trackArr.value.push({ x: currentX, y: 0, type: 'move', t: timeDelta })
  }
}

function handleUp(): void {
  if (!isMoving.value || !renderedBgWidth.value) return

  isMoving.value = false
  const endTime = new Date()

  if (startTime.value) {
    const timeDelta = endTime.getTime() - startTime.value.getTime()
    trackArr.value.push({ x: movableX.value, y: 0, type: 'up', t: timeDelta })
  }

  const dataToVerify = {
    id: captchaData.value?.id,
    data: {
      bgImageWidth: Math.round(renderedBgWidth.value),
      bgImageHeight: Math.round(renderedBgHeight.value),
      startSlidingTime: startTime.value,
      endSlidingTime: endTime,
      trackList: trackArr.value
    }
  }

  verifyCaptcha(dataToVerify)
}

const tipMessage = ref('')
const tipType = ref<FeedbackType>('')

function resetState(): void {
  movableX.value = 0
  resetSliderKey.value = Date.now()
  isMoving.value = false
  trackArr.value = []
  startTime.value = null
  tipMessage.value = ''
  tipType.value = ''
  isSuccess.value = false
}

function showFeedback(message: string, type: FeedbackType): void {
  tipMessage.value = message
  tipType.value = type
}

const viewId = `captcha-${Date.now()}`
const instance = getCurrentInstance()

function getRenderedSizes(): Promise<void> {
  return new Promise<void>(resolve => {
    if (!instance) return resolve()

    const query = uni.createSelectorQuery().in(instance)
    query.select(`#${viewId} .captcha-puzzle`).boundingClientRect()
    query.exec(res => {
      if (res?.[0]) {
        renderedBgWidth.value = res[0].width
        renderedBgHeight.value = res[0].height
      }
      resolve()
    })
  })
}

const renderedPieceWidth = ref(0)

function getPieceSizes(): Promise<void> {
  return new Promise<void>(resolve => {
    if (!instance) return resolve()

    const query = uni.createSelectorQuery().in(instance)
    query
      .select(`#${viewId} .captcha-puzzle .captcha-puzzle__piece`)
      .boundingClientRect()
      .exec(res => {
        if (res?.[0]) {
          renderedPieceWidth.value = res[0].width
        }
        resolve()
      })
  })
}

async function onPieceLoad(e: any): Promise<void> {
  await nextTick()
  await getPieceSizes()
}

function clearTimers(all: boolean = false): void {
  if (verifySuccessTimer) {
    clearTimeout(verifySuccessTimer)
    verifySuccessTimer = null
  }

  if (verifyFailedTimer) {
    clearTimeout(verifyFailedTimer)
    verifyFailedTimer = null
  }

  if (all && countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
}

onUnmounted(() => {
  clearTimers(true)
})
</script>

<template>
  <view class="captcha-widget">
    <text class="captcha-widget__trigger" :class="{ 'opacity-60': !activeCaptcha || triggerDisabled }" @click="getCaptcha">
      {{ tips }}
    </text>

    <view v-if="isVisible" :id="viewId" class="captcha-modal">
      <view class="captcha-modal__container">
        <view class="captcha-modal__title">
          {{ $t('common.captchaTitle') }}
        </view>
        <view class="captcha-modal__close-btn" @click="handleClose">
          <v-svg-icon icon="Delete1" size="48rpx" :color="appStore.semanticColor.icon['500']" />
        </view>
        <view class="captcha-modal__refresh-btn" @click="handleRefresh">
          <v-svg-icon class="ml-16rpx" icon="LineArrowSynchronize2" size="40" :fixed-color="false" :color="appStore.semanticColor.icon['500']" />
        </view>

        <view class="captcha-modal__content">
          <view class="captcha-puzzle">
            <image
              v-if="captchaData?.captcha?.backgroundImage"
              :src="captchaData.captcha.backgroundImage"
              class="captcha-puzzle__background"
              mode="scaleToFill"
            />
            <image
              v-if="captchaData?.captcha?.templateImage"
              :src="captchaData.captcha.templateImage"
              class="captcha-puzzle__piece"
              mode="heightFix"
              :style="{ transform: `translateX(${movableX}px)` }"
              @load="onPieceLoad"
            />
            <view v-if="isLoading" class="captcha-puzzle__loading">
              <view class="captcha-puzzle__spinner" />
            </view>
          </view>
        </view>

        <view v-if="tipMessage" class="captcha-modal__feedback" :class="tipType ? `captcha-modal__feedback--${tipType}` : ''">
          {{ tipMessage }}
        </view>

        <view class="captcha-slider">
          <view class="captcha-slider__track">
            <view class="captcha-slider__hint">
              {{ $t('common.captchaTip') }}
            </view>
            <view class="captcha-slider__progress" :style="{ width: `${movableX + renderedPieceWidth}px` }" />
          </view>
          <movable-area v-if="renderedBgWidth > 0" class="captcha-slider__movable-area" :style="{ width: `${renderedBgWidth}px` }">
            <movable-view
              :key="resetSliderKey"
              class="captcha-slider__handle"
              :style="{ width: `${renderedPieceWidth}px` }"
              direction="horizontal"
              :animation="false"
              :disabled="isLoading || !renderedBgWidth"
              @change="handleMove"
              @touchstart="handleDown"
              @touchend="handleUp"
            >
              <v-svg-icon icon="LineArrowRightLarge1" size="48rpx" :color="appStore.semanticColor.icon['static-0']" />
            </movable-view>
          </movable-area>
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="less" scoped>
.captcha-widget {
  .captcha-widget__trigger {
    color: var(--v-text-brand-1);
    font-size: 32rpx;
  }

  .captcha-modal {
    display: flex;
    justify-content: center;
    align-items: center;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: 999;

    .captcha-modal__container {
      width: 640rpx;
      background-color: var(--v-bg-000);
      padding: 32rpx;
      box-shadow: 0 0 30rpx rgba(0, 0, 0, 0.2);
      position: relative;

      .captcha-modal__title {
        font-size: 32rpx;
        color: var(--v-text-950);
        margin-bottom: 16rpx;
      }

      .captcha-modal__close-btn {
        position: absolute;
        top: 24rpx;
        right: 24rpx;
      }

      .captcha-modal__refresh-btn {
        position: absolute;
        top: 28rpx;
        right: 120rpx;
        z-index: 2;
      }

      .captcha-modal__content {
        position: relative;
        width: 100%;
        height: 360rpx;
      }

      .captcha-modal__feedback {
        position: absolute;
        bottom: 120rpx;
        left: 32rpx;
        right: 32rpx;
        text-align: center;
        padding: 16rpx;
        color: #fff;
        font-size: 28rpx;

        &--success {
          background-color: var(--v-state-success-500);
        }

        &--error {
          background-color: var(--v-state-error-500);
        }
      }
    }
  }

  .captcha-puzzle {
    position: relative;
    width: 100%;
    height: 100%;
    background-color: #f0f0f0;

    .captcha-puzzle__background {
      display: block;
      width: 100%;
      height: 100%;
    }

    .captcha-puzzle__piece {
      display: block;
      width: 100%;
      height: 100%;
      position: absolute;
      top: 0;
      left: 0;
    }

    .captcha-puzzle__loading {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: var(--v-bg-000);
      display: flex;
      justify-content: center;
      align-items: center;

      .captcha-puzzle__spinner {
        width: 80rpx;
        height: 80rpx;
        border: 8rpx solid #f3f3f3;
        border-top: 8rpx solid #3498db;
        border-radius: 50%;
        animation: spin 1s linear infinite;
      }
    }
  }

  .captcha-slider {
    margin-top: 30rpx;
    position: relative;
    width: 100%;
    height: 80rpx;
    border: 2rpx solid var(--v-border-200);

    .captcha-slider__track {
      width: 100%;
      height: 100%;
      background-color: var(--v-bg-50);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;

      .captcha-slider__hint {
        color: var(--v-text-500);
        font-size: 28rpx;
      }

      .captcha-slider__progress {
        position: absolute;
        left: 0;
        top: 0;
        height: 100%;
        background-color: var(--v-bg-brand-1-light);
      }
    }

    .captcha-slider__movable-area {
      position: absolute;
      top: 0;
      left: 0;
      height: 100%;

      .captcha-slider__handle {
        height: 100%;
        background-color: var(--v-bg-brand-1);
        box-shadow: 0 0 10rpx rgba(0, 0, 0, 0.3);
        display: flex;
        justify-content: center;
        align-items: center;
        color: #fff;
        font-size: 48rpx;
      }
    }
  }

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }
}
</style>
