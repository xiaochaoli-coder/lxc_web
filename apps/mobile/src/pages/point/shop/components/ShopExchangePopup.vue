<script setup lang="ts">
import type { MallExchangeForm, MallExchangeResult } from '@valulu/api/mall'
import type { ShopExchangeDialogData } from '../shopUtils'
import { api_mallExchange, MallModuleType } from '@valulu/api/mall'
import dayjs from 'dayjs'
import { useWotToast } from '@/hooks/useWotMessage'
import { useUserStore } from '@/stores/user'
import { $t, parseI18nString } from '@/utils'
import { getMemberProductImage } from '../shopUtils'

interface Props {
  balance: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  success: [result: MallExchangeResult]
}>()

const userStore = useUserStore()
const toast = useWotToast()
const visible = ref(false)
const dialogData = ref<ShopExchangeDialogData | null>(null)
const confirmLoading = ref(false)

const memberProductImage = computed(() =>
  dialogData.value ? getMemberProductImage(dialogData.value.memberType) : ''
)

const confirmDisabled = computed(() => {
  if (!dialogData.value) return true
  return $b(props.balance).lt(dialogData.value.points)
})

function open(data: ShopExchangeDialogData) {
  dialogData.value = data
  visible.value = true
}

function close() {
  visible.value = false
}

function applyExchangeResult(result: MallExchangeResult) {
  if (!userStore.userInfo) return
  if (result.newExpiredTime) {
    userStore.userInfo.permissionExpired = dayjs(result.newExpiredTime).valueOf()
  }
}

function buildExchangeForm(data: ShopExchangeDialogData): MallExchangeForm | null {
  if (data.moduleType === MallModuleType.CUSTOM) {
    if (!data.hours) return null
    return {
      moduleType: MallModuleType.CUSTOM,
      memberType: data.memberType,
      hours: data.hours
    }
  }
  if (!data.productId) return null
  return {
    productId: data.productId,
    moduleType: data.moduleType
  }
}

async function handleConfirm() {
  if (!dialogData.value || confirmDisabled.value || confirmLoading.value) return
  const exchangeForm = buildExchangeForm(dialogData.value)
  if (!exchangeForm) return

  confirmLoading.value = true
  try {
    const result = await api_mallExchange(exchangeForm)
    applyExchangeResult(result)
    emit('success', result)
    toast.success($t('points.shopExchangeSuccess'))
    close()
  } catch (error) {
    console.error(error)
  } finally {
    confirmLoading.value = false
  }
}

defineExpose({ open, close })
</script>

<template>
  <wd-popup
    v-model="visible"
    position="bottom"
    custom-class="shop-exchange-popup"
    :safe-area-inset-bottom="true"
    closable
    @close="close"
  >
    <view v-if="dialogData" class="shop-exchange-popup__inner">
      <text class="text-body-1b color-text-950">
        {{ $t('points.shopRedeemDialogTitle') }}
      </text>
      <view class="shop-exchange-popup__product mt-32rpx">
        <image
          class="shop-exchange-popup__cover"
          :src="memberProductImage"
        />
        <view class="shop-exchange-popup__info">
          <text class="text-caption-1 color-text-950">
            {{ parseI18nString(dialogData.title) }}
          </text>
          <text class="mt-12rpx text-caption-1 color-text-brand-1">
            {{ $t('points.shopExchangePointsWithUnit', { n: dialogData.points }) }}
          </text>
        </view>
      </view>
      <wd-button
        class="mt-48rpx"
        type="primary"
        block
        :loading="confirmLoading"
        :disabled="confirmDisabled"
        @click="handleConfirm"
      >
        {{ $t('points.shopRedeemNow') }}
      </wd-button>
    </view>
  </wd-popup>
</template>

<style scoped lang="less">
.shop-exchange-popup {
  &__inner {
    padding: 32rpx;
  }

  &__product {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__cover {
    width: 206rpx;
    height: 120rpx;
    border-radius: 8rpx;
  }

  &__info {
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: end;
  }
}
</style>
