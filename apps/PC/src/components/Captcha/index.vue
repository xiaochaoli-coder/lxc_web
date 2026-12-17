<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon/index.vue'
import { useAppStore } from '@/stores/app'
import { $t, parseI18nString } from '@/utils'

interface CaptchaData {
  id: string
  captcha: {
    type: string
    backgroundImage: string
    templateImage: string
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

let verifySuccessTimer: ReturnType<typeof setTimeout> | null = null
let verifyFailedTimer: ReturnType<typeof setTimeout> | null = null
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
  const json = await fetch(`${import.meta.env.VITE_BASE_URL}/authority/gen?type=SLIDER`, {
    method: 'POST'
  })
  return json.json()
}

interface VerifyData {
  id: string | undefined
  data: {
    bgImageWidth: number
    bgImageHeight: number
    startSlidingTime: Date | null
    endSlidingTime: Date
    trackList: TrackPoint[]
  }
}

async function doVerifyRequest(dataToVerify: VerifyData): Promise<any> {
  const json = await fetch(`${import.meta.env.VITE_BASE_URL}/authority/getCaptchaCode/${props.account}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(dataToVerify)
  })
  return json.json()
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
  } catch (err: any) {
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
    } else if (res.code === 9999) {
      throw new Error(parseI18nString(res.msg))
    } else {
      throw new Error(res.message || $t('common.captchaFailed'))
    }
  } catch (err: any) {
    showFeedback(err.message || $t('common.captchaFailedTip'), 'error')

    verifyFailedTimer = setTimeout(() => {
      initCaptcha()
    }, 1500)
  }
}

function verifySuccess(): void {
  emit('success')
  startCountdown()
}

const COUNTDOWN_INTERVAL = 60
let countdownTimer: ReturnType<typeof setInterval> | null = null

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

const puzzleRef = ref<HTMLDivElement>()
const pieceRef = ref<HTMLImageElement>()
const trackRef = ref<HTMLDivElement>()
const handleRef = ref<HTMLDivElement>()

const renderedPieceWidth = ref(0)

const startX = ref(0)
const maxX = computed(() => renderedBgWidth.value - renderedPieceWidth.value)

function handleDown(event: MouseEvent | TouchEvent): void {
  if (isMoving.value || isLoading.value || !renderedBgWidth.value) return

  event.preventDefault()
  isMoving.value = true
  startTime.value = new Date()

  const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX
  startX.value = clientX - movableX.value

  trackArr.value = [{ x: 0, y: 0, type: 'down', t: 0 }]

  // Add event listeners with options for better performance
  const moveOptions = { passive: false }
  const upOptions = { once: true }

  document.addEventListener('mousemove', handleMove, moveOptions)
  document.addEventListener('mouseup', handleUp, upOptions)
  document.addEventListener('touchmove', handleMove, moveOptions)
  document.addEventListener('touchend', handleUp, upOptions)
}

function handleMove(event: MouseEvent | TouchEvent): void {
  if (!isMoving.value) return

  event.preventDefault()
  const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX
  const deltaX = clientX - startX.value

  // Constrain movement within bounds
  const newX = Math.max(0, Math.min(deltaX, maxX.value))
  movableX.value = newX

  // 记录每一个move事件的轨迹
  if (startTime.value) {
    const timeDelta = Date.now() - startTime.value.getTime()
    trackArr.value.push({ x: newX, y: 0, type: 'move', t: timeDelta })
  }
}

function handleUp(event?: MouseEvent | TouchEvent): void {
  if (!isMoving.value || !renderedBgWidth.value) return

  isMoving.value = false
  const endTime = new Date()

  // Remove event listeners
  document.removeEventListener('mousemove', handleMove)
  document.removeEventListener('mouseup', handleUp)
  document.removeEventListener('touchmove', handleMove)
  document.removeEventListener('touchend', handleUp)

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
  isMoving.value = false
  trackArr.value = []
  startTime.value = null
  tipMessage.value = ''
  tipType.value = ''
  isSuccess.value = false
  startX.value = 0
}

function showFeedback(message: string, type: FeedbackType): void {
  tipMessage.value = message
  tipType.value = type
}

const viewId = `captcha-${Date.now()}`

function getRenderedSizes(): Promise<void> {
  return new Promise<void>(resolve => {
    nextTick(() => {
      if (puzzleRef.value) {
        const rect = puzzleRef.value.getBoundingClientRect()
        renderedBgWidth.value = rect.width
        renderedBgHeight.value = rect.height
      }
      resolve()
    })
  })
}

function getPieceSizes(): Promise<void> {
  return new Promise<void>(resolve => {
    nextTick(() => {
      if (pieceRef.value) {
        const rect = pieceRef.value.getBoundingClientRect()
        renderedPieceWidth.value = rect.width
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
  // Ensure all event listeners are removed
  document.removeEventListener('mousemove', handleMove)
  document.removeEventListener('mouseup', handleUp)
  document.removeEventListener('touchmove', handleMove)
  document.removeEventListener('touchend', handleUp)
})
</script>

<template>
  <div class="captcha-widget">
    <span class="captcha-widget__trigger" :class="{ 'opacity-60': !activeCaptcha || triggerDisabled }" @click="getCaptcha">
      {{ tips }}
    </span>

    <div v-if="isVisible" :id="viewId" class="captcha-modal">
      <div class="captcha-modal__container">
        <div class="captcha-modal__title">
          {{ $t('common.captchaTitle') }}
        </div>
        <div class="captcha-modal__close-btn" @click="handleClose">
          <SvgIcon icon="Delete1" size="24" :color="appStore.semanticColor.icon['500']" />
        </div>
        <div class="captcha-modal__refresh-btn" @click="handleRefresh">
          <SvgIcon class="ml-2" icon="LineArrowSynchronize2" size="20" :fixed-color="false" :color="appStore.semanticColor.icon['500']" />
        </div>

        <div class="captcha-modal__content">
          <div ref="puzzleRef" class="captcha-puzzle">
            <img
              v-if="captchaData?.captcha?.backgroundImage"
              :src="captchaData.captcha.backgroundImage"
              class="captcha-puzzle__background"
              alt="captcha background"
            >
            <img
              v-if="captchaData?.captcha?.templateImage"
              ref="pieceRef"
              :src="captchaData.captcha.templateImage"
              class="captcha-puzzle__piece"
              :style="{ transform: `translateX(${movableX}px)` }"
              alt="captcha piece"
              @load="onPieceLoad"
            >
            <div v-if="isLoading" class="captcha-puzzle__loading">
              <div class="captcha-puzzle__spinner" />
            </div>
          </div>
        </div>

        <div v-if="tipMessage" class="captcha-modal__feedback" :class="tipType ? `captcha-modal__feedback--${tipType}` : ''">
          {{ tipMessage }}
        </div>

        <div class="captcha-slider">
          <div ref="trackRef" class="captcha-slider__track">
            <div class="captcha-slider__hint">
              {{ $t('common.captchaTip') }}
            </div>
            <div class="captcha-slider__progress" :style="{ width: `${movableX + renderedPieceWidth}px` }" />
          </div>
          <div
            v-if="renderedBgWidth > 0"
            ref="handleRef"
            class="captcha-slider__handle"
            :style="{
              width: `${renderedPieceWidth}px`,
              transform: `translateX(${movableX}px)`,
            }"
            @mousedown="handleDown"
            @touchstart="handleDown"
          >
            <SvgIcon icon="LineArrowRightLarge1" size="24" :color="appStore.semanticColor.icon['static-0']" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
.captcha-widget {
  .captcha-widget__trigger {
    color: var(--v-text-brand-1);
    font-size: 16px;
    cursor: pointer;
    user-select: none;

    &:hover:not(.opacity-60) {
      text-decoration: underline;
    }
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
      width: 320px;
      background-color: var(--v-bg-000);
      padding: 16px;
      box-shadow: 0 0 15px rgba(0, 0, 0, 0.2);
      position: relative;
      border-radius: 4px;

      .captcha-modal__title {
        font-size: 16px;
        color: var(--v-text-950);
        margin-bottom: 8px;
        font-weight: 500;
      }

      .captcha-modal__close-btn {
        position: absolute;
        top: 12px;
        right: 12px;
        cursor: pointer;

        &:hover {
          opacity: 0.8;
        }
      }

      .captcha-modal__refresh-btn {
        position: absolute;
        top: 14px;
        right: 60px;
        z-index: 2;
        cursor: pointer;

        &:hover {
          opacity: 0.8;
        }
      }

      .captcha-modal__content {
        position: relative;
        width: 100%;
        height: 180px;
      }

      .captcha-modal__feedback {
        position: absolute;
        bottom: 60px;
        left: 16px;
        right: 16px;
        text-align: center;
        padding: 8px;
        color: #fff;
        font-size: 14px;
        border-radius: 4px;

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
    overflow: hidden;

    .captcha-puzzle__background {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .captcha-puzzle__piece {
      display: block;
      height: 100%;
      position: absolute;
      top: 0;
      left: 0;
      transition: none;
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
        width: 40px;
        height: 40px;
        border: 4px solid #f3f3f3;
        border-top: 4px solid #3498db;
        border-radius: 50%;
        animation: spin 1s linear infinite;
      }
    }
  }

  .captcha-slider {
    margin-top: 15px;
    position: relative;
    width: 100%;
    height: 40px;
    border: 1px solid var(--v-border-200);
    border-radius: 4px;
    overflow: hidden;

    .captcha-slider__track {
      width: 100%;
      height: 100%;
      background-color: var(--v-bg-50);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      position: relative;

      .captcha-slider__hint {
        color: var(--v-text-500);
        font-size: 14px;
        user-select: none;
      }

      .captcha-slider__progress {
        position: absolute;
        left: 0;
        top: 0;
        height: 100%;
        background-color: var(--v-bg-brand-1-light);
        transition: none;
      }
    }

    .captcha-slider__handle {
      position: absolute;
      top: 0;
      height: 100%;
      background-color: var(--v-bg-brand-1);
      box-shadow: 0 0 5px rgba(0, 0, 0, 0.3);
      display: flex;
      justify-content: center;
      align-items: center;
      color: #fff;
      cursor: move;
      transition: none;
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
