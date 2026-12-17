<script setup lang="tsx">
import type { FormInstance } from '@wot-ui/ui/components/wd-form/types'
import { api_savePriceAlert } from '@valulu/api/monitor'
import { AlertType, IntervalType } from '@valulu/enums'
import locales from '@valulu/locale'
import CoinImage from '@/components/CoinImage'
import InputThousandth from '@/components/InputThousandth'
import SelectPopup from '@/components/SelectPopup'
import { useWotToast } from '@/hooks/useWotMessage'
import { useAppStore } from '@/stores/app'
import { $b, $t, formatThousandth } from '@/utils'
import { legacyRulesToSchema } from '@/utils/wotFormSchema'
import { intervalOptions, tradeTypeMap, tradeTypeOptions } from './messageConfig'
import { validateAlertMethod, validateChange, validateCoin, validateFixedPrice, validateInterval, validateThresholdPrice } from './validator'

const emits = defineEmits(['success'])

const toast = useWotToast()

const visible = ref(false)

const coinInfo = ref<any>(null)

function getDefaultFormData() {
  return {
    id: '',
    vsTokenId: '',
    symbol: '',
    icon: '',
    timeType: AlertType.GAINS_FIXED,
    fixed: '',
    change: '',
    threshold: '',
    popUps: true,
    email: false,
    status: true,
    interval: IntervalType.MINUTE_5
  }
}

const formRef = ref<FormInstance | null>(null)

const formData = ref(getDefaultFormData())

const isGainsType = computed(() => {
  return formData.value.timeType?.includes('GAINS') || false
})

const isFixedPriceType = computed(() => {
  return formData.value.timeType === AlertType.GAINS_FIXED || formData.value.timeType === AlertType.DECLINE_FIXED
})

const schema = computed(() => {
  const rules: Record<string, Array<{ required?: boolean, message?: string, validator?: any }>> = {
    vsTokenId: [{ required: true, message: $t('monitor.pleaseSelectToken'), validator: validateCoin(formData) }],
    timeType: [{ required: true, message: $t('monitor.pleaseSelectAlertType') }],
    interval: [{ required: true, message: $t('monitor.pleaseSelectAlertInterval'), validator: validateInterval() }],
    popUps: [{ required: true, message: $t('monitor.pleaseSelectAtLeastOneMethod'), validator: validateAlertMethod(formData) }]
  }

  // v2 schema 会校验所有字段；隐藏中的涨跌幅/固定价不能同时 required
  if (isFixedPriceType.value) {
    rules.fixed = [{ required: true, message: $t('monitor.inputTriggerPrice'), validator: validateFixedPrice() }]
  } else {
    rules.change = [
      {
        required: true,
        message: isGainsType.value ? $t('monitor.inputGainRange') : $t('monitor.inputDeclineRange'),
        validator: validateChange(formData)
      }
    ]
    rules.threshold = [{ required: false, message: '', validator: validateThresholdPrice() }]
  }

  return legacyRulesToSchema(rules)
})

const isEditMode = ref(false)

watch(
  () => coinInfo.value,
  newVal => {
    if (newVal) {
      Object.assign(formData.value, {
        vsTokenId: newVal.vsTokenId || newVal.symbol,
        symbol: newVal.symbol,
        icon: newVal.icon
      })
    } else {
      Object.assign(formData.value, {
        vsTokenId: '',
        symbol: '',
        icon: ''
      })
    }

    if (visible.value) {
      nextTick(() => {
        formRef.value?.validate(['vsTokenId'])
      })
    }
  }
)

watch(
  () => formData.value.timeType,
  (newVal, oldVal) => {
    if (!isEditMode.value && oldVal) {
      formData.value.fixed = ''
      formData.value.change = ''
      formData.value.threshold = ''

      nextTick(() => {
        formRef.value?.reset()
      })
    }
  }
)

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
  isEditMode.value = true

  // 原地写入，保持 wd-form 的 model 引用稳定（v2 更依赖同一对象）
  if (originalEditData.value) {
    Object.assign(formData.value, originalEditData.value)
  } else {
    Object.assign(formData.value, {
      ...getDefaultFormData(),
      vsTokenId: coinInfo.value?.vsTokenId || coinInfo.value?.symbol || '',
      symbol: coinInfo.value?.symbol || '',
      icon: coinInfo.value?.icon || ''
    })
  }

  nextTick(() => {
    formRef.value?.reset()
    isEditMode.value = false
  })
}

