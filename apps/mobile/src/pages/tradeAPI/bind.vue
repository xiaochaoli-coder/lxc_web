<script setup lang="ts">
import type { TradeApiBindParams, TradeApiIntelligentParsingResult } from '@valulu/api/tradeApi'
import type { FormInstance } from '@wot-ui/ui/components/wd-form/types'
import {
  api_bindTradeApi,
  api_confirmFastApiRedirect,
  api_getFastApiStatus,
  api_intelligentParsing,
  api_startFastApi
} from '@valulu/api/tradeApi'
import { FastApiStatus } from '@valulu/enums'
import { zodAdapter } from '@wot-ui/ui'
import { z } from 'zod'
import { useAppStore } from '@/stores/app'

type BindMode = 'fast' | 'manual'
type FastApiResultState = 'processing' | 'success' | 'fail' | 'expired' | 'invalid'

const FAST_API_SESSION_KEY = 'trade-api-fast-api-session'
const FAST_API_POLL_INTERVAL = 1500
const FAST_API_POLL_TIMEOUT = 5 * 60 * 1000

definePage({
  layout: false
})

const router = useRouter()
const toast = useToast()
const dialog = useDialog()
const formRef = useTemplateRef<FormInstance>('form')
const bindMode = ref<BindMode>('manual')
const rawApiText = ref('')
const parsing = ref(false)
const saving = ref(false)
const startingFastApi = ref(false)
const fastApiResultVisible = ref(false)
const fastApiResultState = ref<FastApiResultState>('processing')
const fastApiFailReason = ref('')
const fastApiKeyMasked = ref('')
let pollTimer: ReturnType<typeof setInterval> | null = null
let pollingStartedAt = 0

const formData = reactive<TradeApiBindParams>({
  exchange: 'BITGET',
  label: '',
  apiKey: '',
  secretKey: '',
  passphrase: '',
  isDefault: 0
})

const schema = computed(() => zodAdapter(
  z.object({
    label: z.string().trim().min(1, $t('user.tradeFormLabelRequired')).max(30),
    apiKey: z.string().trim().min(1, $t('user.tradeFormApiKeyRequired')),
    secretKey: z.string().trim().min(1, $t('user.tradeFormSecretKeyRequired')),
    passphrase: z.string().trim().min(1, $t('user.tradeFormPassphraseRequired'))
  }),
  {
    isRequired(path: string) {
      return ['label', 'apiKey', 'secretKey', 'passphrase'].includes(path)
    }
  }
))

const fastApiTitle = computed(() => {
  switch (fastApiResultState.value) {
    case 'success': return $t('user.fastApiSuccess')
    case 'expired': return $t('user.fastApiExpired')
    case 'fail': return $t('user.fastApiFail')
    case 'invalid': return $t('user.fastApiInvalidRedirect')
    default: return $t('user.fastApiProcessing')
  }
})

