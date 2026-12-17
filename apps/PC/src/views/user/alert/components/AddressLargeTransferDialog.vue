<script setup lang="ts">
import type { OnChainTrackingConfig } from '@valulu/api/track'
import type { FormInstanceFunctions, FormProps } from 'tdesign-vue-next/esm'
import { api_customSave } from '@valulu/api/track'
import { CustomSignalType } from '@valulu/enums'
import { MessagePlugin } from 'tdesign-vue-next'
import { computed, nextTick, ref, watch } from 'vue'
import TokenSelect from '@/components/TokenSelect'
import { $t, formatThousandth } from '@/utils'
import AlertMethodSelect from './AlertMethodSelect.vue'
import { validateAddress, validateAlertMethod, validateAmount, validateCoins } from './validator'

const emit = defineEmits<{
  success: []
}>()

const dialogVisible = ref(false)
const formRef = ref<FormInstanceFunctions>()
const isAddressEditable = ref(true)

function getDefaultFormData(): OnChainTrackingConfig {
  return {
    id: null,
    type: CustomSignalType.ADDRESS,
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
    address: [
      { required: true, message: $t('signal.inputAddress'), trigger: 'blur' },
      { validator: validateAddress(), trigger: 'blur' }
    ],
    keywords: [
      { required: true, message: $t('message.pleaseSelectToken'), trigger: 'change' },
      { validator: validateCoins(), trigger: 'change' }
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

function handleCoinChange(items: any[]) {
  if (Array.isArray(items) && items.length > 0) {
    formData.value.keywords = items.map(item => item.keyword)
    formData.value.addressKeywords = items.map(item => ({
      keyword: item.keyword,
      symbol: item.symbol,
      icon: item.icon
    }))
  } else {
    formData.value.keywords = []
    formData.value.addressKeywords = []
  }

  if (dialogVisible.value) {
    nextTick(() => {
      formRef.value?.validate({ fields: ['keywords'] })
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

function openDialog() {
  dialogVisible.value = true
  setTimeout(() => {
    formRef.value?.clearValidate()
  })
}

function edit(item: any) {
  isAddressEditable.value = false

  const editData: OnChainTrackingConfig = {
    id: item.id,
    type: CustomSignalType.ADDRESS,
    keyword: '',
    symbol: '',
    icon: '',
    address: item.address || '',
    keywords: item.keywords,
    addressKeywords: item.addressKeywords || [],
    minAmount: item.minAmount || 1000000,
    maxAmount: item.maxAmount || '',
    popUps: item.popUps ?? true,
    email: item.email ?? false,
    status: true
  }

  formData.value = { ...editData }

  openDialog()
}

function add(addressItem: any) {
  isAddressEditable.value = false

  formData.value = getDefaultFormData()
  formData.value.address = addressItem.address

  openDialog()
}

function addAddress() {
  isAddressEditable.value = true

  formData.value = getDefaultFormData()

  openDialog()
}

const tokenSelectQueryParams = {
  isCmc: true,
  hasKeyword: true
}

defineExpose({
  edit,
  add,
  addAddress
})
</script>

<template>
  <t-dialog v-model:visible="dialogVisible" :header="formData.id ? $t('common.edit') : $t('common.add')" width="420px">
    <t-form ref="formRef" :data="formData" :rules="rules" label-align="top">
      <t-form-item :label="$t('signal.address')" name="address">
        <t-input v-model="formData.address" :placeholder="$t('signal.inputAddress')" :disabled="!isAddressEditable" />
      </t-form-item>

      <t-form-item :label="$t('common.selectToken')" name="keywords">
        <TokenSelect
          v-model="formData.keywords"
          :query-params="tokenSelectQueryParams"
          key-name="keyword"
          multiple
          @change="handleCoinChange"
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
