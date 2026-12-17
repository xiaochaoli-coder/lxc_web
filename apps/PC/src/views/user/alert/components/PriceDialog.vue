<script setup lang="ts">
import type { CoinKeywordItem } from '@valulu/api/track'
import type { FormInstanceFunctions, FormProps } from 'tdesign-vue-next/esm'
import { api_savePriceAlert } from '@valulu/api/monitor'
import { AlertType, IntervalType } from '@valulu/enums'
import locales from '@valulu/locale'
import { MessagePlugin } from 'tdesign-vue-next'
import { computed, nextTick, ref, watch } from 'vue'
import TokenSelect from '@/components/TokenSelect'
import { useAppStore } from '@/stores/app'
import { $b, $t, formatThousandth } from '@/utils'
import { intervalOptions, tradeTypeMap, tradeTypeOptions } from '../messageConfig'
import AlertMethodSelect from './AlertMethodSelect.vue'
import { validateAlertMethod, validateChange, validateCoin, validateFixedPrice, validateInterval, validateThresholdPrice } from './validator'

const emit = defineEmits<{
  success: []
}>()

const appStore = useAppStore()
const dialogVisible = ref(false)
const formRef = ref<FormInstanceFunctions>()
const coinInfo = ref<CoinKeywordItem | null>(null)
const originalEditData = ref<any>(null)
const isTokenSelectable = ref(false)

const currentPrice = computed(() => {
  return coinInfo.value?.price ? Number(coinInfo.value.price) : undefined
})

function getDefaultFormData() {
  return {
    id: '',
    keyword: '',
    symbol: '',
    icon: '',
    timeType: AlertType.GAINS_FIXED,
    fixed: '',
    change: '',
    threshold: '',
    popUps: true,
    email: false,
    interval: IntervalType.MINUTE_5
  }
}

const formData = ref(getDefaultFormData())

const isGainsType = computed(() => {
  return formData.value.timeType?.includes('GAINS') || false
})

const rules = computed<FormProps['rules']>(() => {
  return {
    keyword: [
      { required: true, message: $t('message.pleaseSelectToken'), trigger: 'change' },
      { validator: validateCoin(), trigger: 'change' }
    ],
    timeType: [{ required: true, message: $t('monitor.pleaseSelectAlertType'), trigger: 'change' }],
    fixed: [
      { required: true, message: $t('message.inputTriggerPrice'), trigger: 'change' },
      { validator: validateFixedPrice(), trigger: 'change' }
    ],
    change: [
      { required: true, message: isGainsType.value ? $t('monitor.inputGainRange') : $t('monitor.inputDeclineRange'), trigger: 'change' },
      { validator: validateChange(formData), trigger: 'change' }
    ],
    threshold: [{ validator: validateThresholdPrice(), trigger: 'change' }],
    interval: [
      { required: true, message: $t('message.pleaseSelectAlertInterval'), trigger: 'change' },
      { validator: validateInterval(), trigger: 'change' }
    ],
    popUps: [{ required: true, message: $t('message.alertMethod') }, { validator: validateAlertMethod(formData) }]
  }
})

watch([() => formData.value.popUps, () => formData.value.email], () => {
  formRef.value?.validate({ fields: ['popUps'] })
})

watch(
  coinInfo,
  newVal => {
    updateCoin(newVal)
  },
  { deep: true }
)

function updateCoin(item: any) {
  if (item) {
    Object.assign(formData.value, {
      keyword: String(item.keyword),
      symbol: item.symbol,
      icon: item.icon
    })
  } else {
    Object.assign(formData.value, {
      keyword: '',
      symbol: '',
      icon: ''
    })
  }

  if (dialogVisible.value) {
    nextTick(() => {
      formRef.value?.validate({ fields: ['keyword'] })
    })
  }
}

watch(
  () => formData.value.timeType,
  () => {
    if (!isTokenSelectable.value) return

    formData.value.fixed = ''
    formData.value.change = ''
    formData.value.threshold = ''

    nextTick(() => {
      formRef.value?.clearValidate(['fixed', 'change', 'threshold'])
    })
  }
)

