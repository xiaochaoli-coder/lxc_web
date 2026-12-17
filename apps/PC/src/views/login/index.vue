<script setup lang="tsx">
import { LocaleType, StorageKeyType } from '@valulu/enums'
import { useLocalStorage, useWindowSize } from '@vueuse/core'
import Color from 'color'
import GoogleSignIn from '@/components/GoogleSignIn/index.vue'
import PasswordForm from '@/components/PasswordForm/index.vue'
import SvgIcon from '@/components/SvgIcon/index'
import WalletSignIn from '@/components/WalletSignIn/index.vue'
import { useDirectives } from '@/hooks/useDirectives.ts'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t, getURLQuery } from '@/utils'
import Intro from './components/Intro.vue'
import LoginForm from './components/LoginForm.vue'
import RegisterForm from './components/RegisterForm.vue'

enum LoginModuleType {
  LOGIN = 'login',
  REGISTER = 'register',
  PASSWORD = 'password'
}

const appStore = useAppStore()
const userStore = useUserStore()

const router = useRouter()

const currentModule = ref<LoginModuleType>(LoginModuleType.LOGIN)
const defaultAgreement = useLocalStorage(StorageKeyType.LOGIN_AGREEMENT, false)
const agreement = ref(defaultAgreement.value)
const loginFormRef = ref()

function handleHome() {
  router.push({ name: 'Home' })
}

function showLoginForm() {
  currentModule.value = LoginModuleType.LOGIN
}

function showRegisterForm() {
  currentModule.value = LoginModuleType.REGISTER
}

function showPasswordForm() {
  currentModule.value = LoginModuleType.PASSWORD
}

function handleLoginSuccess() {
  defaultAgreement.value = agreement.value
  const urlObj = new URL(window.location.href)
  const redirect = urlObj.searchParams.get('redirect')
  const redirectPath = redirect || '/token?keyword=1'
  router.push(redirectPath)
}

watch(agreement, value => {
  if (value) return
  defaultAgreement.value = false
})

function handleTerms() {
  const url = router.resolve('/terms').href
  window.open(url, '_blank')
}

function handleInvitePolicy() {
  const url = router.resolve('/invitePrivacy').href
  window.open(url, '_blank')
}

const containerStyle = computed(() => ({
  background: `radial-gradient(428.18% 70.71% at 50% 100%, ${Color(appStore.semanticColor.bg['brand-1-light']).alpha(0.1)} 0%, ${Color(
    appStore.semanticColor.bg['brand-1']
  ).alpha(0.1)} 80%), var(--v-bg-000)`
}))

onMounted(() => {
  const { inviteCode, type } = getURLQuery(window.location.href)
  if (type === LoginModuleType.REGISTER || inviteCode) {
    currentModule.value = LoginModuleType.REGISTER
  }
})

const { vSlideIn } = useDirectives()

const { width } = useWindowSize()
</script>

<template>
  <div class="login-container" :style="containerStyle">
    <div class="login-header">
      <div class="flex flex-items-center gap-6px cursor-pointer" @click="handleHome">
        <SvgIcon width="24" icon="Valulu" />
        <SvgIcon width="147" icon="ValueScan" :color="appStore.semanticColor.text['950']" />
      </div>
    </div>
    <div class="login-content">
      <Intro v-show="width >= 1024" v-slide-in="'left'" />
      <div v-slide-in="width >= 1024 ? 'right' : void 0" class="login-form-container w-480px p-40px bg-bg-000">
        <div class="login-title text-headline-3 color-text-950 mb-40px">
          <i18n-t keypath="login.welcomeToUse">
            <template v-if="[LocaleType.ZH_CN, LocaleType.ZH_TW].includes(appStore.locale)" #split>
              <br>
            </template>
            <template v-else #split>
              -
            </template>
          </i18n-t>
        </div>

        <LoginForm
          v-show="currentModule === LoginModuleType.LOGIN"
          ref="loginFormRef"
          :agreement="agreement"
          @succeed="handleLoginSuccess"
          @forget="showPasswordForm"
        />
        <RegisterForm v-show="currentModule === LoginModuleType.REGISTER" :agreement="agreement" @succeed="handleLoginSuccess" />
        <PasswordForm v-show="currentModule === LoginModuleType.PASSWORD" @succeed="showLoginForm" />

        <template v-if="currentModule === LoginModuleType.LOGIN || currentModule === LoginModuleType.REGISTER">
          <div class="mt-16px flex items-center flex-wrap" :class="{ 'gap-8px': [LocaleType.EN_US, LocaleType.VI_VN].includes(appStore.locale) }">
            <t-checkbox v-model="agreement">
              <span class="text-caption-1 color-text-950 whitespace-nowrap">
                {{ $t('login.termsOfService') }}
              </span>
            </t-checkbox>
            <span class="text-caption-1 color-text-brand-1 cursor-pointer whitespace-nowrap" @click.stop="handleTerms">
              {{ $t('login.terms') }}
            </span>
            <span class="text-caption-1 color-text-950">{{ $t('login.and') }}</span>
            <span class="text-caption-1 color-text-brand-1 cursor-pointer whitespace-nowrap" @click.stop="handleInvitePolicy">
              {{ $t('login.invitePolicy') }}
            </span>
          </div>
        </template>

        <template v-if="currentModule === LoginModuleType.LOGIN">
          <t-divider class="!my-24px">
            {{ $t('login.otherLogin') }}
          </t-divider>

          <div class="flex flex-col gap-16px items-center justify-center">
            <GoogleSignIn :agreement="agreement" width="400px" height="48px" @succeed="handleLoginSuccess" />
            <WalletSignIn :agreement="agreement" width="400px" height="48px" @succeed="handleLoginSuccess" />
          </div>

          <div class="login-footer text-caption-1 color-text-950 text-center mt-80px">
            <span>{{ $t('login.noAccount') }}？</span>
            <t-link theme="primary" :underline="false" @click="showRegisterForm">
              {{ $t('login.register') }}
            </t-link>
          </div>
        </template>

        <template v-if="currentModule === LoginModuleType.REGISTER || currentModule === LoginModuleType.PASSWORD">
          <div class="login-footer text-caption-1 color-text-950 text-center mt-80px">
            <span>{{ $t('login.hasAccount') }}？</span>
            <t-link theme="primary" :underline="false" @click="showLoginForm">
              {{ $t('login.login') }}
            </t-link>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.login-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.login-header {
  padding: 16px 20px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.login-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 178px;
}

.login-bg-image {
  max-width: 100%;
  height: auto;
  transition: all 0.3s ease;
}

.login-form-container {
  max-width: 480px;
  width: 100%;
  .text-link {
    text-decoration: none;
    cursor: pointer;
  }
}

@media (max-width: 1400px) {
  .login-content {
    gap: 80px;
  }

  .login-bg-image {
    max-width: 400px;
  }

  .login-title {
    margin-bottom: 32px !important;
  }

  .login-footer {
    margin-top: 60px !important;
  }
}

@media (max-width: 1024px) {
  .login-content {
    gap: 0;
    padding: 0 20px;
  }

  .login-bg-image {
    display: none;
  }

  .login-form-container {
    max-width: 480px;
    width: 100%;
  }
}

@media (max-width: 768px) {
  .login-form-container {
    // max-width: 100%;
    padding: 24px 20px;
  }

  .login-title {
    margin-bottom: 16px !important;
  }

  .login-footer {
    margin-top: 20px !important;
  }
}
</style>
