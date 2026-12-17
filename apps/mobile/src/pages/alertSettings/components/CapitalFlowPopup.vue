<script setup lang="ts">
import type { AlertCapitalConfig } from '@valulu/api/monitor'
import type { FormInstance } from '@wot-ui/ui/components/wd-form/types'
import { api_saveCapitalFlowAlert } from '@valulu/api/monitor'
import { api_getTradePageTime } from '@valulu/api/trade'
import { CapitalFlow } from '@valulu/enums'
import InputThousandth from '@/components/InputThousandth'
import SelectPopup from '@/components/SelectPopup'
import TipsModal from '@/components/TipsModal/index.vue'
import { useAppStore } from '@/stores/app'
import { $t, formatTime } from '@/utils'
import { legacyRulesToSchema } from '@/utils/wotFormSchema'
import { validateAlertMethod, validateCoin, validateGainsDecline, validateInflow, validateTimes, validateVolume } from './validator'

const props = defineProps<{
  type: 'INFLOW' | 'VOLUME'
}>()

const emits = defineEmits(['success'])

const capitalFlowTypeOptions = [
  { label: $t('monitor.spotCapital'), value: CapitalFlow.SPOT_AGGREGATION },
  { label: $t('monitor.futuresCapital'), value: CapitalFlow.FUTURES_AGGREGATION }
]

const appStore = useAppStore()

const visible = ref(false)

const coinInfo = ref<any>(null)

const validatorMap = {
  INFLOW: validateInflow,
  VOLUME: validateVolume
}

const timeOptions = ref<Array<string>>([])

async function getTradePageTime() {
  try {
    timeOptions.value = await api_getTradePageTime(CapitalFlow.SPOT_AGGREGATION)
  } catch (err) {
    console.error(err)
  }
}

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

const formRef = ref<FormInstance | null>(null)

const formData = ref(getDefaultFormData())

