<script setup lang="ts">
import type { MallExchangeForm, MallExchangeResult } from '@valulu/api/mall'
import type { ShopExchangeDialogData } from './shopUtils'
import { api_mallExchange, MallModuleType } from '@valulu/api/mall'
import dayjs from 'dayjs'
import { MessagePlugin } from 'tdesign-vue-next'
import { useUserStore } from '@/stores/user'
import { parseI18nString } from '@/utils'
import {
  formatExchangeDurationLabel,
  getExchangeExpireTimePreviewForMember,
  getMemberProductImage
} from './shopUtils'

interface Props {
  balance: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  success: [result: MallExchangeResult]
}>()

const userStore = useUserStore()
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

const durationLabel = computed(() => {
  if (!dialogData.value) return '--'
  const { exchangeHours, displayUnit } = dialogData.value
  return formatExchangeDurationLabel(exchangeHours, displayUnit)
})

const expireTimeLabel = computed(() => {
  if (!dialogData.value) return '--'
  const { exchangeHours, displayUnit, memberType } = dialogData.value
  return getExchangeExpireTimePreviewForMember(
    exchangeHours,
    displayUnit,
    memberType,
    userStore.userInfo?.permissionType,
    userStore.userInfo?.permissionExpired
  )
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
  if (!dialogData.value || confirmDisabled.value) return

  const exchangeForm = buildExchangeForm(dialogData.value)
  if (!exchangeForm) return

  confirmLoading.value = true
  try {
    const result = await api_mallExchange(exchangeForm)
    applyExchangeResult(result)
    emit('success', result)
    MessagePlugin.success($t('points.shopExchangeSuccess')).then()
    close()
  } catch (error) {
    console.error(error)
  } finally {
    confirmLoading.value = false
  }
}

defineExpose({
  open,
  close
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('points.shopExchangeTitle')"
    width="420"
    placement="center"
    destroy-on-close
    :close-on-overlay-click="true"
  >
    <div v-if="dialogData" class="exchange-dialog">
      <div class="text-body-3b color-text-950">
        {{ parseI18nString(dialogData.title) }}
      </div>

      <div class="exchange-dialog__preview">
        <img
          class="exchange-dialog__cover"
          :src="memberProductImage"
          alt=""
        >
        <div class="exchange-dialog__info">
          <div class="exchange-dialog__info-row">
            <span class="text-caption-1 color-text-500">{{ $t('points.shopExchangeDuration') }}</span>
            <span class="text-caption-1 color-text-950">{{ durationLabel }}</span>
          </div>
          <div class="exchange-dialog__info-row">
            <span class="text-caption-1 color-text-500">{{ $t('points.shopExchangePointsRequired') }}</span>
            <span class="text-caption-1 color-text-950">{{ $t('points.shopExchangePointsWithUnit', { n: dialogData.points }) }}</span>
          </div>
          <div class="exchange-dialog__info-row">
            <span class="text-caption-1 color-text-500">{{ $t('points.shopExchangeExpire') }}</span>
            <span class="text-caption-1 color-text-950">{{ expireTimeLabel }}</span>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <t-button theme="default" variant="outline" @click="close">
        {{ $t('points.shopCancel') }}
      </t-button>
      <t-button
        theme="primary"
        :loading="confirmLoading"
        :disabled="confirmDisabled"
        @click="handleConfirm"
      >
        {{ $t('points.shopConfirm') }}
      </t-button>
    </template>
  </t-dialog>
</template>

<style scoped lang="less">
.exchange-dialog {
  &__preview {
    display: flex;
    gap: 8px;
    margin-top: 8px;
  }

  &__cover {
    flex-shrink: 0;
    width: 137px;
    height: 80px;
    object-fit: cover;
  }

  &__info {
    display: flex;
    flex: 1;
    flex-direction: column;
    justify-content: center;
    gap: 8px;
    min-width: 0;
  }

  &__info-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }
}
</style>
