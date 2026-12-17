<script setup lang="ts">
import { api_updatePassword } from '@valulu/api/account'
import { PUBLIC_KEY } from '@valulu/config'
import { zodAdapter } from '@wot-ui/ui'
import UNIEncrypt from 'uni-encrypt'
import { z } from 'zod'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import { validationEmail, validationPassword } from '@/utils/validator'

const crypt = new UNIEncrypt()
crypt.setPublicKey(PUBLIC_KEY)

const appStore = useAppStore()

const loading = ref(false)
const formRef = ref()

const formData = reactive({
  phoneOrEmail: '',
  password: '',
  code: ''
})

const schema = computed(() => zodAdapter(
  z.object({
    phoneOrEmail: z
      .string()
      .min(1, $t('login.enterEmail'))
      .refine(value => validationEmail(value, {}), $t('login.emailError')),
    password: z
      .string()
      .min(1, $t('login.passwordError'))
      .refine(value => validationPassword(value, {}), $t('login.passwordError')),
    code: z.string().min(1, $t('login.enterCode'))
  }),
  {
    isRequired(path: string) {
      return ['phoneOrEmail', 'password', 'code'].includes(path)
    }
  }
))

async function openCaptcha(show: () => void) {
  if (!formRef.value) return

  const emailResult = await formRef.value.validate('phoneOrEmail')
  if (!emailResult.valid) return

  show()
}

const router = useRouter()
const toast = useToast()

async function handleReset() {
  if (!formRef.value) return

  try {
    const { valid } = await formRef.value.validate()
    if (!valid) return

    loading.value = true
    await api_updatePassword({
      ...formData,
      password: `$$##==${crypt.encrypt(formData.password)}`
    })

    toast.success({
      msg: $t('common.saveSuccess'),
      duration: 1500,
      direction: 'vertical',
      closed() {
        router.push('/pages/home/index')
      }
    })
  } catch (error: any) {
    // toast.error({ msg: error })
  } finally {
    loading.value = false
  }
}
</script>

<template>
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
              <v-Captcha :account="formData.phoneOrEmail" @open="openCaptcha" />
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
  </wd-form>

  <wd-button :loading="loading" type="primary" size="large" :round="false" class="w-full mt-64rpx" @click="handleReset">
    {{ $t('login.resetPassword') }}
  </wd-button>
</template>

<style lang="less" scoped></style>