const schema = computed(() => legacyRulesToSchema({
  vsTokenId: [{ required: true, message: $t('monitor.pleaseSelectToken'), validator: validateCoin(formData) }],
  tradeType: [{ required: true, message: $t('monitor.pleaseSelectType') }],
  times: [{ required: true, message: $t('monitor.pleaseSelectAtLeast4Periods'), validator: validateTimes(formData) }],
  threshold: [{ required: true, message: $t(i18nKeys.value.pleaseInputMax), validator: validatorMap[props.type]() }],
  gains: [{ required: false, message: '', validator: validateGainsDecline(formData) }],
  popUps: [{ required: true, message: $t('monitor.pleaseSelectAtLeastOneMethod'), validator: validateAlertMethod(formData) }]
}))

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
      vsTokenId: item.vsTokenId || item.symbol,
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

  if (visible.value) {
    nextTick(() => {
      formRef.value?.validate(['vsTokenId'])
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
  } else {
    formData.value = getDefaultFormData()
    Object.assign(formData.value, {
      vsTokenId: coinInfo.value?.vsTokenId || coinInfo.value?.symbol,
      symbol: coinInfo.value?.symbol,
      icon: coinInfo.value?.icon
    })
  }
  formRef.value?.reset()
}

const toast = useToast()

const router = useRouter()

async function handleConfirm() {
  if (!formRef.value) return

  try {
    const { valid } = await formRef.value.validate()
    if (valid) {
      await api_saveCapitalFlowAlert(formData.value)
      toast.success($t('monitor.saveSuccess'))
      emits('success', props.type)
      close()
    }
  } catch (error) {
    console.error('????:', error)
  }
}

function resetForm() {
  formData.value = getDefaultFormData()
  coinInfo.value = null
  originalEditData.value = null
  formRef.value?.reset()
}

function open() {
  resetForm()
  getTradePageTime()
  visible.value = true
}

function edit(item: any) {
  const editData = {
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
    status: true // ??????
  }

  originalEditData.value = JSON.parse(JSON.stringify(editData))
  formData.value = JSON.parse(JSON.stringify(editData))

  coinInfo.value = {
    icon: item.icon,
    vsTokenId: item.vsTokenId || item.symbol,
    symbol: item.symbol,
    price: item.price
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

const tipsModalVisible = ref(false)

function handleThresholdTips() {
  tipsModalVisible.value = true
}

onMounted(() => {
  getTradePageTime()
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
        {{ type === 'INFLOW' ? $t('monitor.capitalFlowAlert') : $t('monitor.volumeAlert') }}
      </template>

      <view class="px-32rpx pb-32rpx">
        <view class="max-h-[70vh] overflow-y-auto">
          <wd-form ref="formRef" :model="formData" :schema="schema">
            <!-- ?????? -->
            <wd-form-item prop="tradeType" layout="vertical">
              <wd-cell layout="vertical" title="" required>
                <template #title>
                  <view class="text-body-3 color-text-950">
                    {{ $t('monitor.type') }}
                  </view>
                </template>
                <SelectPopup v-model="formData.tradeType" :options="capitalFlowTypeOptions" :title="$t('monitor.type')" :z-index="202">
                  <template #activator="{ props, option }">
                    <view v-bind="props" class="SelectPopupActivator">
                      <text class="text-body-3 color-text-950">
                        {{ option?.label || $t('monitor.pleaseSelectType') }}
                      </text>
                      <v-svg-icon icon="TaillessLineArrowRight1" size="32rpx" />
                    </view>
                  </template>
                </SelectPopup>
              </wd-cell>
            </wd-form-item>

            <!-- ?????? -->
            <wd-form-item prop="times" layout="vertical">
              <wd-cell layout="vertical" title="" required>
                <template #title>
                  <view class="text-body-3 color-text-950">
                    {{ $t('monitor.timePeriod') }}
                  </view>
                </template>
                <v-time-select-popup v-model="formData.times" :options="timeOptions" multiple class="w-full">
                  <template #activator="{ props: popupProps, option }">
                    <view class="flex items-center justify-between gap-4rpx p-12rpx border border-solid border-border-200" v-bind="popupProps">
                      <view class="flex items-center gap-16rpx min-h-44rpx">
                        <text v-if="option && Array.isArray(option) && option.length > 0" class="text-caption-1b color-text-950">
                          {{ formData.times.map(item => formatTime(item)).join(',') }}
                        </text>
                        <text v-else class="text-caption-1b color-text-300">
                          {{ $t('common.select') }}
                        </text>
                      </view>
                      <view class="flex items-center gap-16rpx">
                        <v-svg-icon icon="TaillessLineArrowDown1" size="32rpx" :color="appStore.semanticColor.icon['300']" />
                      </view>
                    </view>
                  </template>
                </v-time-select-popup>
              </wd-cell>
            </wd-form-item>

            <!-- ??????????? -->
            <wd-form-item prop="threshold" layout="vertical">
              <wd-cell layout="vertical" title="" required>
                <template #title>
                  <view class="flex items-center justify-between gap-8rpx">
                    <text class="text-body-3 color-text-950">
                      {{ $t(i18nKeys.maxLabel) }}
                    </text>
                    <v-svg-icon icon="WarningCircle" size="32rpx" :color="appStore.semanticColor.icon['500']" @click="handleThresholdTips" />
                  </view>
                </template>
                <InputThousandth v-model="formData.threshold" :placeholder="$t(i18nKeys.pleaseInputMax)">
                  <template #prefix>
                    <text>$&nbsp;</text>
                  </template>
                </InputThousandth>
              <!-- <view class="tip-box">
                <text class="text-caption-1 color-text-500">
                  {{ $t(i18nKeys.maxHigher) }}
                </text>
              </view> -->
              </wd-cell>
            </wd-form-item>

            <!-- ??/???????? -->
            <wd-form-item prop="gains" layout="vertical">
              <wd-cell layout="vertical" title="" required>
                <template #title>
                  <view class="text-body-3 color-text-950">
                    {{ $t(i18nKeys.maxChange) }}
                  </view>
                </template>
                <view class="flex flex-col gap-20rpx">
                  <wd-input v-model="formData.gains" type="number" :placeholder="$t('monitor.placeholderGainBreak')" class="flex-1">
                    <template #suffix>
                      <text>%</text>
                    </template>
                  </wd-input>
                  <wd-input v-model="formData.decline" type="number" :placeholder="$t('monitor.placeholderDeclineBreak')" class="flex-1">
                    <template #suffix>
                      <text>%</text>
                    </template>
                  </wd-input>
                </view>
              </wd-cell>
            </wd-form-item>

            <!-- ???? -->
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

      <wd-toast />
      <wd-dialog />
      <TipsModal v-model="tipsModalVisible" :content="$t(i18nKeys.maxHigher)" />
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

:deep(.wd-cell) {
  .wd-cell__title {
    flex: 1;
  }
}
</style>
