<script setup lang="ts">
import type { AlertCapitalConfig, CoinInfo } from '@valulu/api/monitor'
import type { FormInstanceFunctions, FormProps } from 'tdesign-vue-next'
import { api_saveCapitalFlowAlert } from '@valulu/api/monitor'
import { api_getTradePageTime } from '@valulu/api/trade'
import { CapitalFlow } from '@valulu/enums'
import { MessagePlugin } from 'tdesign-vue-next'
import { computed, nextTick, ref, watch } from 'vue'
import TokenSelect from '@/components/TokenSelect'
import { $t, formatThousandth, formatTime } from '@/utils'
import AlertMethodSelect from './AlertMethodSelect.vue'
import { validateAlertMethod, validateCoin, validateGainsDecline, validateInflow, validateTimes, validateVolume } from './validator'

const props = defineProps<{
  type: 'INFLOW' | 'VOLUME'
}>()

const emit = defineEmits<{
  success: []
}>()

const dialogVisible = ref(false)
const formRef = ref<FormInstanceFunctions>()
const coinInfo = ref<CoinInfo | null>(null)
const originalEditData = ref<AlertCapitalConfig | null>(null)
const isTokenSelectable = ref(false)

function getDefaultFormData(): AlertCapitalConfig {
  return {
    id: null,
    vsTokenId: '',
    symbol: '',
    icon: '',
    times: [],
    threshold: '',
    tradeType: CapitalFlow.SPOT_AGGREGATION,
    inflowType: props.type,
    gains: '',
    decline: '',
    popUps: true,
    email: false,
    status: true
  }
}

const formData = ref<AlertCapitalConfig>(getDefaultFormData())

const typeOptions = [
  { label: $t('message.spotCapital'), value: CapitalFlow.SPOT_AGGREGATION },
  { label: $t('message.futuresCapital'), value: CapitalFlow.FUTURES_AGGREGATION }
]

const timeOptions = ref<Array<{ label: string, value: string }>>([])

async function getTradePageTime() {
  try {
    const list = await api_getTradePageTime(formData.value.tradeType)
    timeOptions.value = list.map(v => ({
      label: formatTime(v as any),
      value: v
    }))
  } catch (err) {
    console.error(err)
  }
}

// 监听交易类型变化，重新获取时间选项
watch(
  () => formData.value.tradeType,
  () => {
    getTradePageTime()
  }
)

const i18nKeys = computed(() => {
  if (props.type === 'INFLOW') {
    return {
      pleaseInputMax: 'monitor.pleaseInputMaxCapital',
      maxLabel: 'monitor.maxCapital',
      maxHigher: 'monitor.maxInflowHigher',
      maxChange: 'monitor.maxCapitalChange',
      basedOnMax: 'monitor.basedOnMaxInflow'
    }
  } else {
    return {
      pleaseInputMax: 'monitor.pleaseInputMaxVolume',
      maxLabel: 'monitor.maxVolume',
      maxHigher: 'monitor.maxVolumeHigher',
      maxChange: 'monitor.maxVolumeChange',
      basedOnMax: 'monitor.basedOnMaxVolume'
    }
  }
})

const rules = computed<FormProps['rules']>(() => {
  return {
    vsTokenId: [
      { required: true, message: $t('message.pleaseSelectToken'), trigger: 'change' },
      { validator: validateCoin(), trigger: 'change' }
    ],
    tradeType: [{ required: true, message: $t('message.pleaseSelectType'), trigger: 'change' }],
    times: [
      { required: true, message: $t('message.pleaseSelectTimePeriod'), trigger: 'change' },
      { validator: validateTimes(), trigger: 'change' }
    ],
    threshold: [
      { required: true, message: $t(i18nKeys.value.pleaseInputMax), trigger: 'change' },
      { validator: props.type === 'INFLOW' ? validateInflow() : validateVolume(), trigger: 'change' }
    ],
    gains: [{ validator: validateGainsDecline(formData) }],
    decline: [{ validator: validateGainsDecline(formData) }],
    popUps: [{ validator: validateAlertMethod(formData) }]
  }
})

watch([() => formData.value.gains, () => formData.value.decline], () => {
  formRef.value?.validate({ fields: ['gains'] })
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
      vsTokenId: String(item.keyword),
      symbol: item.symbol,
      icon: item.icon
    })
  } else {
    Object.assign(formData.value, {
      vsTokenId: '',
      symbol: '',
      icon: ''
    })
  }

  if (dialogVisible.value) {
    nextTick(() => {
      formRef.value?.validate({ fields: ['vsTokenId'] })
    })
  }
}

