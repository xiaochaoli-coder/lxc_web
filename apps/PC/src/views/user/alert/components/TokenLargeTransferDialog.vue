<script setup lang="ts">
import type { CoinKeywordItem, OnChainTrackingConfig } from '@valulu/api/track'
import type { FormInstanceFunctions, FormProps } from 'tdesign-vue-next/esm'
import { api_customSave } from '@valulu/api/track'
import { CustomSignalType } from '@valulu/enums'
import { MessagePlugin } from 'tdesign-vue-next'
import { computed, nextTick, ref, watch } from 'vue'
import TokenSelect from '@/components/TokenSelect'
import { $t, formatThousandth } from '@/utils'
import AlertMethodSelect from './AlertMethodSelect.vue'
import { validateAlertMethod, validateAmount, validateCoin } from './validator'

const emit = defineEmits<{
  success: []
}>()

const dialogVisible = ref(false)
const formRef = ref<FormInstanceFunctions>()
const coinInfo = ref<CoinKeywordItem | null>(null)
const originalEditData = ref<any>(null)
const isTokenSelectable = ref(false)

function getDefaultFormData(): OnChainTrackingConfig {
  return {
    id: null,
    type: CustomSignalType.COIN,
    keyword: '',
    symbol: '',
    icon: '',
    address: '',
    keywords: [],
    addressKeywords: [],
    minAmount: 1000000,
    maxAmount: '',
    popUps: true,
    email: false,
    status: true
  }
}

const formData = ref(getDefaultFormData())

const rules = computed<FormProps['rules']>(() => {
  return {
    keyword: [
      { required: true, message: $t('message.pleaseSelectToken'), trigger: 'change' },
      { validator: validateCoin(), trigger: 'change' }
    ],
    minAmount: [
      { required: true, message: $t('signal.minAmount'), trigger: 'change' },
      { validator: validateAmount(formData), trigger: 'change' }
    ],
    popUps: [{ required: true, message: $t('message.alertMethod') }, { validator: validateAlertMethod(formData) }]
  }
})

watch([() => formData.value.minAmount, () => formData.value.maxAmount], () => {
  formRef.value?.validate({ fields: ['minAmount'] })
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
      keyword: item.keyword,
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

const loading = ref(false)

async function handleConfirm() {
  loading.value = true
  try {
    const valid = await formRef.value?.validate()
    if (valid !== true) return

    await api_customSave(formData.value)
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

/**
 * 创建代币信息对象
 */
function createCoinInfo(keyword: string, symbol: string, icon: string): CoinKeywordItem {
  return {
    coinName: symbol,
    keyword,
    symbol,
    icon,
    price: '0',
    marketCap: '0',
    percentChange24h: '0',
    vsTokenId: keyword
  }
}

function openDialog() {
  dialogVisible.value = true
  setTimeout(() => {
    formRef.value?.clearValidate()
  })
}

function edit(item: any) {
  isTokenSelectable.value = false

  const editData: OnChainTrackingConfig = {
    id: item.id,
    type: CustomSignalType.COIN,
    keyword: item.keyword,
    symbol: item.symbol || item.coinKeyword?.symbol,
    icon: item.icon || item.coinKeyword?.icon,
    address: '',
    keywords: [],
    addressKeywords: [],
    minAmount: item.minAmount || 1000000,
    maxAmount: item.maxAmount || '',
    popUps: item.popUps ?? true,
    email: item.email ?? false,
    status: true
  }

  originalEditData.value = { ...editData }
  formData.value = { ...editData }

  coinInfo.value = createCoinInfo(editData.keyword as string, editData.symbol || '', editData.icon || '')

  openDialog()
}

/**
 * 在指定代币下新增监控规则
 */
function add(item: any) {
  isTokenSelectable.value = false

  formData.value = getDefaultFormData()
  originalEditData.value = null

  const keyword = item.keyword
  const symbol = item.symbol || item.coinKeyword?.symbol
  const icon = item.icon || item.coinKeyword?.icon

  coinInfo.value = createCoinInfo(keyword, symbol, icon)

  formData.value.keyword = keyword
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

const tokenSelectQueryParams = {
  isCmc: true,
  hasKeyword: true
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
        <TokenSelect
          v-model="formData.keyword"
          :disabled="!isTokenSelectable"
          :query-params="tokenSelectQueryParams"
          key-name="keyword"
        />
      </t-form-item>

      <t-form-item :label="$t('monitor.amount')" name="minAmount">
        <div class="flex items-center gap-6px">
          <div class="w-50%">
            <t-input-number
              v-model="formData.minAmount"
              theme="normal"
              label="$"
              :format="formatThousandth"
              large-number
              :placeholder="$t('monitor.minAmount')"
            />
          </div>
          <span>-</span>
          <div class="w-50%">
            <t-input-number
              v-model="formData.maxAmount"
              theme="normal"
              label="$"
              :format="formatThousandth"
              large-number
              :placeholder="$t('monitor.maxAmount')"
            />
          </div>
        </div>
      </t-form-item>

      <t-form-item :label="$t('message.alertMethod')" name="popUps">
        <AlertMethodSelect v-model:pop-ups="formData.popUps" v-model:email="formData.email" />
      </t-form-item>
    </t-form>

    <template #footer>
      <div class="flex items-center justify-end gap-12px">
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
