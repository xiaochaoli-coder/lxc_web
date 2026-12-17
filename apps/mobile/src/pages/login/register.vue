<script setup lang="ts">
import { api_checkRegisterEmail, api_register } from '@valulu/api/account'
import { PUBLIC_KEY } from '@valulu/config'
import { EndpointEnum } from '@valulu/enums'
import UNIEncrypt from 'uni-encrypt'
import { z } from 'zod'
import { useInviteCode } from '@/hooks/useInviteCode'
import { usePointStayRouteRegister } from '@/hooks/usePointStayRouteRegister'
import { useAnalyticsPageTrackingStore } from '@/stores/analyticsPageTracking'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t, getDeviceFingerprint } from '@/utils'
import { validationEmail, validationPassword } from '@/utils/validator'
import LoginPage from './components/LoginPage.vue'

definePage({
  layout: false
})

usePointStayRouteRegister('register')

const crypt = new UNIEncrypt()
crypt.setPublicKey(PUBLIC_KEY)

const appStore = useAppStore()

const loading = ref(false)
const agreement = ref(false)
const formRef = ref()

const formData = reactive({
  endpoint: EndpointEnum.PHONE,
  phoneOrEmail: '',
  password: '',
  code: '',
  parentInviteCode: ''
})

/** 命中注册邮箱黑名单时禁用验证码入口，修改邮箱后重置 */
const emailRegisterBlocked = ref(false)

watch(
  () => formData.phoneOrEmail,
  () => {
    emailRegisterBlocked.value = false
  }
)

/** 格式合法后再请求黑名单接口；失败不拦截（与 PC 一致，由注册接口兜底） */
async function validationEmailNotBlocked(value: unknown) {
  emailRegisterBlocked.value = false
  const text = value == null ? '' : String(value)
  if (!text || !validationEmail(text, {})) {
    return Promise.resolve()
  }
  let blocked = false
  try {
    const res = await api_checkRegisterEmail({ email: text.trim() })
    blocked = res.blocked
  } catch {
    return Promise.resolve()
  }
  if (blocked) {
    emailRegisterBlocked.value = true
    return Promise.reject($t('login.emailBlockedForRegister'))
  }
  return Promise.resolve()
}

const schema = computed(() => ({
  async validate(model: Record<string, unknown>) {
    const baseSchema = z.object({
      phoneOrEmail: z
        .string()
        .min(1, $t('login.enterEmail'))
        .refine(value => validationEmail(value, {}), $t('login.emailError')),
      password: z
        .string()
        .min(1, $t('login.passwordError'))
        .refine(value => validationPassword(value, {}), $t('login.passwordError')),
      code: z.string().min(1, $t('login.enterCode')),
      parentInviteCode: z.string().optional()
    })

    const result = baseSchema.safeParse(model)
    if (!result.success) {
      return result.error.issues
        .filter(issue => issue.path.length)
        .map(issue => ({
          path: issue.path.map(item => (typeof item === 'number' ? item : String(item))),
          message: issue.message
        }))
    }

    try {
      await validationEmailNotBlocked(model.phoneOrEmail)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      return [{ path: ['phoneOrEmail'], message }]
    }

    return []
  },
  isRequired(path: string) {
    return ['phoneOrEmail', 'password', 'code'].includes(path)
  }
}))

const router = useRouter()
const toast = useToast()

const userStore = useUserStore()

async function handleRegister() {
  if (!agreement.value) {
    toast.warning({
      msg: $t('login.agreeTerms')
    })
    return
  }

  if (!formRef.value) return

  try {
    const { valid } = await formRef.value.validate()
    if (!valid || !agreement.value) return

    loading.value = true
    const deviceCode = await getDeviceFingerprint()
    const res = await api_register({
      ...formData,
      password: `$$##==${crypt.encrypt(formData.password)}`,
      deviceCode
    })

    toast.success({
      msg: $t('login.registerSuccess'),
      duration: 1000,
      direction: 'vertical'
    })
    await userStore.localLogin({
      account_token: res.account_token,
      refresh_token: res.refresh_token
    })
    handleLoginSuccess()
  } catch (error: any) {
    // toast.error({ msg: error })
  } finally {
    loading.value = false
  }
}

async function openCaptcha(show: () => void) {
  if (!formRef.value) return

  const emailResult = await formRef.value.validate('phoneOrEmail')
  if (!emailResult.valid) return

  show()
}

function goToLogin() {
  router.replace('/pages/login/login')
}

const analyticsPageTrackingStore = useAnalyticsPageTrackingStore()
onShow(() => {
  analyticsPageTrackingStore.routerTracker.track({
    urlPath: '/Login/Register',
    title: 'Register'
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
      <text class="text-body-3 color-text-brand-1" @click="goToLogin">
        {{ $t('login.login') }}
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
            </view>
            <wd-form-item prop="password">
              <wd-input v-model="formData.password" :placeholder="$t('login.enterPassword')" show-password size="large" clearable>
                <template #prefix>
                  <view class="flex items-center">
                    <v-svg-icon icon="Password" size="36rpx" :color="appStore.semanticColor.icon['950']" />
                  </view>
                </template>
              </wd-input>
            </wd-form-item>
          </view>

          <view class="text-body-3 color-text-950 mt-32rpx">
            <view class="flex items-center justify-between mb-16rpx">
              <text>{{ $t('login.inviteCode') }}{{ $t('login.optional') }}</text>
            </view>
            <wd-form-item prop="parentInviteCode">
              <wd-input v-model="formData.parentInviteCode" :placeholder="$t('login.enterInviteCode')" size="large" clearable>
                <template #prefix>
                  <view class="flex items-center">
                    <v-svg-icon icon="InviteCode" size="36rpx" :color="appStore.semanticColor.icon['950']" />
                  </view>
                </template>
              </wd-input>
            </wd-form-item>
          </view>

          <view class="text-body-3 color-text-950 mt-32rpx">
            <view class="flex items-center justify-between mb-16rpx">
              <text>{{ $t('login.emailCode') }}</text>
            </view>
            <wd-form-item prop="code">
              <wd-input v-model="formData.code" :placeholder="$t('login.enterCode')" size="large" clearable>
                <template #prefix>
                  <view class="flex items-center">
                    <v-svg-icon icon="EmailCode" size="36rpx" :color="appStore.semanticColor.icon['950']" />
                  </view>
                </template>
                <template #suffix>
                  <view class="ml-16rpx">
                    <v-captcha :account="formData.phoneOrEmail" :trigger-disabled="emailRegisterBlocked" @open="openCaptcha" />
                  </view>
                </template>
              </wd-input>
            </wd-form-item>
          </view>

          <wd-button :loading="loading" type="primary" size="large" :round="false" class="w-full mt-64rpx" @click="handleRegister">
            {{ $t('login.register') }}
          </wd-button>

          <v-terms class="mt-32rpx" @change="agreement = $event" />
        </wd-form>
      </LoginPage>
    </template>
  </uni-layout>
</template>

<style lang="less" scoped></style>
