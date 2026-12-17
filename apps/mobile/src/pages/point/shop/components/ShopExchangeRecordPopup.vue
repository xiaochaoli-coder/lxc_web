<script setup lang="ts">
import type { MallOrderVo } from '@valulu/api/mall'
import { api_mallOrdersPage, MallProductDisplayUnit } from '@valulu/api/mall'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import Pagination from '@/components/Pagination'
import { $t, parseI18nString } from '@/utils'
import { formatExchangeDurationLabel, getMemberTypeLabel } from '../shopUtils'

const visible = ref(false)

const { loading, data, page, pageSize, total, reload } = usePagination(
  (pageNo, size) => api_mallOrdersPage({ page: pageNo, pageSize: size }),
  {
    initialData: {
      total: 0,
      data: [] as MallOrderVo[]
    },
    initialPageSize: 10,
    data: (response: { list?: MallOrderVo[] } | null | undefined) => response?.list ?? [],
    immediate: false
  }
)

watch(visible, value => {
  if (!value) return
  page.value = 1
  void reload()
})

function open() {
  visible.value = true
}

function close() {
  visible.value = false
}

function formatPoints(value: number | string | undefined) {
  const points = Number(value) || 0
  if (!points) return '0'
  return $b(points).gt(0) ? `-${points}` : String(points)
}

function formatDuration(row: MallOrderVo) {
  return formatExchangeDurationLabel(
    Number(row.hours) || 0,
    row.displayUnit ?? MallProductDisplayUnit.HOUR
  )
}

defineExpose({ open, close, reload })
</script>

<template>
  <wd-popup
    v-model="visible"
    position="bottom"
    custom-class="shop-record-popup"
    :safe-area-inset-bottom="true"
    closable
    @close="close"
  >
    <view class="shop-record-popup__inner">
      <text class="text-body-1b color-text-950">
        {{ $t('points.exchangeRecordTitle') }}
      </text>
      <view class="shop-record-popup__list mt-24rpx">
        <Pagination
          v-model:page="page"
          v-model:page-size="pageSize"
          data-key="orderNo"
          :data="data"
          :total="total"
          :loading="loading"
          @reload="reload"
        >
          <template #default="{ data: orderList }">
            <view class="shop-record-popup__rows">
              <view
                v-for="item in orderList"
                :key="item.orderNo"
                class="shop-record-popup__row"
              >
                <view class="shop-record-popup__row-main">
                  <text class="text-body-3b color-text-950 ml--16rpx">
                    {{ parseI18nString(item.productName) }}
                  </text>
                  <text class="mt-8rpx text-caption-1 color-text-600">
                    {{ getMemberTypeLabel(item.memberType) }} · {{ formatDuration(item) }}
                  </text>
                  <text class="mt-4rpx text-caption-1 color-text-500">
                    {{ dayjs(item.createTime).format('YYYY/MM/DD HH:mm') }}
                  </text>
                </view>
                <text class="text-body-3b color-state-error-500">
                  {{ formatPoints(item.actualPoints) }}
                </text>
              </view>
            </view>
          </template>
        </Pagination>
      </view>
    </view>
  </wd-popup>
</template>

<style scoped lang="less">
.shop-record-popup {
  &__inner {
    max-height: 85vh;
    padding: 32rpx;
    overflow: hidden;
  }

  &__list {
    height: 75vh;
  }

  &__rows {
    display: flex;
    flex-direction: column;
  }

  &__row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 24rpx;
    padding: 24rpx 0;
    border-bottom: 1rpx solid var(--v-border-200);
  }

  &__row-main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
}
</style>
