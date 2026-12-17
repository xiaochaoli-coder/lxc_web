<script setup lang="ts">
import type { TradeApiBindParams, TradeApiIntelligentParsingResult } from '@valulu/api/tradeApi'
import type { FormInstanceFunctions, TdFormProps } from 'tdesign-vue-next'
import { api_bindTradeApi, api_intelligentParsing } from '@valulu/api/tradeApi'
import { useRequest } from 'alova/client'
import { MessagePlugin } from 'tdesign-vue-next'
import { useAppStore } from '@/stores/app'

const props = withDefaults(defineProps<{
  showGuide?: boolean
  showHeader?: boolean
}>(), {
  showGuide: true,
  showHeader: true
})

const emit = defineEmits<{
  back: [isRefresh: boolean]
}>()
const appStore = useAppStore()
const viewerVisible = ref<boolean>(false)
const previewImageSrc = ref<string>('')
const guideStep4Image = new URL(`@/assets/images/user/trade/guide-step-4.png`, import.meta.url).href
const guideStep5Image = new URL(`@/assets/images/user/trade/guide-step-5.png`, import.meta.url).href
const intelligentParsingText = ref<string>('')
const isDefault = ref<boolean>(false)
const formData = ref<TradeApiBindParams>({
  exchange: '',
  label: '',
  apiKey: '',
  secretKey: '',
  passphrase: '',
  isDefault: 0
})
const exchangeOptions = computed(() => [
  { label: 'Bitget', value: 'BITGET' }
])
const formRef = useTemplateRef<FormInstanceFunctions>('form')
const rules = computed<TdFormProps['rules']>(() => ({
  name: [{ required: true, message: $t('user.tradeFormNameRequired'), trigger: 'blur' }],
  platform: [{ required: true, message: $t('user.tradeFormPlatformRequired'), trigger: 'blur' }],
  apiKey: [{ required: true, message: $t('user.tradeFormApiKeyRequired'), trigger: 'blur' }],
  secretKey: [{ required: true, message: $t('user.tradeFormSecretKeyRequired'), trigger: 'blur' }],
  passphrase: [{ required: true, message: $t('user.tradeFormPassphraseRequired'), trigger: 'blur' }]
}))
function handleBack() {
  emit('back', false)
}
const { loading: intelligentParsingLoading, send: intelligentParsingSend } = useRequest(() => api_intelligentParsing({
  rawText: intelligentParsingText.value
}), {
  immediate: false
}).onSuccess(({ data: res }: { data: TradeApiIntelligentParsingResult }) => {
  formData.value.apiKey = res.apiKey || ''
  formData.value.secretKey = res.secretKey || ''
  formData.value.passphrase = res.passphrase || ''
})

const { loading: bindLoading, send: bindSend } = useRequest(() => api_bindTradeApi(formData.value), {
  immediate: false
}).onSuccess(() => {
  MessagePlugin.success($t('user.tradeFormSaveSuccess'))
  emit('back', true)
})

function handleIsDefaultChange(value: boolean) {
  formData.value.isDefault = value ? 1 : 0
}

async function handleSave() {
  const valid = await formRef.value?.validate()
  if (valid !== true) return
  bindSend()
}
</script>