const showFixed = computed(() => {
  return formData.value.timeType === AlertType.GAINS_FIXED || formData.value.timeType === AlertType.DECLINE_FIXED
})

const showChangeAndThreshold = computed(() => {
  return !showFixed.value
})

const locale = computed(() => appStore.locale as keyof typeof locales)

const fixedTipMessage = computed(() => {
  const isRise = formData.value.timeType === AlertType.GAINS_FIXED
  const state = isRise ? $t('monitor.riseBreakthrough') : $t('monitor.fallBreakthrough')
  const fixedPrice
    = formData.value.fixed === undefined || formData.value.fixed === '' ? $t('monitor.triggerPriceTip') : `$${formatThousandth(formData.value.fixed)}`

  const template = locales[locale.value].monitor.priceTip
  return template
    .replace(/{state}/g, state)
    .replace(/{fixed}/g, `<span class="color-state-success-500">${fixedPrice}</span>`)
    .replace(/{change}/g, `<span class="color-state-success-500">${fixedPrice}</span>`)
})

const thresholdTipMessage = computed(() => {
  const timeTypeText = tradeTypeMap.value.get(formData.value.timeType)?.replace(/(涨幅|跌幅)/g, '') || ''
  const changeType = formData.value.timeType?.includes('GAINS') ? $t('monitor.gainRange') : $t('monitor.declineRange')
  const changeValue = formData.value.change === undefined || formData.value.change === '' ? $t('monitor.specificValueTip') : `${formData.value.change}%`
  const thresholdValue
    = formData.value.threshold === undefined || formData.value.threshold === ''
      ? $t('monitor.specificValueTip')
      : `$${formatThousandth(formData.value.threshold)}`

  const template = locales[locale.value].monitor.gainDeclineRangeTip
  return template
    .replace(/{timeType}/g, `<span class="color-state-success-500">${timeTypeText}</span>`)
    .replace(/{changeType}/g, changeType)
    .replace(/{change}/g, `<span class="color-state-success-500">${changeValue}</span>`)
    .replace(/{threshold}/g, `<span class="color-state-success-500">${thresholdValue}</span>`)
})

const loading = ref(false)

/**
 * 创建代币信息对象
 */
function createCoinInfo(keyword: string, symbol: string, icon: string, price?: string): CoinKeywordItem {
  return {
    coinName: symbol,
    keyword,
    symbol,
    icon,
    price: price || '0',
    marketCap: '0',
    percentChange24h: '0',
    vsTokenId: String(keyword)
  }
}

function openDialog() {
  dialogVisible.value = true
  setTimeout(() => {
    formRef.value?.clearValidate()
  })
}

async function handleConfirm() {
  loading.value = true
  try {
    const valid = await formRef.value?.validate()
    if (valid !== true) return

    const submitData = {
      ...formData.value,
      vsTokenId: formData.value.keyword
    }
    await api_savePriceAlert(submitData)
    MessagePlugin.success($t('common.saveSuccess'))
    dialogVisible.value = false
    emit('success')
  } catch (error) {
  } finally {
    loading.value = false
  }
}

function handleCancel() {
  dialogVisible.value = false
}

function edit(item: any) {
  isTokenSelectable.value = false

  const editData = {
    id: item.id,
    keyword: item.vsTokenId,
    symbol: item.symbol,
    icon: item.icon,
    timeType: item.timeType || AlertType.GAINS_FIXED,
    fixed: item.fixed || '',
    change: item.change || '',
    threshold: item.threshold || '',
    popUps: item.popUps ?? true,
    email: item.email ?? false,
    interval: item.interval || IntervalType.MINUTE_5
  }

  originalEditData.value = { ...editData }
  formData.value = { ...editData }

  coinInfo.value = createCoinInfo(item.vsTokenId, item.symbol, item.icon, item.price)

  openDialog()
}

function add(item: any) {
  isTokenSelectable.value = false

  formData.value = getDefaultFormData()
  originalEditData.value = null

  const keyword = item.vsTokenId
  const symbol = item.symbol
  const icon = item.icon
  const price = item.price

  coinInfo.value = createCoinInfo(keyword, symbol, icon, price)

  formData.value.keyword = keyword
  formData.value.symbol = symbol
  formData.value.icon = icon

  openDialog()
}

