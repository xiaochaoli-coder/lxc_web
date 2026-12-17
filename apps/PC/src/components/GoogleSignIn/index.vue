<script setup lang="ts">
import type { GoogleCredentialResponse, GoogleSignInProps } from './types'
import { api_googleAuth } from '@valulu/api/authority'
import { EndpointEnum } from '@valulu/enums'
import { MessagePlugin } from 'tdesign-vue-next'
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils/index'
import { useGoogleSDK } from './useGoogleSDK'

const props = withDefaults(defineProps<GoogleSignInProps>(), {
  mode: 'standard',
  customClass: '',
  agreement: true
})

const emit = defineEmits<{
  succeed: []
  failed: [error?: any]
}>()

const DEFAULT_WIDTH = '200px'
const DEFAULT_HEIGHT = '48px'
const DEFAULT_BORDER_RADIUS = '0px'

const { loading: sdkLoading, available: isAvailable, loadSDK, initializeGoogleSDK, renderGoogleButton, promptGoogleLogin, cancelGoogleLogin } = useGoogleSDK()

const buttonWidth = computed(() => {
  if (props.width !== undefined) {
    return typeof props.width === 'number' ? `${props.width}px` : props.width
  }
  return props.mode === 'icon' ? DEFAULT_HEIGHT : DEFAULT_WIDTH
})

const buttonHeight = computed(() => {
  if (props.height !== undefined) {
    return typeof props.height === 'number' ? `${props.height}px` : props.height
  }
  return props.mode === 'icon' ? buttonWidth.value : DEFAULT_HEIGHT
})

const buttonRadius = computed(() => {
  if (props.borderRadius !== undefined) {
    return typeof props.borderRadius === 'number' ? `${props.borderRadius}px` : props.borderRadius
  }
  return DEFAULT_BORDER_RADIUS
})

const loginLoading = ref(false)

const isLoading = computed(() => sdkLoading.value || loginLoading.value)

const userStore = useUserStore()

async function handleGoogleCallback(response: GoogleCredentialResponse): Promise<void> {
  // console.log('response: ', response)

  if (!response.credential) {
    console.error('Google登录响应无效')
    emit('failed')
    return
  }

  loginLoading.value = true

  try {
    const endpointType = isDesktop() ? EndpointEnum.WEB : EndpointEnum.PHONE

    const authResult = await api_googleAuth(response.credential, endpointType)

    await userStore.localLogin(authResult)

    MessagePlugin.success({ content: $t('login.loginSuccess') })

    emit('succeed')
  } catch (error) {
    console.error('Google登录失败:', error)
    MessagePlugin.error({ content: $t('login.loginFailed') })
    emit('failed', error)
  } finally {
    loginLoading.value = false
  }
}

const googleButtonRef = ref<HTMLElement>()
const appStore = useAppStore()

async function initialize(): Promise<void> {
  const loaded = await loadSDK(appStore.locale)

  if (!loaded) {
    console.warn('Google SDK 加载失败')
    return
  }

  initializeGoogleSDK({
    callback: handleGoogleCallback,
    auto_select: false,
    cancel_on_tap_outside: true
  })

  promptGoogleLogin()

  await nextTick()

  if (googleButtonRef.value) {
    renderGoogleButton(googleButtonRef.value, {
      type: props.mode,
      size: 'large',
      theme: 'outline',
      width: 400 - 24 // iframe自身宽度多了24px
    })
  }
}

function handleLogin(): void {
  if (!props.agreement) {
    MessagePlugin.warning({ content: $t('login.agreementTip') }).then()
    return
  }

  if (!isAvailable.value) {
    MessagePlugin.warning({ content: $t('login.googleUnavailable') })
    return
  }

  const officialButton = googleButtonRef.value?.querySelector('div[role="button"]') as HTMLElement
  if (officialButton) {
    officialButton.click()
  } else {
    console.warn('未找到 Google 默认按钮，使用覆盖')
  }
}