const router = useRouter()

async function handleConfirm() {
  if (!formRef.value) return

  try {
    // wot-ui v2：validate 返回 { valid, errors }，不再是 boolean
    const { valid } = await formRef.value.validate()
    if (!valid) return
    await api_savePriceAlert(formData.value)
    toast.success($t('monitor.saveSuccess'))
    emits('success')
    close()
  } catch (error) {
    console.error('保存失败:', error)
  }
}

function resetForm() {
  Object.assign(formData.value, getDefaultFormData())
  coinInfo.value = null
  originalEditData.value = null
  isEditMode.value = false
  formRef.value?.reset()
}

function open() {
  resetForm()
  visible.value = true
}

function edit(item: any) {
  isEditMode.value = true

  const editData = {
    id: item.id,
    vsTokenId: item.vsTokenId,
    symbol: item.symbol,
    icon: item.icon,
    timeType: item.timeType || AlertType.GAINS_FIXED,
    fixed: item.fixed || '',
    change: item.change || '',
    threshold: item.threshold || '',
    popUps: item.popUps ?? true,
    email: item.email ?? false,
    status: true,
    interval: item.interval || IntervalType.MINUTE_5
  }

  originalEditData.value = { ...editData }

  coinInfo.value = {
    icon: item.icon,
    vsTokenId: item.vsTokenId,
    symbol: item.symbol,
    price: item.price
  }

  Object.assign(formData.value, editData)

  visible.value = true

  nextTick(() => {
    isEditMode.value = false
  })
}

function close() {
  visible.value = false
  nextTick(() => {
    resetForm()
  })
}

const appStore = useAppStore()

const locale = computed(() => appStore.locale as keyof typeof locales)

const fixedTipMessage = computed(() => {
  const isRise = formData.value.timeType === AlertType.GAINS_FIXED
  const state = isRise ? $t('monitor.riseBreakthrough') : $t('monitor.fallBreakthrough')
  const fixedPrice
    = formData.value.fixed === null || formData.value.fixed === '' ? $t('monitor.triggerPriceTip') : `$${formatThousandth(formData.value.fixed)}`

  const template = locales[locale.value].monitor.priceTip
  return template
    .replace(/{state}/g, state)
    .replace(/{fixed}/g, `<span class="color-state-success-500">${fixedPrice}</span>`)
    .replace(/{change}/g, `<span class="color-state-success-500">${fixedPrice}</span>`)
})

