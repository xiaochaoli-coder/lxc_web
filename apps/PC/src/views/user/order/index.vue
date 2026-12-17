<script setup lang="ts">
import type { OrderListRes } from '@valulu/api/order'
import { api_orderListPage } from '@valulu/api/order'
import { DurationType, OrderStatus, PermissionType } from '@valulu/enums'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import Empty from '@/components/Empty'
import Tabs from '@/components/Tabs'
import { $payDialog, $vipSelectDialog } from '@/components/VipDialog'

interface ActionButton {
  label: string
  variant?: 'base' | 'outline'
  handler: (item: OrderListRes) => void
}

const tabOptions = computed(() => [
  { label: $t('user.all'), value: '' },
  { label: $t('vip.paying'), value: OrderStatus.PAYING },
  { label: $t('vip.paymentCompleted'), value: OrderStatus.COMPLETED },
  { label: $t('vip.closed'), value: OrderStatus.CLOSED }
])

const activeTab = ref('')

const { loading, data, page, pageSize, total, reload } = usePagination(
  (page, pageSize) =>
    api_orderListPage({
      page,
      pageSize,
      order: [{ column: '', asc: true }],
      status: activeTab.value
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    data: (response: any) => response.list || []
  }
)

watch(activeTab, reload)

const STATUS_CONFIG = {
  [OrderStatus.PAYING]: { text: () => $t('vip.paying'), colorClass: 'status-paying' },
  [OrderStatus.COMPLETED]: { text: () => $t('vip.paymentCompleted'), colorClass: 'status-completed' },
  [OrderStatus.CLOSED]: { text: () => $t('vip.closed'), colorClass: 'status-closed' }
} as const

const PRODUCT_NAMES = {
  [DurationType.MONTH]: () => $t('vip.monthlyMembership'),
  [DurationType.QUARTER]: () => $t('vip.quarterlyMembership'),
  [DurationType.YEAR]: () => $t('vip.yearlyMembership')
} as const

function getStatusText(status: number): string {
  return STATUS_CONFIG[status as keyof typeof STATUS_CONFIG]?.text() || '--'
}

function getStatusColorClass(status: number): string {
  return STATUS_CONFIG[status as keyof typeof STATUS_CONFIG]?.colorClass || ''
}
function getProductName(durationType: DurationType, permissionType?: PermissionType): string {
  if (permissionType !== undefined) {
    const levelName = permissionType === PermissionType.BASIC ? $t('vip.basicMember') : permissionType === PermissionType.PRO ? $t('vip.proMember') : ''
    const durationName = PRODUCT_NAMES[durationType as keyof typeof PRODUCT_NAMES]?.()
    return levelName && durationName ? `${levelName}-${durationName}` : durationName || '--'
  }
  return PRODUCT_NAMES[durationType as keyof typeof PRODUCT_NAMES]?.() || '--'
}

function openServiceLink() {
  window.open('https://t.me/valuescanCN', '_blank')
}

function handleReorder(item: OrderListRes) {
  $vipSelectDialog({ productId: item.productId, type: item.bizType === 1 ? 'vip' : item.bizType === 2 ? 'openApi' : 'valueClawCredit' })
}

function handlePay(item: OrderListRes) {
  $payDialog({ orderCode: item.orderCode, jumpCheck: true })
}

function getOrderActions(status: number): ActionButton[] {
  const actionsMap: Record<number, ActionButton[]> = {
    [OrderStatus.PAYING]: [
      { label: $t('vip.payNow'), handler: handlePay },
      { label: $t('vip.contactService'), variant: 'outline', handler: openServiceLink }
    ],
    [OrderStatus.CLOSED]: [
      { label: $t('vip.reorder'), handler: handleReorder },
      { label: $t('vip.contactService'), variant: 'outline', handler: openServiceLink }
    ],
    [OrderStatus.COMPLETED]: [{ label: $t('vip.afterSale'), variant: 'outline', handler: openServiceLink }]
  }
  return actionsMap[status] || []
}
</script>

<template>
  <div class="order-page">
    <Tabs v-model="activeTab" :options="tabOptions" />

    <div class="mt-16px">
      <div v-if="loading" class="loading-wrapper">
        <t-loading :loading="true" />
      </div>

      <div v-else-if="!data || data.length === 0" class="empty-wrapper">
        <Empty :description="$t('vip.noOrderData')" />
      </div>

      <div v-else class="order-list">
        <div v-for="(item, index) in data" :key="index" class="order-item">
          <div class="order-item-header">
            <div class="flex flex-wrap">
              <span>{{ $t('vip.orderNo') }}：</span>
              <span>{{ item.orderCode }}</span>
            </div>
            <div class="flex flex-wrap">
              <span>{{ $t('vip.orderTime') }}：</span>
              <span>{{ dayjs(item.createTime).format('YYYY-MM-DD HH:mm:ss') }}</span>
            </div>
          </div>

          <div class="order-item-content">
            <div class="order-info">
              <div class="flex-[2]">
                {{ item.bizType === 1 ? getProductName(item.durationType, item.permissionType) : item.bizType === 2 ? $t('openApi.title') : $t('valueClawCredit.title') }}
              </div>
              <div class="flex-1">
                {{ item.payAmount }}{{ item.currency || 'USDT' }}
              </div>
              <div class="flex-1">
                {{ item.chainShowName }}
              </div>
            </div>

            <div class="order-status-wrapper">
              <span class="order-status" :class="[getStatusColorClass(item.status)]">
                {{ getStatusText(item.status) }}
              </span>
            </div>

            <div class="order-actions">
              <t-button v-for="(action, idx) in getOrderActions(item.status)" :key="idx" size="small" :variant="action.variant" @click="action.handler(item)">
                {{ action.label }}
              </t-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="data && data.length > 0" class="mt-16px">
      <t-pagination v-model="page" v-model:page-size="pageSize" :total="total" :page-size-options="[10, 20, 50]" show-first-and-last-page-btn show-page-size />
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.order-page {
  .loading-wrapper,
  .empty-wrapper {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 60vh;
  }

  .order-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .order-item {
    .text-caption-1();
    color: var(--v-text-600);

    .order-item-header {
      display: flex;
      align-items: center;
      gap: 128px;
      padding: 8px;
      border-top: 1px solid var(--v-border-100);
      border-bottom: 1px solid var(--v-border-100);
      background: var(--v-bg-100);
    }

    .order-item-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px;
      background: var(--v-bg-000);
      border-bottom: 1px solid var(--v-border-200);
      gap: 6px;
      flex-wrap: wrap;

      .order-info {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        white-space: nowrap;
      }

      .order-status-wrapper {
        flex: 1;
        max-width: 280px;
        text-align: center;
        white-space: nowrap;
      }

      .order-actions {
        min-width: 188px;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 8px;
      }
    }
  }

  .order-status {
    font-size: 14px;
    font-weight: 400;
    line-height: 20px;

    &.status-pending {
      color: var(--v-state-yellow-500);
    }

    &.status-paying {
      color: var(--v-state-yellow-500);
    }

    &.status-completed {
      color: var(--v-text-600);
    }

    &.status-closed {
      color: var(--v-state-error-500);
    }
  }
}
</style>
