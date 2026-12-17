<script setup lang="ts">
import type { OrderListRes } from '@valulu/api/order'
import type { DurationType } from '@valulu/enums'
import { OrderStatus, PermissionType } from '@valulu/enums'
import dayjs from 'dayjs'
import Copy from '@/components/Copy'
import Pagination from '@/components/Pagination'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $t, centerEllipsis } from '@/utils'
import { getName } from './useVip'

interface ExtendedOrderListRes extends OrderListRes {
  chainShowName?: string
  permissionType?: number
  chain?: string
}

interface Props {
  page: number
  pageSize: number
  total: number
  data: OrderListRes[]
  loading: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:page': [value: number]
  'update:pageSize': [value: number]
  'reload': []
  'pay': [item: OrderListRes]
  'reorder': [item: OrderListRes]
  'contactService': [item?: OrderListRes]
}>()

const appStore = useAppStore()

const page = computed({
  get: () => props.page,
  set: value => emit('update:page', value)
})

const pageSize = computed({
  get: () => props.pageSize,
  set: value => emit('update:pageSize', value)
})

const STATUS_CONFIG = {
  [OrderStatus.PAYING]: { text: () => $t('vip.paying'), colorClass: 'status-paying' },
  [OrderStatus.COMPLETED]: { text: () => $t('vip.paymentCompleted'), colorClass: 'status-completed' },
  [OrderStatus.CLOSED]: { text: () => $t('vip.closed'), colorClass: 'status-closed' }
} as const

function getStatusText(status: OrderStatus): string {
  return STATUS_CONFIG[status]?.text() || '--'
}

function getStatusColorClass(status: OrderStatus): string {
  return STATUS_CONFIG[status]?.colorClass || ''
}

function getProductName(durationType: DurationType, permissionType?: PermissionType): string {
  if (permissionType !== undefined) {
    const levelName = permissionType === PermissionType.BASIC ? $t('vip.basicMember') : permissionType === PermissionType.PRO ? $t('vip.proMember') : ''
    const durationName = getName(durationType)
    return levelName && durationName ? `${levelName}-${durationName}` : durationName || '--'
  }
  return getName(durationType) || '--'
}

function handlePay(item: OrderListRes) {
  emit('pay', item)
}

function handleReorder(item: OrderListRes) {
  emit('reorder', item)
}

function handleContactService(item?: OrderListRes) {
  emit('contactService', item)
}

function getOrderActions(status: number): Array<{ label: string, variant: 'base' | 'outline', handler: (item: OrderListRes) => void }> {
  const actionsMap: Record<number, Array<{ label: string, variant: 'base' | 'outline', handler: (item: OrderListRes) => void }>> = {
    [OrderStatus.PAYING]: [
      { label: $t('vip.payNow'), variant: 'base', handler: handlePay },
      { label: $t('vip.contactService'), variant: 'outline', handler: handleContactService }
    ],
    [OrderStatus.CLOSED]: [
      { label: $t('vip.reorder'), variant: 'base', handler: handleReorder },
      { label: $t('vip.contactService'), variant: 'outline', handler: handleContactService }
    ],
    [OrderStatus.COMPLETED]: [{ label: $t('vip.afterSale'), variant: 'outline', handler: handleContactService }]
  }
  return actionsMap[status] || []
}

function formatTime(time: string | number): string {
  if (!time) return '--'
  try {
    return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
  } catch {
    return '--'
  }
}
</script>

<template>
  <view class="order-pagination-wrapper">
    <Pagination
      v-model:page="page"
      v-model:page-size="pageSize"
      class="scroll-view"
      :total="total"
      :data="data"
      :loading="loading"
      data-key="orderCode"
      padding-bottom="32rpx"
      @reload="emit('reload')"
    >
      <template #default="{ data: orderList }">
        <view class="order-list">
          <view v-for="item in orderList" :key="item.orderCode" class="order-item">
            <view class="order-header">
              <view class="order-header-top">
                <view class="order-code">
                  <SvgIcon icon="HandHeld" size="36rpx" :color="appStore.semanticColor.icon['950']" />
                  <text class="order-code-text">
                    {{ centerEllipsis(item.orderCode, 6) }}
                  </text>
                  <Copy :content="item.orderCode" />
                </view>
                <view>
                  <text class="order-status" :class="[getStatusColorClass(item.status)]">
                    {{ getStatusText(item.status) }}
                  </text>
                </view>
              </view>

              <view class="order-header-bottom">
                <view class="order-header-bottom-left">
                  <text class="order-info-text">
                    {{ $t('vip.productType') }}：{{ item.bizType === 1 ? getProductName(item.durationType, item.permissionType) : item.bizType === 2 ? $t('openApi.title') : $t('valueClawCredit.title') }}
                  </text>
                  <text class="order-info-text">
                    {{ $t('vip.network') }}：{{ item.chainShowName }}
                  </text>
                  <text class="order-info-text">
                    {{ $t('vip.paymentTime') }}：{{ formatTime(item.paidTime || item.createTime) }}
                  </text>
                </view>
                <view class="order-header-bottom-right">
                  <text class="order-amount">
                    {{ item.payAmount }} U
                  </text>
                </view>
              </view>
            </view>

            <view class="order-actions">
              <wd-button
                v-for="(action, idx) in getOrderActions(item.status)"
                :key="idx"
                size="small"
                :variant="action.variant === 'outline' ? 'plain' : 'base'"
                @click="action.handler(item)"
              >
                {{ action.label }}
              </wd-button>
            </view>
          </view>
        </view>
      </template>
    </Pagination>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.order-pagination-wrapper {
  padding: 0 32rpx;
  height: 100%;
  display: flex;
  flex-direction: column;

  .scroll-view {
    flex: 1;
    overflow: hidden;
  }
}

.order-list {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
  padding-top: 32rpx;
}

.order-item {
  border: 2rpx solid var(--v-border-200, #e7e9ee);
  border-radius: 0;
  padding: 32rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  background-color: var(--v-bg-000, #ffffff);

  .order-header {
    padding-bottom: 16rpx;
    border-bottom: 2rpx solid var(--v-border-200, #e7e9ee);
    display: flex;
    flex-direction: column;
    gap: 16rpx;

    .order-header-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16rpx;

      .order-code {
        display: flex;
        align-items: center;
        gap: 8rpx;

        .order-code-text {
          .text-body-3b();
          color: var(--v-text-950, #0e121b);
        }
      }

      .order-status {
        .text-caption-1b();
        color: var(--v-text-500, #717784);

        &.status-paying {
          color: var(--v-state-yellow-500, #f6b51e);
        }

        &.status-completed {
          color: var(--v-text-500, #717784);
        }

        &.status-closed {
          color: var(--v-state-error-500, #fb3748);
        }
      }
    }

    .order-header-bottom {
      display: flex;
      justify-content: space-between;
      align-items: end;

      .order-header-bottom-left {
        display: flex;
        flex-direction: column;
        gap: 16rpx;

        .order-info-text {
          .text-caption-1();
          color: var(--v-text-500, #717784);
        }
      }

      .order-header-bottom-right {
        flex-shrink: 0;
        .order-amount {
          .text-body-2b();
          color: var(--v-text-brand-1, #3d6af2);
        }
      }
    }
  }

  .order-actions {
    display: flex;
    gap: 16rpx;
    justify-content: flex-end;
  }
}
</style>
