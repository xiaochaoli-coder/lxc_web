<script setup lang="ts">
import type { OnChainTrackingConfig } from '@valulu/api/track'
import type { FormInstance } from '@wot-ui/ui/components/wd-form/types'
import { api_customSave } from '@valulu/api/track'
import { CustomSignalType } from '@valulu/enums'
import CoinImage from '@/components/CoinImage'
import InputThousandth from '@/components/InputThousandth'
import { useWotToast } from '@/hooks/useWotMessage'
import { $t } from '@/utils'
import { legacyRulesToSchema } from '@/utils/wotFormSchema'
import { validateAlertMethod, validateAmount } from './validator'

const emits = defineEmits(['success'])

const toast = useWotToast()

const visible = ref(false)

const coinInfo = ref<any>(null)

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

const formRef = ref<FormInstance | null>(null)

const formData = ref(getDefaultFormData())

const maxAmountValue = computed({
  get: () => formData.value.maxAmount || '',
  set: val => {
    formData.value.maxAmount = val
  }
})

const schema = computed(() => legacyRulesToSchema({
  minAmount: [{ required: true, message: '', validator: validateAmount(formData) }],
  popUps: [{ required: true, message: '', validator: validateAlertMethod(formData) }]
}))

watch(
  () => [formData.value.popUps, formData.value.email],
  () => {
    nextTick(() => {
      formRef.value?.reset()
    })
  }
)

const originalEditData = ref<any>(null)

function handleReset() {
  if (originalEditData.value) {
    formData.value = JSON.parse(JSON.stringify(originalEditData.value))
  } else {
    const defaultData = getDefaultFormData()
    if (coinInfo.value) {
      defaultData.keyword = String(coinInfo.value.keyword || coinInfo.value.symbol)
      defaultData.symbol = coinInfo.value.symbol
      defaultData.icon = coinInfo.value.icon
    }
    formData.value = defaultData
  }
  formRef.value?.reset()
}

async function handleConfirm() {
  if (!formRef.value) return

  try {
    const { valid } = await formRef.value.validate()
    if (valid) {
      await api_customSave(formData.value)
      toast.success($t('monitor.saveSuccess'))
      emits('success')
      close()
    }
  } catch (error) {
    console.error('保存失败:', error)
  }
}

function resetForm() {
  formData.value = getDefaultFormData()
  coinInfo.value = null
  originalEditData.value = null
  formRef.value?.reset()
}

function edit(item: any) {
  // 这里和其他不�?使用 keyword，后面可能使�?vsTokenId
  coinInfo.value = {
    icon: item.icon,
    keyword: item.keyword,
    symbol: item.symbol
  }

  const editData = {
    id: item.id || null,
    type: CustomSignalType.COIN,
    keyword: coinInfo.value.keyword,
    symbol: coinInfo.value.symbol,
    icon: coinInfo.value.icon,
    address: '',
    keywords: [],
    addressKeywords: [],
    minAmount: item.minAmount || 1000000,
    maxAmount: item.maxAmount || '',
    popUps: item.popUps !== undefined ? item.popUps : true,
    email: item.email !== undefined ? item.email : false,
    status: true // 编辑时启�?
  }

  originalEditData.value = JSON.parse(JSON.stringify(editData))
  formData.value = JSON.parse(JSON.stringify(editData))

  nextTick(() => {
    formRef.value?.reset()
    visible.value = true
  })
}

function close() {
  visible.value = false
  nextTick(() => {
    resetForm()
  })
}

defineExpose({
  edit,
  close
})
</script>

<template>
  <view class="">
    <v-popup v-model="visible">
      <template #title>
        <view class="flex items-center gap-16rpx">
          <CoinImage :src="coinInfo?.icon" size="48rpx" />
          <text class="text-body-3b color-text-950">
            {{ coinInfo?.symbol }}
          </text>
        </view>
      </template>
      <view class="px-32rpx pb-32rpx">
        <view class="max-h-[70vh] overflow-y-auto">
          <wd-form ref="formRef" :model="formData" :schema="schema">
            <wd-form-item prop="minAmount" layout="vertical">
              <wd-cell layout="vertical" title="" required>
                <template #title>
                  <view class="text-body-3 color-text-950">
                    {{ $t('monitor.amount') }}
                  </view>
                </template>
                <view class="flex items-center gap-16rpx">
                  <!-- 最小金�? -->
                  <InputThousandth v-model="formData.minAmount" :placeholder="$t('monitor.minAmount') || ''">
                    <template #prefix>
                      <text>$&nbsp;</text>
                    </template>
                  </InputThousandth>
                  <text>-</text>
                  <!-- 最大金�? -->
                  <InputThousandth v-model="maxAmountValue" :placeholder="$t('monitor.maxAmount') || ''">
                    <template #prefix>
                      <text>$&nbsp;</text>
                    </template>
                  </InputThousandth>
                </view>
              </wd-cell>
            </wd-form-item>

            <!-- <wd-cell vertical title="" prop="popUps" required>
              <template #title>
                <view class="text-body-3 color-text-950">
                  {{ $t('monitor.alertMethod') }}
                </view>
              </template>
              <AlertMethodSelect v-model:popup="formData.popUps" v-model:email="formData.email" />
            </wd-cell> -->
          </wd-form>
        </view>

        <view class="mt-48rpx flex items-center gap-32rpx">
          <wd-button class="flex-1" block type="info" size="large" variant="plain" @click="handleReset">
            {{ $t('common.reset') }}
          </wd-button>
          <wd-button class="flex-1" block type="primary" size="large" @click="handleConfirm">
            {{ $t('common.confirm') }}
          </wd-button>
        </view>
      </view>
    </v-popup>
  </view>
</template>

<style lang="scss" scoped>
:deep(.wd-cell) {
  .wd-cell__title {
    flex: 1;
  }
}
</style>