function isDesktop(): boolean {
  const userAgent = navigator.userAgent
  const mobileRegex = /Android|iPhone|SymbianOS|Windows Phone|iPad|iPod/i
  return !mobileRegex.test(userAgent)
}

/** 透明层盖在官方 Google 按钮上：未勾选协议时在捕获阶段截断，避免内部按钮收到 click */
function handleHiddenGoogleLayerClickCapture(event: MouseEvent): void {
  if (props.agreement) return
  event.stopImmediatePropagation()
  event.preventDefault()
  MessagePlugin.warning({ content: $t('login.agreementTip') }).then()
}

onMounted(() => {
  initialize()
})

onUnmounted(() => {
  cancelGoogleLogin()
})
</script>

<template>
  <div class="google-signin capture" :class="[customClass]" @click.capture="handleHiddenGoogleLayerClickCapture">
    <slot :loading="isLoading" :available="isAvailable" :login="handleLogin">
      <div v-if="mode === 'standard'" class="google-signin__button-wrapper">
        <t-button
          :style="{ width: buttonWidth, height: buttonHeight, borderRadius: buttonRadius }"
          class="google-signin__button"
          block
          variant="outline"
          @click="handleLogin"
        >
          <div class="google-signin__button-content">
            <img src="@/assets/images/login/google.webp" alt="Google" class="google-signin__icon" :class="{ 'google-signin__icon--disabled': !isAvailable }">
            <span class="google-signin__text">
              {{ $t('login.loginWithGoogle') }}
            </span>
          </div>
        </t-button>
      </div>

      <div v-else-if="mode === 'icon'" class="google-signin__icon-wrapper">
        <t-button
          :style="{ width: buttonWidth, height: buttonHeight, borderRadius: buttonRadius }"
          class="google-signin__icon-button"
          shape="circle"
          variant="outline"
          @click="handleLogin"
        >
          <img src="@/assets/images/login/google.webp" alt="Google" class="google-signin__icon" :class="{ 'google-signin__icon--disabled': !isAvailable }">
        </t-button>
      </div>
    </slot>

    <div v-show="props.agreement" ref="googleButtonRef" class="google-signin__hidden-button" />
  </div>
</template>

<style lang="scss" scoped>
.google-signin {
  position: relative;

  .google-signin__hidden-button {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 2;
    opacity: 0;
  }

  .google-signin__button-wrapper,
  .google-signin__icon-wrapper {
    position: relative;
    z-index: 1;
    border: 1px solid transparent;
  }

  &:has(.google-signin__hidden-button:hover) {
    .google-signin__button-wrapper .google-signin__button {
      border-color: var(--v-border-300);
    }
    .google-signin__icon-wrapper .google-signin__icon-button {
      border-color: var(--v-border-300);
    }
  }

  .google-signin__button {
    height: auto;
    padding: 0 16px;
    border: 1px solid var(--v-border-200);
    // background-color: var(--v-bg-000);
    color: var(--v-text-500);
    font-weight: 500;

    &:hover:not(:disabled) {
      border-color: var(--v-border-300);
      background: none;
    }

    &:active:not(:disabled) {
      transform: scale(0.98);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }

  .google-signin__button-content {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    height: 100%;
  }

  .google-signin__icon {
    width: 18px;
    height: 18px;
    flex-shrink: 0;
  }

  .google-signin__icon--disabled {
    filter: grayscale(100%) opacity(0.5);
  }

  .google-signin__icon-button {
    padding: 0;
    border: 1px solid var(--v-border-200);
    // background-color: var(--v-bg-000);

    &:hover:not(:disabled) {
      border-color: var(--v-border-300);
      background: none;
    }

    &:active:not(:disabled) {
      transform: scale(0.98);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .google-signin__icon {
      width: 28px;
      height: 28px;
    }
  }

  .google-signin__text {
    font-size: 16px;
    color: var(--v-text-500);
  }
}
</style>
