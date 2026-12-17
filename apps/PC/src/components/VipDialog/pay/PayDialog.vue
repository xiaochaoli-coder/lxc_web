<script setup lang="ts">
import { api_getOrderStatus, api_orderCancelReason } from '@valulu/api/order'
import { OrderStatus } from '@valulu/enums'
import { $t } from '@/utils'
import DialogContainer from '../DialogContainer.vue'
import PayContent from './PayContent.vue'

const props = defineProps<{
  orderCode: string
  payType?: string
  jumpCheck?: boolean
}>()

const emit = defineEmits(['open', 'close'])
const cancelPay = ref(false)

const dialogTitle = computed(() =>
  cancelPay.value ? $t('vip.payUnfinishedTitle') : $t('vip.paymentDetails')
)

async function handleCloseCheck() {
  if (props.jumpCheck) {
    emit('close')
    return
  }
  const status = await api_getOrderStatus(props.orderCode)
  if (status === OrderStatus.COMPLETED)
    return
  cancelPay.value = true
}

async function handleSelectCancelPayReason(reason?: string, reasonText?: string) {
  emit('close')
  if (!reason)
    return
  try {
    await api_orderCancelReason({
      orderCode: props.orderCode,
      reason,
      reasonText
    })
  } catch (error) {
    console.error('select cancel reason fail', error)
  }
}
</script>

<template>
  <DialogContainer
    :title="dialogTitle"
    :show-close="!cancelPay"
    :show-footer="!cancelPay"
    :close-need-check="true"
    @open="emit('open')"
    @close="emit('close')"
    @close-check="handleCloseCheck"
  >
    <PayContent
      :order-code="orderCode"
      :cancel-pay="cancelPay"
      :pay-type="payType"
      @close="handleSelectCancelPayReason"
    />
  </DialogContainer>
</template>
