<script setup lang="ts">
import {
  api_deleteTradePassword,
  api_editTradePassword,
  api_getTradeApiSecurityStatus,
  api_resetTradePassword,
  api_sendResetPasswordEmailCode,
  api_setTradePassword
} from '@valulu/api/tradeApi'
import { SkeletonText } from '@/components/Skeleton'
import SvgIcon from '@/components/SvgIcon'
import { clearTradePasswordStatus, clearTradePasswordToken } from '@/components/TradePopup/tradeState'

type PasswordPanel = 'main' | 'set' | 'edit' | 'reset' | 'delete'

const COUNTDOWN_SECONDS = 60

const visible = defineModel<boolean>('visible', { required: true })
const toast = useToast()
const activePanel = ref<PasswordPanel>('main')
const loading = ref(false)
const submitting = ref(false)
const sendingCode = ref(false)
const hasPassword = ref(false)
const verifyCodeCountdown = ref(0)
const form = reactive({ oldPassword: '', password: '', confirmPassword: '', verifyCode: '' })
let countdownTimer: ReturnType<typeof setInterval> | null = null

const panelTitle = computed(() => ({
  main: $t('user.passwordSetting'),
  set: $t('user.setTradePassword'),
  edit: $t('user.editTradePassword'),
  reset: $t('user.resetTradePassword'),
  delete: $t('user.deleteTradePassword')
})[activePanel.value])
const canSendCode = computed(() => !sendingCode.value && verifyCodeCountdown.value === 0)
const sendCodeText = computed(() => verifyCodeCountdown.value
  ? `${$t('login.resend')}(${verifyCodeCountdown.value}S)`
  : $t('login.sendCaptcha'))

function resetForm() {
  form.oldPassword = ''
  form.password = ''
  form.confirmPassword = ''
  form.verifyCode = ''
}

function clearCountdown() {
  if (countdownTimer) clearInterval(countdownTimer)
  countdownTimer = null
  verifyCodeCountdown.value = 0
}

async function loadStatus() {
  loading.value = true
  try {
    const status = await api_getTradeApiSecurityStatus()
    hasPassword.value = status.set
  } catch {
    hasPassword.value = false
  } finally {
    loading.value = false
  }
}

function closePanel() {
  if (activePanel.value === 'main') {
    visible.value = false
    return
  }
  clearCountdown()
  resetForm()
  activePanel.value = 'main'
}

function openPanel(panel: Exclude<PasswordPanel, 'main'>) {
  resetForm()
  activePanel.value = panel
}

function validatePasswordForm(requireOldPassword = false, requireCode = false) {
  if ((requireOldPassword && !form.oldPassword) || !form.password || !form.confirmPassword || (requireCode && !form.verifyCode)) {
    toast.warning($t('user.tradeApiTradingPasswordRequired'))
    return false
  }
  if (form.password !== form.confirmPassword) {
    toast.warning($t('login.passwordNotMatch'))
    return false
  }
  return true
}

async function sendVerifyCode() {
  if (!canSendCode.value) return
  sendingCode.value = true
  try {
    await api_sendResetPasswordEmailCode()
    toast.success($t('message.operationSuccess'))
    verifyCodeCountdown.value = COUNTDOWN_SECONDS
    countdownTimer = setInterval(() => {
      verifyCodeCountdown.value--
      if (verifyCodeCountdown.value === 0) clearCountdown()
    }, 1000)
  } catch {
    toast.error($t('message.operationFailed'))
  } finally {
    sendingCode.value = false
  }
}

async function submit() {
  const panel = activePanel.value
  if (panel === 'delete' && !form.oldPassword) {
    toast.warning($t('user.tradeApiTradingPasswordRequired'))
    return
  }
  if (panel === 'set' && !validatePasswordForm()) return
  if (panel === 'edit' && !validatePasswordForm(true)) return
  if (panel === 'reset' && !validatePasswordForm(false, true)) return

  submitting.value = true
  try {
    if (panel === 'set') await api_setTradePassword({ password: form.password, confirmPassword: form.confirmPassword })
    if (panel === 'edit') await api_editTradePassword({ oldPassword: form.oldPassword, newPassword: form.password, confirmPassword: form.confirmPassword })
    if (panel === 'reset') await api_resetTradePassword({ verifyCode: form.verifyCode, newPassword: form.password, confirmPassword: form.confirmPassword })
    if (panel === 'delete') await api_deleteTradePassword({ password: form.oldPassword })
    clearTradePasswordToken()
    clearTradePasswordStatus()
    toast.success(panel === 'delete' ? $t('common.deleteSuccess') : $t('common.saveSuccess'))
    closePanel()
    await loadStatus()
  } catch {
    toast.error($t('message.operationFailed'))
  } finally {
    submitting.value = false
  }
}

watch(visible, value => {
  if (value) {
    activePanel.value = 'main'
    resetForm()
    void loadStatus()
  } else {
    clearCountdown()
  }
})

