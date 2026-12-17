<script setup lang="ts">
import type { LoginRequest } from '@valulu/api/authority'
import { EndpointEnum, LoginTypeEnum, StorageKeyType } from '@valulu/enums'
import { zodAdapter } from '@wot-ui/ui'
import { z } from 'zod'
import { useInviteCode } from '@/hooks/useInviteCode'
import { useAnalyticsPageTrackingStore } from '@/stores/analyticsPageTracking'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t, decryptPassword, encryptPassword, getSecretKey } from '@/utils'
import { VUniStorage } from '@/utils/storage'
import { validationEmail, validationPassword } from '@/utils/validator'
import LoginPage from './components/LoginPage.vue'

definePage({
  layout: false
})

const appStore = useAppStore()

const loading = ref(false)
const agreement = ref(false)
const formRef = ref()

const formData = reactive<LoginRequest>({
  phoneOrEmail: '',
  code: '',
  loginTypeEnum: LoginTypeEnum.PASSWORD,
  endpointEnum: EndpointEnum.PHONE
})

const schema = computed(() => zodAdapter(
  z.object({
    phoneOrEmail: z
      .string()
      .min(1, $t('login.emailError'))
      .refine(value => validationEmail(value, {}), $t('login.emailError')),
    code: z
      .string()
      .min(1, $t('login.passwordError'))
      .refine(value => validationPassword(value, {}), $t('login.passwordError'))
  }),
  {
    isRequired(path: string) {
      return path === 'phoneOrEmail' || path === 'code'
    }
  }
))

const userStore = useUserStore()
const router = useRouter()

const toast = useToast()

const KEY = getSecretKey()

async function handleLogin() {
  if (!agreement.value) {
    toast.warning({
      msg: $t('login.agreeTerms'),
      duration: 1500,
      direction: 'vertical'
    })
    return
  }

  if (!formRef.value) return

  try {
    const { valid } = await formRef.value.validate()
    if (!valid || !agreement.value) return

    loading.value = true
    await userStore.login(formData)

    handleLoginSuccess()

    VUniStorage.set(StorageKeyType.LG_INFO, {
      ac: formData.phoneOrEmail,
      pw: encryptPassword(formData.code, KEY),
      ts: Date.now()
    })
  } catch (error: any) {
    toast.error({ msg: error })
  } finally {
    loading.value = false
  }
}

function goToRegister() {
  router.replace('/pages/login/register')
}

function goToReset() {
  router.replace('/pages/login/reset')
}

const EXPIRE = 7 * 24 * 60 * 60 * 1000

onMounted(() => {
  const loginInfo = VUniStorage.get(StorageKeyType.LG_INFO)
  if (loginInfo) {
    const now = Date.now()
    if (loginInfo.ts && now - loginInfo.ts > EXPIRE) {
      loginInfo.pw = ''
      VUniStorage.set(StorageKeyType.LG_INFO, loginInfo)
    }

    formData.phoneOrEmail = loginInfo.ac || ''
    formData.code = loginInfo.pw ? decryptPassword(loginInfo.pw, KEY) : ''
  }
})

const analyticsPageTrackingStore = useAnalyticsPageTrackingStore()
onShow(() => {
  analyticsPageTrackingStore.routerTracker.track({
    urlPath: '/Login/Login',
    title: 'Login'
  })
})

const { inputInviteCode } = useInviteCode()

function handleLoginSuccess() {
  if (!userStore.userInfo) return

  // TODO: 确认新的逻辑
  if (userStore.userInfo.updateInviteCodeStatus) {
    inputInviteCode()
  } else {
    uni.redirectTo({
      url: '/pages/home/index'
    })
  }
}
</script>

<template>
  <uni-layout name="default">
    <template #navbar.options>
      <text class="text-body-3 color-text-brand-1" @click="goToRegister">
        {{ $t('login.register') }}
      </text>
    </template>
    <template #default>
      <LoginPage>
        <wd-form ref="formRef" :model="formData" :schema="schema">
          <view class="text-body-3 color-text-950">
            <view class="flex items-center justify-between mb-16rpx">
              <text>{{ $t('login.email') }}</text>
            </view>
            <wd-form-item prop="phoneOrEmail">
              <wd-input v-model="formData.phoneOrEmail" :placeholder="$t('login.enterEmail')" type="text" size="large" clearable>
                <template #prefix>
                  <view class="flex items-center">
                    <v-svg-icon icon="Email" size="36rpx" :color="appStore.semanticColor.icon['950']" />
                  </view>
                </template>
              </wd-input>
            </wd-form-item>
          </view>

          <view class="text-body-3 color-text-950 mt-32rpx">
            <view class="flex items-center justify-between mb-16rpx">
              <text>{{ $t('login.password') }}</text>
              <text class="text-28rpx color-text-brand-1" @click="goToReset">
                {{ $t('login.forgotPassword') }}
              </text>
            </view>
            <wd-form-item prop="code">
              <wd-input v-model="formData.code" :placeholder="$t('login.enterPassword')" show-password size="large" clearable>
                <template #prefix>
                  <view class="flex items-center">
                    <v-svg-icon icon="Password" size="36rpx" :color="appStore.semanticColor.icon['950']" />
                  </view>
                </template>
              </wd-input>
            </wd-form-item>
          </view>

          <wd-button :loading="loading" type="primary" size="large" :round="false" class="w-full mt-64rpx" @click="handleLogin">
            {{ $t('login.login') }}
          </wd-button>

          <v-terms class="mt-32rpx" @change="agreement = $event" />
        </wd-form>
      </LoginPage>
    </template>
  </uni-layout>
</template>

<style lang="less" scoped></style>
