<script setup lang="ts">
import { api_verifyTradePassword } from '@valulu/api/tradeApi'
import { MessagePlugin } from 'tdesign-vue-next'
import { resolveTradePasswordToken, resolveTradePasswordTokenExpiresAt } from './tradeDialogHelpers'

const visible = ref(false)
const password = ref('')
const loading = ref(false)
const cachedTradePasswordToken = ref('')
const tradePasswordTokenExpiresAt = ref<number | null>(null)

let resolveOpen: ((value: string | null) => void) | null = null

function resetState() {
  password.value = ''
  loading.value = false
}

function getValidCachedTradePasswordToken() {
  if (!cachedTradePasswordToken.value || !tradePasswordTokenExpiresAt.value)
    return ''

  if (Date.now() >= tradePasswordTokenExpiresAt.value) {
    cachedTradePasswordToken.value = ''
    tradePasswordTokenExpiresAt.value = null
    return ''
  }

  return cachedTradePasswordToken.value
}

function close(result: string | null = null) {
  visible.value = false
  resolveOpen?.(result)
  resolveOpen = null
  resetState()
}

function open() {
  const cachedToken = getValidCachedTradePasswordToken()
  if (cachedToken)
    return Promise.resolve(cachedToken)

  visible.value = true
  resetState()

  return new Promise<string | null>(resolve => {
    resolveOpen = resolve
  })
}

async function handleConfirm() {
  if (!password.value) {
    MessagePlugin.error($t('user.tradeApiTradingPasswordRequired')).then()
    return
  }

  try {
    loading.value = true
    const response = await api_verifyTradePassword({ password: password.value })
    const tradePasswordToken = resolveTradePasswordToken(response)
    if (!tradePasswordToken) {
      MessagePlugin.error($t('user.tradeDialogTradingPasswordVerifyAbnormal')).then()
      return
    }

    const expiresAt = resolveTradePasswordTokenExpiresAt(response)
    if (expiresAt && expiresAt > Date.now()) {
      cachedTradePasswordToken.value = tradePasswordToken
      tradePasswordTokenExpiresAt.value = expiresAt
    } else {
      cachedTradePasswordToken.value = ''
      tradePasswordTokenExpiresAt.value = null
    }
    close(tradePasswordToken)
  } catch {
    loading.value = false
  }
}

defineExpose({
  open,
  close
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :close-on-overlay-click="!loading"
    :close-on-esc-keydown="!loading"
    :confirm-loading="loading"
    :header="$t('user.tradeDialogVerifyTradingPassword')"
    width="420px"
    attach="body"
    :z-index="10000"
    @close="close()"
    @confirm="handleConfirm"
  >
    <div class="pt-12px">
      <t-input
        v-model="password"
        clearable
        :placeholder="$t('user.tradeApiTradingPasswordRequired')"
        type="password"
        @enter="handleConfirm"
      />
    </div>
  </t-dialog>
</template>
