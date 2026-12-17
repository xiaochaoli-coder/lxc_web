<script setup lang="ts">
import type { OrderListRes } from '@valulu/api/order'
import { api_orderListPage } from '@valulu/api/order'
import { OrderStatus } from '@valulu/enums'
import { usePagination } from 'alova/client'
import OrderPopup from '@/components/Order/OrderPopup.vue'
import PayPopup from '@/components/Pay/PayPopup.vue'
import { open } from '@/utils/mobile'
import OrderPagination from './components/OrderPagination.vue'

definePage({
  layout: false
})

const tabOptions = computed(() => [
  { label: $t('user.all'), value: '' },
  { label: $t('vip.paying'), value: OrderStatus.PAYING },
  { label: $t('vip.paymentCompleted'), value: OrderStatus.COMPLETED },
  { label: $t('vip.closed'), value: OrderStatus.CLOSED }
])

const activeTab = ref(0)

const currentStatus = computed(() => {
  return tabOptions.value[activeTab.value]?.value ?? ''
})

const { loading, data, page, pageSize, total, reload } = usePagination(
  (page, pageSize) =>
    api_orderListPage({
      page,
      pageSize,
      order: [{ column: '', asc: true }],
      status: currentStatus.value
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    data: (response: any) => response.list || []
  }
)

watch(currentStatus, reload)

const orderPopupVisible = ref(false)
const productId = ref<string>('')

function handleReorder(item: OrderListRes) {
  productId.value = item.productId
  orderPopupVisible.value = true
}

const payPopupVisible = ref(false)
const orderCode = ref<string>('')

function handleOrderCreated(code: string) {
  payPopupVisible.value = false
  orderCode.value = code
  nextTick(() => {
    payPopupVisible.value = true
  })
}

function handlePay(item: OrderListRes) {
  orderCode.value = item.orderCode
  payPopupVisible.value = true
}

function handleContactService(_item?: OrderListRes) {
  open('https://t.me/valuescanCN')
}
</script>

<template>
  <uni-layout name="default">
    <template #title>
      {{ $t('vip.orderCenter') }}
    </template>

    <view class="order-page">
      <wd-tabs v-model="activeTab" custom-class="tabs" animated slidable="always" swipeable>
        <wd-tab v-for="(item, index) in tabOptions" :key="item.value" :name="index" :title="item.label">
          <OrderPagination
            v-model:page="page"
            v-model:page-size="pageSize"
            :total="total"
            :data="data"
            :loading="loading"
            @reload="reload"
            @pay="handlePay"
            @reorder="handleReorder"
            @contact-service="handleContactService"
          />
        </wd-tab>
      </wd-tabs>

      <OrderPopup v-if="productId" v-model="orderPopupVisible" :product-id="productId" @order-created="handleOrderCreated" />
      <PayPopup v-model="payPopupVisible" :order-code="orderCode" />
    </view>
  </uni-layout>
</template>

<style scoped lang="less">
.order-page {
  height: 100%;

  .tabs {
    position: fixed;
    top: calc(128rpx + var(--status-bar-height));
    right: 0;
    bottom: 0;
    left: 0;

    :deep(.wd-tabs__container) {
      height: calc(100% - var(--tabs-nav-height));
    }

    :deep(.wd-tab__body) {
      height: 100%;
    }
  }
}
</style>