function stopPolling() {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

function clearFastApiSession() {
  // #ifdef H5
  window.sessionStorage.removeItem(FAST_API_SESSION_KEY)
  // #endif
}

function getFastApiSession(): { serialNo: string, expireAt: number } | null {
  // #ifdef H5
  const rawSession = window.sessionStorage.getItem(FAST_API_SESSION_KEY)
  if (!rawSession) return null
  try {
    const session = JSON.parse(rawSession) as { serialNo?: string, expireAt?: number }
    if (session.serialNo && typeof session.expireAt === 'number') {
      return { serialNo: session.serialNo, expireAt: session.expireAt }
    }
  } catch {
    clearFastApiSession()
  }
  // #endif
  return null
}

function saveFastApiSession(serialNo: string, expireAt: number) {
  // #ifdef H5
  window.sessionStorage.setItem(FAST_API_SESSION_KEY, JSON.stringify({ serialNo, expireAt }))
  // #endif
}

function getFastApiRedirectUrl() {
  // #ifdef H5
  const { origin, pathname } = window.location
  return `${origin}${pathname}?fastApiResult=1`
  // #endif
  return ''
}

function applyFastApiResult(result: { status: string, failReason: string | null, apiKeyMasked: string | null }) {
  fastApiKeyMasked.value = result.apiKeyMasked ?? ''
  if (result.status === FastApiStatus.SUCCESS) {
    fastApiResultState.value = 'success'
    clearFastApiSession()
    stopPolling()
  } else if (result.status === FastApiStatus.EXPIRED) {
    fastApiResultState.value = 'expired'
    fastApiFailReason.value = result.failReason ?? $t('user.fastApiExpired')
    clearFastApiSession()
    stopPolling()
  } else if (result.status === FastApiStatus.FAIL) {
    fastApiResultState.value = 'fail'
    fastApiFailReason.value = result.failReason ?? $t('user.fastApiFail')
    clearFastApiSession()
    stopPolling()
  }
}

async function pollFastApiStatus(serialNo: string, expireAt: number) {
  if (Date.now() > expireAt) {
    fastApiResultState.value = 'expired'
    fastApiFailReason.value = $t('user.fastApiExpired')
    clearFastApiSession()
    stopPolling()
    return
  }
  if (Date.now() - pollingStartedAt > FAST_API_POLL_TIMEOUT) {
    fastApiResultState.value = 'fail'
    fastApiFailReason.value = $t('user.fastApiProcessingTimeout')
    stopPolling()
    return
  }
  try {
    const result = await api_getFastApiStatus({ serialNo })
    applyFastApiResult(result)
  } catch {
    // Keep polling while the authorization callback is being processed.
  }
}

function startFastApiPolling(serialNo: string, expireAt: number) {
  stopPolling()
  pollingStartedAt = Date.now()
  pollFastApiStatus(serialNo, expireAt).then()
  pollTimer = setInterval(() => pollFastApiStatus(serialNo, expireAt).then(), FAST_API_POLL_INTERVAL)
}

async function handleParse() {
  if (!rawApiText.value.trim()) {
    toast.warning($t('user.tradeFormIntelligentParsingPlaceholder'))
    return
  }
  parsing.value = true
  try {
    const result: TradeApiIntelligentParsingResult = await api_intelligentParsing({ rawText: rawApiText.value })
    formData.apiKey = result.apiKey || ''
    formData.secretKey = result.secretKey || ''
    formData.passphrase = result.passphrase || ''
    bindMode.value = 'manual'
  } catch {
    toast.error($t('user.operationFailed'))
  } finally {
    parsing.value = false
  }
}

async function handleManualBind() {
  const { valid } = await formRef.value?.validate() ?? {}
  if (valid !== true) return
  saving.value = true
  try {
    await api_bindTradeApi({
      ...formData,
      label: formData.label.trim(),
      apiKey: formData.apiKey.trim(),
      secretKey: formData.secretKey.trim(),
      passphrase: formData.passphrase.trim()
    })
    toast.success($t('user.tradeFormSaveSuccess'))
    router.back()
  } catch {
    toast.error($t('user.operationFailed'))
  } finally {
    saving.value = false
  }
}

async function handleStartFastApi() {
  try {
    await dialog.confirm({
      title: $t('user.fastApiRedirectConfirmTitle'),
      msg: $t('user.fastApiRedirectConfirmContent'),
      cancelButtonText: $t('common.cancel'),
      confirmButtonText: $t('user.fastApiRedirectConfirmBtn')
    })
  } catch {
    return
  }

  const redirectUrl = getFastApiRedirectUrl()
  if (!redirectUrl) {
    toast.error($t('user.operationFailed'))
    return
  }
  startingFastApi.value = true
  try {
    const result = await api_startFastApi({ redirectUrl })
    saveFastApiSession(result.serialNo, result.expireAt)
    // #ifdef H5
    window.location.href = result.authUrl
    // #endif
  } catch {
    toast.error($t('user.operationFailed'))
  } finally {
    startingFastApi.value = false
  }
}

async function handleFastApiRedirect(options: Record<string, string | undefined>) {
  if (!options.fastApiResult) return
  fastApiResultVisible.value = true
  fastApiResultState.value = 'processing'
  const session = getFastApiSession()
  if (!session || !options.clientUserId || !options.sign || !options.state) {
    fastApiResultState.value = 'invalid'
    return
  }
  try {
    await api_confirmFastApiRedirect({
      clientUserId: options.clientUserId,
      sign: options.sign,
      state: options.state
    })
    startFastApiPolling(session.serialNo, session.expireAt)
  } catch {
    fastApiResultState.value = 'fail'
    fastApiFailReason.value = $t('user.fastApiFail')
  }
}

function closeFastApiResult() {
  stopPolling()
  fastApiResultVisible.value = false
  if (fastApiResultState.value === 'success') router.back()
}

function handleFastApiResultAction() {
  if (fastApiResultState.value === 'success') {
    closeFastApiResult()
    return
  }
  fastApiResultVisible.value = false
  handleStartFastApi().then()
}

onLoad(options => {
  if (options?.mode === 'fast' && getFastApiRedirectUrl())
    bindMode.value = 'fast'
  handleFastApiRedirect(options ?? {}).then()
})

onBeforeUnmount(stopPolling)

const appStore = useAppStore()
</script>

<template>
  <uni-layout name="default" :refresh="false">
    <template #title>
      {{ $t('user.addTradeApi') }}
    </template>

    <scroll-view scroll-y class="trade-api-bind">
      <template v-if="bindMode === 'fast'">
        <view class="trade-api-bind__tips">
          <v-svg-icon icon="WarningCircle" size="40rpx" :color="appStore.semanticColor.icon['950']" />
          <text class="text-caption-1 color-text-brand-1">
            {{ $t('user.fastApiRedirectConfirmContent') }}
          </text>
        </view>
        <wd-button class="trade-api-bind__fast-button" size="large" :loading="startingFastApi" @click="handleStartFastApi">
          {{ $t('user.fastApiRedirectConfirmBtn') }}
        </wd-button>
      </template>

      <wd-form v-else ref="form" :model="formData" :schema="schema" class="trade-api-bind__form">
        <view class="trade-api-bind__tips">
          <v-svg-icon class="flex-shrink-0" icon="WarningCircle" size="40" :color="appStore.semanticColor.icon['950']" />
          <text class="text-caption-1 color-text-brand-1">
            {{ $t('user.tradeApiFromTips') }}
          </text>
        </view>

        <view class="trade-api-bind__parser">
          <wd-textarea
            v-model="rawApiText"
            class="trade-api-bind__textarea"
            :placeholder="$t('user.tradeFormIntelligentParsingPlaceholder')"
            :maxlength="2000"
            :show-word-limit="false"
          />
          <wd-button class="trade-api-bind__parse-button" :loading="parsing" @click="handleParse">
            {{ parsing ? $t('user.intelligentParsingActionLoading') : $t('user.intelligentParsingAction') }}
          </wd-button>
        </view>

        <view class="trade-api-bind__fields">
          <view class="trade-api-bind__field">
            <text class="text-body-3 color-text-950">
              {{ $t('user.tradeFormLabel') }}
            </text>
            <wd-form-item prop="label">
              <wd-input v-model="formData.label" class="trade-api-bind__input" :maxlength="30" :placeholder="$t('user.tradeFormLabelPlaceholder')" clearable />
            </wd-form-item>
          </view>
          <view class="trade-api-bind__field">
            <text class="text-body-3 color-text-950">
              {{ $t('user.tradeFormExchange') }}
            </text>
            <view class="trade-api-bind__readonly text-body-3 color-text-950">
              Bitget
            </view>
          </view>
          <view class="trade-api-bind__field">
            <text class="text-body-3 color-text-950">
              {{ $t('user.tradeFormApiKey') }}
            </text>
            <wd-form-item prop="apiKey">
              <wd-input v-model="formData.apiKey" class="trade-api-bind__input" :placeholder="$t('user.tradeFormApiKeyPlaceholder')" clearable />
            </wd-form-item>
          </view>
          <view class="trade-api-bind__field">
            <text class="text-body-3 color-text-950">
              {{ $t('user.tradeFormSecretKey') }}
            </text>
            <wd-form-item prop="secretKey">
              <wd-input v-model="formData.secretKey" class="trade-api-bind__input" :placeholder="$t('user.tradeFormSecretKeyPlaceholder')" show-password clearable />
            </wd-form-item>
          </view>
          <view class="trade-api-bind__field">
            <text class="text-body-3 color-text-950">
              {{ $t('user.tradeFormPassphrase') }}
            </text>
            <wd-form-item prop="passphrase">
              <wd-input v-model="formData.passphrase" class="trade-api-bind__input" :placeholder="$t('user.tradeFormPassphrasePlaceholder')" show-password clearable />
            </wd-form-item>
          </view>
        </view>
        <wd-checkbox v-model="formData.isDefault" class="trade-api-bind__default" :true-value="1" :false-value="0" type="square" size="large">
          {{ $t('user.tradeFormIsDefault') }}
        </wd-checkbox>
        <wd-button class="trade-api-bind__submit" size="large" :loading="saving" @click="handleManualBind">
          {{ $t('user.tradeFormSubmit') }}
        </wd-button>
      </wd-form>
    </scroll-view>

    <wd-popup v-model="fastApiResultVisible" position="center" :close-on-click-modal="fastApiResultState !== 'processing'" @close="closeFastApiResult">
      <view class="trade-api-bind__result">
        <wd-loading v-if="fastApiResultState === 'processing'" size="48rpx" />
        <v-svg-icon
          v-else
          :icon="fastApiResultState === 'success' ? 'CheckCircle' : 'WarningCircle'"
          size="96rpx"
          :color="fastApiResultState === 'success' ? 'var(--v-state-success-500)' : 'var(--v-state-error-500)'"
        />
        <text class="text-body-2b color-text-950">
          {{ fastApiTitle }}
        </text>
        <text v-if="fastApiKeyMasked" class="text-caption-1 color-text-600">
          {{ fastApiKeyMasked }}
        </text>
        <text v-if="fastApiFailReason" class="text-caption-1 color-text-600">
          {{ fastApiFailReason }}
        </text>
        <wd-button v-if="fastApiResultState !== 'processing'" size="large" @click="handleFastApiResultAction">
          {{ fastApiResultState === 'success' ? $t('common.close') : $t('user.fastApiRetry') }}
        </wd-button>
      </view>
    </wd-popup>
  </uni-layout>
</template>

<style scoped lang="less">
.trade-api-bind {
  height: 100%;
  box-sizing: border-box;
  padding: 32rpx;
  background: var(--v-bg-000);

  &__mode {
    display: flex;
    height: 80rpx;
    padding: 4rpx;
    background: var(--v-bg-150);
  }

  &__mode-item {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
  }

  &__mode-item--active {
    color: var(--v-text-000);
    background: var(--v-bg-brand-1);
  }

  &__tips {
    display: flex;
    gap: 4rpx;
    align-items: flex-start;
    padding: 12rpx 24rpx;
    background: var(--v-state-brand-1-50);
  }

  &__fast-button,
  &__submit {
    width: 100%;
    margin-top: 32rpx;
  }

  &__form {
    padding-bottom: 64rpx;
  }

  &__parser {
    display: flex;
    flex-direction: column;
    gap: 32rpx;
    margin-top: 32rpx;
  }

  &__textarea {
    box-sizing: border-box;
    height: 200rpx;
    padding: 12rpx 24rpx;
    border: 1px solid var(--v-border-200);
    background: var(--v-bg-000);

    :deep(.wd-textarea__body),
    :deep(.wd-textarea__inner) {
      height: 176rpx;
      min-height: 176rpx;
    }
  }

  &__fields {
    display: flex;
    flex-direction: column;
    gap: 32rpx;
    margin-top: 64rpx;
  }

  &__field {
    display: flex;
    flex-direction: column;
    gap: 16rpx;

    :deep(.wd-form-item) {
      margin-bottom: 0;
    }
  }

  &__input,
  &__readonly {
    box-sizing: border-box;
    width: 100%;
    height: 72rpx;
    padding: 12rpx 24rpx;
    border: 1px solid var(--v-border-200);
    background: var(--v-bg-000);
  }

  &__readonly {
    display: flex;
    align-items: center;
  }

  &__default {
    margin-top: 64rpx;
  }

  &__submit {
    height: 88rpx;
    margin-top: 24rpx;
  }

  &__result {
    display: flex;
    flex-direction: column;
    gap: 24rpx;
    align-items: center;
    width: 560rpx;
    padding: 48rpx 32rpx;
    text-align: center;
    background: var(--v-bg-000);
  }
}
</style>