function addToken() {
  isTokenSelectable.value = true

  formData.value = getDefaultFormData()
  coinInfo.value = null
  originalEditData.value = null

  openDialog()
}

function handleCoinChange(item: any) {
  formData.value.keyword = item ? item.vsTokenId : ''
  formData.value.symbol = item ? item.symbol : ''
  formData.value.icon = item ? item.icon : ''
}

const tokenSelectQueryParams = {
  isBinance: true
}

defineExpose({
  edit,
  add,
  addToken
})
</script>

<template>
  <t-dialog v-model:visible="dialogVisible" :header="formData.id ? $t('common.edit') : $t('common.add')" width="420px">
    <t-form ref="formRef" :data="formData" :rules="rules" label-align="top">
      <t-form-item :label="$t('common.selectToken')" name="keyword">
        <TokenSelect v-model="formData.keyword" :query-params="tokenSelectQueryParams" :disabled="!isTokenSelectable" @change="handleCoinChange" />
      </t-form-item>
      <div v-if="currentPrice" class="text-body-1b color-state-success-500 mb-25px">
        ${{ $b(currentPrice).toPrice() }}
      </div>

      <t-form-item :label="$t('monitor.alertType')" name="timeType">
        <t-select v-model="formData.timeType" :placeholder="$t('monitor.pleaseSelectAlertType')">
          <t-option v-for="option in tradeTypeOptions" :key="option.value" :value="option.value" :label="option.label" />
        </t-select>
      </t-form-item>

      <t-form-item v-if="showFixed" :label="$t('monitor.triggerPrice')" name="fixed" style="margin-bottom: 24px">
        <t-input-number
          v-model="formData.fixed"
          theme="normal"
          label="$"
          :format="formatThousandth"
          large-number
          :placeholder="$t('monitor.inputTriggerPrice')"
        />
        <template #help>
          <div class="mt-4px px-10px py-6px bg-bg-50 text-caption-1 color-text-600" v-html="fixedTipMessage" />
        </template>
      </t-form-item>

      <template v-if="showChangeAndThreshold">
        <t-form-item :label="formData.timeType.includes('GAINS') ? $t('monitor.gainRange') : $t('monitor.declineRange')" name="change">
          <t-input-number
            v-model="formData.change"
            theme="normal"
            suffix="%"
            :placeholder="isGainsType ? $t('monitor.inputGainRange') : $t('monitor.inputDeclineRange')"
          />
        </t-form-item>

        <t-form-item :label="$t('monitor.activatePrice')" name="threshold">
          <t-input-number
            v-model="formData.threshold"
            theme="normal"
            label="$"
            :format="formatThousandth"
            large-number
            :placeholder="$t('monitor.activatePriceDefault')"
          />
          <template #help>
            <div class="mt-4px px-10px py-6px bg-bg-50 text-caption-1 color-text-600" v-html="thresholdTipMessage" />
          </template>
        </t-form-item>
      </template>

      <t-form-item :label="$t('monitor.alertInterval')" name="interval">
        <t-select v-model="formData.interval" :placeholder="$t('monitor.pleaseSelectAlertInterval')">
          <t-option v-for="option in intervalOptions" :key="option.value" :value="option.value" :label="option.label" />
        </t-select>
      </t-form-item>

      <t-form-item :label="$t('message.alertMethod')" name="popUps">
        <AlertMethodSelect v-model:pop-ups="formData.popUps" v-model:email="formData.email" />
      </t-form-item>
    </t-form>

    <template #footer>
      <div class="flex items-center justify-end gap-12px">
        <!-- <t-button theme="default" @click="handleReset">
          {{ $t('common.reset') }}
        </t-button> -->
        <t-button theme="default" @click="handleCancel">
          {{ $t('common.cancel') }}
        </t-button>
        <t-button theme="primary" :loading="loading" @click="handleConfirm">
          {{ $t('common.confirm') }}
        </t-button>
      </div>
    </template>
  </t-dialog>
</template>

<style lang="less" scoped></style>