<template>
  <div class="add-or-edit-api-wrapper flex items-start">
    <div class="from-wrapper flex-1 p-16px h-full">
      <div v-if="props.showHeader" class="flex items-center gap-16px cursor-pointer mb-16px">
        <v-svg-icon icon="LineArrowLeftLarge1" size="24" :color="appStore.semanticColor.icon['950']" @click="handleBack" />
        <p class="text-body-1b color-text-950">
          {{ $t('user.addTradeApi') }}
        </p>
      </div>
      <div class="from-tips flex items-center gap-8px px-12px py-6px mb-16px">
        <v-svg-icon icon="WarningCircle" size="20" :color="appStore.semanticColor.icon['950']" />
        <p class="text-caption-1 color-text-brand-1">
          {{ $t('user.tradeApiFromTips') }}
        </p>
      </div>
      <div class="intelligent-parsing mb-16px">
        <p class="text-body-3 color-text-950 mb-8px">
          {{ $t('user.tradeFormIntelligentParsing') }}
        </p>
        <t-textarea v-model="intelligentParsingText" :placeholder="$t('user.tradeFormIntelligentParsingPlaceholder')" :autosize="{ minRows: 5, maxRows: 10 }" />
        <div class="intelligent-parsing-actions flex items-center justify-end mt-12px">
          <t-button theme="primary" :loading="intelligentParsingLoading" @click="intelligentParsingSend">
            {{ intelligentParsingLoading ? $t('user.intelligentParsingActionLoading') : $t('user.intelligentParsingAction') }}
          </t-button>
        </div>
      </div>
      <div class="form-content">
        <t-form ref="form" :data="formData" :rules="rules" label-width="100px" label-align="top" :required-mark="false">
          <t-form-item :label="$t('user.tradeFormLabel')" name="label">
            <t-input v-model="formData.label" :placeholder="$t('user.tradeFormLabelPlaceholder')" :maxlength="30" clearable />
          </t-form-item>
          <t-form-item :label="$t('user.tradeFormExchange')" name="exchange">
            <t-select v-model="formData.exchange" :options="exchangeOptions" :placeholder="$t('user.tradeFormExchangePlaceholder')" clearable />
          </t-form-item>
          <t-form-item :label="$t('user.tradeFormApiKey')" name="apiKey">
            <t-input v-model="formData.apiKey" :placeholder="$t('user.tradeFormApiKeyPlaceholder')" clearable />
          </t-form-item>
          <t-form-item :label="$t('user.tradeFormSecretKey')" name="secretKey">
            <t-input v-model="formData.secretKey" type="password" :placeholder="$t('user.tradeFormSecretKeyPlaceholder')" clearable />
          </t-form-item>
          <t-form-item :label="$t('user.tradeFormPassphrase')" name="passphrase">
            <t-input v-model="formData.passphrase" type="password" :placeholder="$t('user.tradeFormPassphrasePlaceholder')" clearable />
          </t-form-item>
        </t-form>
        <div class="form-actions flex items-center justify-between mt-16px">
          <t-radio v-model="isDefault" allow-uncheck @change="handleIsDefaultChange">
            {{ $t('user.tradeFormIsDefault') }}
          </t-radio>
          <t-button theme="primary" :loading="bindLoading" @click="handleSave">
            {{ $t('user.tradeFormSubmit') }}
          </t-button>
        </div>
      </div>
    </div>
    <div v-if="props.showGuide" class="guide-wrapper w-388px p-16px h-full">
      <div class="guide-title text-body-3 color-text-500 mb-16px">
        {{ $t('user.tradeApiGuideTitle') }}
      </div>
      <div class="guide-content flex flex-col gap-8px">
        <p class="text-body-3 color-text-950">
          <i18n-t keypath="user.tradeApiGuideStep1" tag="span" :values="{ link: 'https://www.binance.com' }">
            <template #link>
              <a href="https://www.binance.com" target="_blank" class="text-body-3 color-text-brand-1 no-underline">
                Bitget
              </a>
            </template>
          </i18n-t>
        </p>
        <p class="text-body-3 color-text-950">
          {{ $t('user.tradeApiGuideStep2') }}
        </p>
        <p class="text-body-3 color-text-950">
          {{ $t('user.tradeApiGuideStep3') }}
        </p>
        <p class="text-body-3 color-text-950">
          {{ $t('user.tradeApiGuideStep4') }}
        </p>
        <img
          src="@/assets/images/user/trade/guide-step-4.png"
          alt="guide-step-4" class="w-full h-auto cursor-pointer"
          @click="previewImageSrc = guideStep4Image; viewerVisible = true;"
        >
        <p class="text-body-3 color-text-950">
          {{ $t('user.tradeApiGuideStep5') }}
        </p>
        <img
          src="@/assets/images/user/trade/guide-step-5.png"
          alt="guide-step-5" class="w-full h-auto cursor-pointer"
          @click="previewImageSrc = guideStep5Image; viewerVisible = true;"
        >
      </div>
      <t-image-viewer
        v-model:visible="viewerVisible"
        :images="previewImageSrc ? [previewImageSrc] : []"
        :default-index="0"
        :z-index="10000"
        :close-on-overlay="true"
      />
    </div>
  </div>
</template>

<style scoped lang="less">
.add-or-edit-api-wrapper {
  border: 1px solid var(--v-border-200);
  .from-tips {
    background: var(--v-state-brand-1-50);
  }
}
.guide-wrapper {
  border-left: 1px solid var(--v-border-200);
}
</style>
