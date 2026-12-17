<script setup lang="ts">
import { api_pointAccountFlowPage } from '@valulu/api/point'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import Pagination from '@/components/Pagination'
import { $b, $t } from '@/utils'

interface PointAccountFlowItem {
  id: number
  type: number
  flowTime: string
  amount: number
  balanceAfter: number
  taskKey: string | null
  remark: string
  createTime: string
  expireTime: string | null
}

const visible = ref(false)

const { loading, data, page, pageSize, total, reload } = usePagination(
  (pageNo, size) => api_pointAccountFlowPage({ page: pageNo, pageSize: size }),
  {
    initialData: {
      total: 0,
      data: [] as PointAccountFlowItem[]
    },
    initialPageSize: 10,
    data: (response: any) => (response?.list as PointAccountFlowItem[] | undefined) || []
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

function formatAmount(amount: number) {
  if ($b(amount).comparedTo(0) > 0) return `+${amount}`
  return String(amount)
}

function amountClass(amount: number) {
  if ($b(amount).comparedTo(0) > 0) return 'color-state-success-500'
  if ($b(amount).comparedTo(0) < 0) return 'color-state-error-500'
  return 'color-text-500'
}

defineExpose({ open, close, reload })
</script>

<template>
  <wd-popup
    v-model="visible"
    position="bottom"
    custom-class="point-flow-popup"
    :safe-area-inset-bottom="true"
    closable
    @close="close"
  >
    <view class="point-flow-popup__inner">
      <text class="text-body-1b color-text-950">
        {{ $t('points.changeRecordTitle') }}
      </text>
      <view class="point-flow-popup__list mt-24rpx">
        <Pagination
          v-model:page="page"
          v-model:page-size="pageSize"
          data-key="id"
          :data="data"
          :total="total"
          :loading="loading"
          @reload="reload"
        >
          <template #default="{ data: flowList }">
            <view class="point-flow-popup__rows">
              <view
                v-for="item in flowList"
                :key="item.id"
                class="point-flow-popup__row"
              >
                <view class="point-flow-popup__row-main">
                  <text class="text-body-3 color-text-950">
                    {{ item.remark }}
                  </text>
                  <text class="mt-8rpx text-caption-1 color-text-600">
                    {{ dayjs(item.createTime).format('YYYY/MM/DD HH:mm') }}
                  </text>
                </view>
                <view class="point-flow-popup__row-side">
                  <text class="text-body-3b" :class="amountClass(item.amount)">
                    {{ formatAmount(item.amount) }}
                  </text>
                  <text class="mt-4rpx text-caption-1 color-text-600">
                    {{ item.balanceAfter }}
                  </text>
                </view>
              </view>
            </view>
          </template>
        </Pagination>
      </view>
    </view>
  </wd-popup>
</template>

<style scoped lang="less">
.point-flow-popup {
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

  &__row-side {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    flex-shrink: 0;
  }
}
</style>