const loading = ref(false)

/**
 * 创建代币信息对象
 */
function createCoinInfo(keyword: string, symbol: string, icon: string, price?: string): CoinInfo {
  return {
    keyword: Number(keyword),
    symbol,
    icon,
    price: price ? Number(price) : undefined,
    vsTokenId: String(keyword)
  }
}

function openDialog() {
  dialogVisible.value = true
  getTradePageTime()
  setTimeout(() => {
    formRef.value?.clearValidate()
  })
}

async function handleConfirm() {
  const valid = await formRef.value?.validate()
  if (valid !== true) return

  loading.value = true
  try {
    await api_saveCapitalFlowAlert(formData.value)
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

  const editData: AlertCapitalConfig = {
    id: item.id,
    vsTokenId: item.vsTokenId,
    symbol: item.symbol,
    icon: item.icon,
    times: item.times || [],
    threshold: item.threshold || '',
    tradeType: item.tradeType || CapitalFlow.SPOT_AGGREGATION,
    inflowType: props.type,
    gains: item.gains || '',
    decline: item.decline || '',
    popUps: item.popUps ?? true,
    email: item.email ?? false,
    status: true
  }

  originalEditData.value = JSON.parse(JSON.stringify(editData))
  formData.value = JSON.parse(JSON.stringify(editData))

  coinInfo.value = createCoinInfo(String(item.vsTokenId), item.symbol, item.icon)

  openDialog()
}

/**
 * 在指定代币下新增监控规则
 */
function add(item: any) {
  isTokenSelectable.value = false

  formData.value = getDefaultFormData()
  originalEditData.value = null

  const keyword = item.vsTokenId
  const symbol = item.symbol
  const icon = item.icon
  const price = item.price

  coinInfo.value = createCoinInfo(keyword, symbol, icon, price)

  formData.value.vsTokenId = String(keyword)
  formData.value.symbol = symbol
  formData.value.icon = icon

  openDialog()
}

/**
 * 完全新增监控规则（可选择代币）
 */
function addToken() {
  isTokenSelectable.value = true

  formData.value = getDefaultFormData()
  coinInfo.value = null
  originalEditData.value = null

  openDialog()
}

function handleCoinChange(item: any) {
  formData.value.vsTokenId = item ? item.vsTokenId : ''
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
      <t-form-item :label="$t('common.selectToken')" name="vsTokenId">
        <TokenSelect v-model="formData.vsTokenId" :query-params="tokenSelectQueryParams" :disabled="!isTokenSelectable" @change="handleCoinChange" />
      </t-form-item>

      <t-form-item :label="$t('message.type')" name="tradeType">
        <t-select v-model="formData.tradeType" :placeholder="$t('message.pleaseSelectType')">
          <t-option v-for="option in typeOptions" :key="option.value" :value="option.value" :label="option.label" />
        </t-select>
      </t-form-item>

      <t-form-item :label="$t('message.timePeriod')" name="times">
        <t-select v-model="formData.times" :placeholder="$t('message.pleaseSelectTimePeriod')" multiple>
          <t-option v-for="option in timeOptions" :key="option.value" :value="option.value" :label="option.label" />
        </t-select>
      </t-form-item>

      <!-- 最大资金/交易量 -->
      <t-form-item :label="$t(i18nKeys.maxLabel)" name="threshold" style="margin-bottom: 24px">
        <t-input-number
          v-model="formData.threshold"
          theme="normal"
          label="$"
          :format="formatThousandth"
          large-number
          :placeholder="$t(i18nKeys.pleaseInputMax)"
        />
        <!-- <template #help>
          <div class="mt-4px px-10px py-6px bg-bg-50 text-caption-1 color-text-600">
            {{ $t(i18nKeys.maxHigher) }}
          </div>
        </template> -->
      </t-form-item>

      <!-- 最大资金/交易量变化 -->
      <t-form-item :label="$t(i18nKeys.maxChange)" name="gains" required-mark>
        <div class="w-full flex flex-col gap-10px">
          <t-input-number v-model="formData.gains" theme="normal" suffix="%" :placeholder="$t('monitor.placeholderGainBreak')" />
          <t-input-number v-model="formData.decline" theme="normal" suffix="%" :placeholder="$t('monitor.placeholderDeclineBreak')" />
        </div>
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