onBeforeUnmount(clearCountdown)
</script>

<template>
  <wd-popup v-model="visible" position="bottom" :safe-area-inset-bottom="true" :close-on-click-modal="false">
    <view class="security-setting-popup">
      <view class="security-setting-popup__header">
        <text class="text-body-3b color-text-950">
          {{ panelTitle }}
        </text>
        <view class="security-setting-popup__close" @click="closePanel">
          <SvgIcon icon="Delete1" size="48" :fixed-color="false" />
        </view>
      </view>

      <template v-if="activePanel === 'main'">
        <view v-if="loading" class="security-setting-popup__main">
          <SkeletonText class="w-160rpx" font="text-caption-1" />
          <SkeletonText class="mt-24rpx" font="text-body-3" />
          <SkeletonText class="mt-32rpx" font="text-body-3" />
        </view>
        <view v-else class="security-setting-popup__main">
          <text class="text-caption-1 color-text-950">
            {{ $t('user.tradeApiTradingPassword') }}
          </text>
          <wd-input
            class="security-setting-popup__password-input"
            :model-value="hasPassword ? '**********' : ''"
            :placeholder="hasPassword ? '' : $t('user.tradePasswordNotSet')"
            readonly
          />
          <view v-if="hasPassword" class="security-setting-popup__actions">
            <wd-button class="flex-1" type="danger" @click="openPanel('delete')">
              {{ $t('common.delete') }}
            </wd-button>
            <wd-button class="flex-1" type="info" variant="plain" @click="openPanel('reset')">
              {{ $t('common.reset') }}
            </wd-button>
            <wd-button class="flex-1" type="primary" @click="openPanel('edit')">
              {{ $t('user.tradeApiChangeAction') }}
            </wd-button>
          </view>
          <wd-button v-else block type="primary" class="security-setting-popup__create" @click="openPanel('set')">
            {{ $t('user.setTradePassword') }}
          </wd-button>
        </view>
      </template>

      <template v-else>
        <view v-if="activePanel === 'delete'" class="security-setting-popup__form">
          <text class="text-body-3 color-text-950">
            {{ $t('user.tradeApiTradingPasswordDelete') }}
          </text>
          <wd-input v-model="form.oldPassword" class="mt-32rpx" type="password" show-password :placeholder="$t('user.tradeApiTradingPasswordRequired')">
            <template #prefix>
              <SvgIcon icon="PadlockSquare1" size="40" :fixed-color="false" />
            </template>
          </wd-input>
          <wd-button block type="danger" class="mt-32rpx" :loading="submitting" @click="submit">
            {{ $t('common.confirm') }}
          </wd-button>
        </view>
        <view v-else class="security-setting-popup__form">
          <wd-input v-if="activePanel === 'edit'" v-model="form.oldPassword" type="password" show-password :placeholder="$t('user.tradeApiTradingPasswordRequired')">
            <template #prefix>
              <SvgIcon icon="PadlockSquare1" size="40" :fixed-color="false" />
            </template>
          </wd-input>
          <wd-input v-model="form.password" :class="activePanel === 'edit' ? 'mt-32rpx' : ''" type="password" show-password :placeholder="$t('login.enterNewPassword')">
            <template #prefix>
              <SvgIcon icon="PadlockSquare1" size="40" :fixed-color="false" />
            </template>
          </wd-input>
          <wd-input v-model="form.confirmPassword" class="mt-32rpx" type="password" show-password :placeholder="$t('login.repeatPassword')">
            <template #prefix>
              <SvgIcon icon="PadlockSquare1" size="40" :fixed-color="false" />
            </template>
          </wd-input>
          <wd-input v-if="activePanel === 'reset'" v-model="form.verifyCode" class="mt-32rpx" :placeholder="$t('login.enterCode')">
            <template #prefix>
              <SvgIcon icon="ShieldCheck" size="40" :fixed-color="false" />
            </template>
            <template #suffix>
              <text :class="canSendCode ? 'color-text-brand-1' : 'color-text-400'" @click="sendVerifyCode">
                {{ sendCodeText }}
              </text>
            </template>
          </wd-input>
          <wd-button block type="primary" class="mt-32rpx" :loading="submitting" @click="submit">
            {{ $t('common.confirm') }}
          </wd-button>
        </view>
      </template>
    </view>
  </wd-popup>
</template>

<style scoped lang="less">
.security-setting-popup {
  padding: 32rpx 32rpx 64rpx;

  &__header,
  &__close,
  &__actions {
    display: flex;
    align-items: center;
  }

  &__header {
    justify-content: space-between;
  }
  &__close {
    width: 48rpx;
    height: 48rpx;
    justify-content: center;
  }
  &__main,
  &__form {
    margin-top: 32rpx;
  }
  &__password-input {
    margin-top: 24rpx;
  }
  &__actions {
    gap: 16rpx;
    margin-top: 32rpx;
  }
  &__create {
    margin-top: 32rpx;
  }
}
</style>