const thresholdTipMessage = computed(() => {
  const timeTypeText = tradeTypeMap.value.get(formData.value.timeType)?.replace(/(涨幅|跌幅)/g, '') || ''
  const changeType = formData.value.timeType?.includes('GAINS') ? $t('monitor.gainRange') : $t('monitor.declineRange')
  const changeValue = formData.value.change === null || formData.value.change === '' ? $t('monitor.specificValueTip') : `${formData.value.change}%`
  const thresholdValue
    = formData.value.threshold === null || formData.value.threshold === ''
      ? $t('monitor.specificValueTip')
      : `$${formatThousandth(formData.value.threshold)}`

  const template = locales[locale.value].monitor.gainDeclineRangeTip
  return template
    .replace(/{timeType}/g, `<span class="color-state-success-500">${timeTypeText}</span>`)
    .replace(/{changeType}/g, changeType)
    .replace(/{change}/g, `<span class="color-state-success-500">${changeValue}</span>`)
    .replace(/{threshold}/g, `<span class="color-state-success-500">${thresholdValue}</span>`)
})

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
        <view class="flex items-center gap-16rpx">
          <CoinImage :src="coinInfo?.icon" size="48rpx" />
          <text class="text-body-3b color-text-950">
            {{ coinInfo?.symbol }}
          </text>
        </view>
      </template>
      <view class="px-32rpx pb-32rpx">
        <view class="max-h-[70vh] overflow-y-auto">
          <view class="text-body-1b color-state-success-500">
            ${{ $b(coinInfo?.price).toPrice() }}
          </view>

          <!-- v2：model 需传普通对象；formData 为 ref 时模板已自动解包 -->
          <wd-form ref="formRef" :model="formData" :schema="schema">
            <!-- 预警类型选择 -->
            <wd-form-item prop="timeType" layout="vertical">
              <wd-cell layout="vertical" title="" required>
                <template #title>
                  <view class="text-body-3 color-text-950">
                    {{ $t('monitor.alertType') }}
                  </view>
                </template>
                <SelectPopup v-model="formData.timeType" :options="tradeTypeOptions" :title="$t('monitor.alertType')" :z-index="202">
                  <template #activator="{ props, option }">
                    <view v-bind="props" class="SelectPopupActivator">
                      <text class="text-body-3 color-text-950">
                        {{ option?.label || $t('monitor.pleaseSelectAlertType') }}
                      </text>
                      <v-svg-icon icon="TaillessLineArrowRight1" size="32rpx" />
                    </view>
                  </template>
                </SelectPopup>
              </wd-cell>
            </wd-form-item>

            <!-- 固定价格预警 -->
            <template v-if="isFixedPriceType">
              <wd-form-item prop="fixed" layout="vertical">
                <wd-cell layout="vertical" title="" required>
                  <template #title>
                    <view class="text-body-3 color-text-950">
                      {{ $t('monitor.triggerPrice') }}
                    </view>
                  </template>
                  <InputThousandth v-model="formData.fixed" :placeholder="$t('monitor.inputTriggerPrice')">
                    <template #prefix>
                      <text>$&nbsp;</text>
                    </template>
                  </InputThousandth>
                  <view class="tip-box">
                    <rich-text class="text-body-4 color-text-600" :nodes="fixedTipMessage" />
                  </view>
                </wd-cell>
              </wd-form-item>
            </template>

            <!-- 波动预警 -->
            <template v-else>
              <wd-form-item prop="change" layout="vertical">
                <wd-cell layout="vertical" title="" required>
                  <template #title>
                    <view class="text-body-3 color-text-950">
                      {{ isGainsType ? $t('monitor.gainRange') : $t('monitor.declineRange') }}
                    </view>
                  </template>
                  <wd-input
                    v-model="formData.change"
                    type="number"
                    :placeholder="isGainsType ? $t('monitor.inputGainRange') : $t('monitor.inputDeclineRange')"
                  >
                    <template #suffix>
                      <text>%</text>
                    </template>
                  </wd-input>
                </wd-cell>
              </wd-form-item>

              <wd-form-item prop="threshold" layout="vertical">
                <wd-cell layout="vertical" title="">
                  <template #title>
                    <view class="text-body-3 color-text-950">
                      {{ $t('monitor.activatePrice') }}
                    </view>
                  </template>
                  <InputThousandth v-model="formData.threshold" :placeholder="$t('monitor.activatePriceDefault')">
                    <template #prefix>
                      <text>$&nbsp;</text>
                    </template>
                  </InputThousandth>
                  <view class="tip-box">
                    <rich-text class="text-body-4 color-text-600" :nodes="thresholdTipMessage" />
                  </view>
                </wd-cell>
              </wd-form-item>
            </template>

            <!-- 预警间隔 -->
            <wd-form-item prop="interval" layout="vertical">
              <wd-cell layout="vertical" title="" required>
                <template #title>
                  <view class="text-body-3 color-text-950">
                    {{ $t('monitor.alertInterval') }}
                  </view>
                </template>
                <SelectPopup v-model="formData.interval" :options="intervalOptions" :title="$t('monitor.alertInterval')" :z-index="202">
                  <template #activator="{ props, option }">
                    <view v-bind="props" class="SelectPopupActivator">
                      <text class="text-body-3 color-text-950">
                        {{ option?.label || $t('monitor.pleaseSelectAlertInterval') }}
                      </text>
                      <v-svg-icon icon="TaillessLineArrowRight1" size="32rpx" />
                    </view>
                  </template>
                </SelectPopup>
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
.SelectPopupActivator {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12rpx;
  border: 1px solid var(--v-border-200);
}

.tip-box {
  margin-top: 8rpx;
  padding: 12rpx 20rpx;
  background: var(--v-bg-50);
}
</style>
