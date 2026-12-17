<script setup lang="ts">
import type { OnChainTrackingConfig } from '@valulu/api/track'
import type { FormInstance } from '@wot-ui/ui/components/wd-form/types'
import { api_customSave } from '@valulu/api/track'
import { CustomSignalType } from '@valulu/enums'
import CoinSearchPopup from '@/components/CoinSearchPopup'
import InputThousandth from '@/components/InputThousandth'
import { useWotToast } from '@/hooks/useWotMessage'
import { $t } from '@/utils'
import { legacyRulesToSchema } from '@/utils/wotFormSchema'
import { validateAddress, validateAlertMethod, validateAmount, validateCoins } from './validator'

const emits = defineEmits(['success'])

const toast = useWotToast()

const visible = ref(false)

// 多币种选择（地址类型�?
const coinList = ref<any[]>([])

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

const formRef = ref<FormInstance | null>(null)

const formData = ref(getDefaultFormData())

const maxAmountValue = computed({
  get: () => formData.value.maxAmount || '',
  set: val => {
    formData.value.maxAmount = val
  }
})

const schema = computed(() => legacyRulesToSchema({
  address: [{ required: true, message: '', validator: validateAddress() }],
  keywords: [{ required: true, message: '', validator: validateCoins(formData) }],
  minAmount: [{ required: true, message: '', validator: validateAmount(formData) }],
  popUps: [{ required: true, message: '', validator: validateAlertMethod(formData) }]
}))

function handleCoinChange(items: any[] | any) {
  const itemsArray = Array.isArray(items) ? items : [items]

  // 这里和其他不�?优先使用 keyword，如�?keyword 不存在，则使�?vsTokenId
  formData.value.keywords = itemsArray.map(v => v.keyword || v.vsTokenId)
  formData.value.addressKeywords = itemsArray.map(v => ({
    keyword: v.keyword || v.vsTokenId,
    symbol: v.symbol,
    icon: v.icon
  }))

  if (visible.value) {
    nextTick(() => {
      formRef.value?.validate(['keywords'])
    })
  }
}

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

    // 恢复币种列表
    if (originalEditData.value.addressKeywords && originalEditData.value.addressKeywords.length > 0) {
      coinList.value = originalEditData.value.addressKeywords.map((value: any) => ({
        icon: value.icon,
        vsTokenId: value.keyword,
        symbol: value.symbol
      }))
    } else {
      coinList.value = []
    }
  } else {
    const defaultData = getDefaultFormData()
    if (formData.value.address) {
      defaultData.address = formData.value.address
    }
    if (coinList.value.length > 0) {
      defaultData.keywords = coinList.value.map(v => v.vsTokenId)
      defaultData.addressKeywords = coinList.value.map(v => ({
        keyword: v.vsTokenId,
        symbol: v.symbol,
        icon: v.icon
      }))
    }
    formData.value = defaultData
  }
  formRef.value?.reset()
}

// const router = useRouter()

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
  coinList.value = []
  originalEditData.value = null
  formRef.value?.reset()
}

function open() {
  resetForm()
  visible.value = true
}

function edit(item: any) {
  const editData = {
    id: item.id || null,
    type: CustomSignalType.ADDRESS,
    keyword: item.keyword || '',
    symbol: item.symbol || '',
    icon: item.icon || '',
    address: item.address || '',
    keywords: item.keywords || [],
    addressKeywords: item.addressKeywords || [],
    minAmount: item.minAmount || 1000000,
    maxAmount: item.maxAmount || '',
    popUps: item.popUps !== undefined ? item.popUps : true,
    email: item.email !== undefined ? item.email : false,
    status: true // 编辑时启�?
  }

  originalEditData.value = JSON.parse(JSON.stringify(editData))
  formData.value = JSON.parse(JSON.stringify(editData))

  if (item.addressKeywords && item.addressKeywords.length > 0) {
    coinList.value = item.addressKeywords.map((value: any) => ({
      icon: value.icon,
      vsTokenId: value.keyword,
      symbol: value.symbol
    }))
  } else {
    coinList.value = []
  }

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
  open,
  edit,
  close
})
</script>

<template>
  <view class="">
    <v-popup v-model="visible">
      <template #title>
        {{ $t('monitor.largeAddressTransfer') }}
      </template>
      <view class="px-32rpx pb-32rpx">
        <view class="max-h-[70vh] overflow-y-auto">
          <wd-form ref="formRef" :model="formData" :schema="schema">
            <!-- 地址输入 -->
            <wd-form-item prop="address" layout="vertical">
              <wd-cell layout="vertical" title="" required>
                <template #title>
                  <view class="text-body-3 color-text-950">
                    {{ $t('monitor.inputAddress') }}
                  </view>
                </template>
                <wd-input v-model="formData.address" :placeholder="$t('monitor.inputAddress')" clearable />
              </wd-cell>
            </wd-form-item>

            <!-- 币种选择 -->
            <wd-form-item prop="keywords" layout="vertical">
              <wd-cell layout="vertical" title="" required>
                <template #title>
                  <view class="text-body-3 color-text-950">
                    {{ $t('monitor.selectToken') }}
                  </view>
                </template>
                <!-- 选择代币 -->
                <CoinSearchPopup v-model="coinList" multiple @change="handleCoinChange" />
              </wd-cell>
            </wd-form-item>

            <wd-form-item prop="minAmount" layout="vertical">
              <wd-cell layout="vertical" title="" required>
                <template #title>
                  <view class="text-body-3 color-text-950">
                    {{ $t('monitor.amount') }}
                  </view>
                </template>
                <view class="flex items-center gap-16rpx">
                  <!-- 最小金�? -->
                  <InputThousandth v-model="formData.minAmount" :placeholder="$t('monitor.pleaseInputMinAmount') || ''">
                    <template #prefix>
                      <text>$&nbsp;</text>
                    </template>
                  </InputThousandth>
                  <text>-</text>
                  <!-- 最大金�? -->
                  <InputThousandth v-model="maxAmountValue" :placeholder="$t('monitor.pleaseInputMaxAmount') || ''">
                    <template #prefix>
                      <text>$&nbsp;</text>
                    </template>
                  </InputThousandth>
                </view>
              </wd-cell>
            </wd-form-item>

            <!-- 预警方式 -->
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
