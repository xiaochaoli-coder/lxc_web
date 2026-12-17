<script setup lang="ts">
import { api_getCommissionPage } from '@valulu/api/commission'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import Pagination from '@/components/Pagination'
import { SkeletonText } from '@/components/Skeleton'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $b, $t } from '@/utils'

interface RebateRecordItem {
  id: number
  email?: string
  address?: string
  createTime?: string
  inviteTime?: string
  amount: number | string
  rate: number | string
}

const appStore = useAppStore()
const visible = ref(false)
const { top: safeTop } = uni.getWindowInfo().safeAreaInsets

const { loading, data, page, pageSize, total, reload } = usePagination(
  (pageNo, size) =>
    api_getCommissionPage({
      page: pageNo,
      pageSize: size,
      order: {
        column: 'createTime',
        asc: false
      }
    }),
  {
    initialData: {
      total: 0,
      data: [] as RebateRecordItem[]
    },
    initialPageSize: 10,
    immediate: false,
    data: (response: { list?: RebateRecordItem[] }) => response.list ?? []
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

function formatTime(item: RebateRecordItem) {
  const value = item.createTime ?? item.inviteTime
  if (!value) return '--'
  return dayjs(value).format('YYYY-MM-DD HH:mm')
}

function formatAmount(amount: number | string) {
  const value = Number(amount) || 0
  return `+${value}`
}

function formatRate(rate: number | string) {
  return `${$b(rate).times(100).toFixed(0)}%`
}

defineExpose({ open, close })
</script>

<template>
  <v-popup
    v-model="visible"
    position="right"
    :header="false"
    :close-on-click-modal="false"
    custom-style="width: 100%; height: 100%;"
    :z-index="100"
    @close="close"
  >
    <view class="record-popup" :style="{ paddingTop: `${safeTop}px` }">
      <view class="record-popup__header">
        <view class="record-popup__back" @click="close">
          <SvgIcon
            icon="TaillessLineArrowLeft1"
            size="48"
            :color="appStore.semanticColor.icon['950']"
          />
        </view>
        <text class="record-popup__title text-body-3b color-text-950">
          {{ $t('user.rebateRecord') }}
        </text>
      </view>

      <view class="record-popup__list">
        <Pagination
          v-model:page="page"
          v-model:page-size="pageSize"
          class="record-popup__pagination"
          :data="data"
          :loading="loading"
          :total="total"
          data-key="id"
          @reload="reload"
        >
          <template #default="{ data: recordList }">
            <view class="record-popup__rows">
              <view
                v-for="item in recordList"
                :key="item.id"
                class="record-popup__row"
              >
                <view class="record-popup__row-top">
                  <text class="record-popup__identity text-body-3b color-text-950 text-truncate">
                    {{ item.email || item.address || '--' }}
                  </text>
                  <text class="text-body-3b color-text-brand-1">
                    {{ formatAmount(item.amount) }}
                  </text>
                </view>
                <view class="record-popup__row-bottom">
                  <text class="text-caption-1 color-text-500">
                    {{ formatTime(item) }}
                  </text>
                  <text class="text-caption-1 color-text-500">
                    {{ formatRate(item.rate) }}
                  </text>
                </view>
              </view>
            </view>
          </template>
          <template #loading>
            <view class="record-popup__rows">
              <view
                v-for="item in 8"
                :key="item"
                class="record-popup__row"
              >
                <SkeletonText font="text-body-3b" />
                <view class="mt-8rpx">
                  <SkeletonText font="text-caption-1" />
                </view>
              </view>
            </view>
          </template>
        </Pagination>
      </view>
    </view>
  </v-popup>
</template>

<style scoped lang="less">
.record-popup {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--v-bg-000);

  &__header {
    display: flex;
    align-items: center;
    padding: 32rpx;
    gap: 24rpx;
    flex-shrink: 0;
  }

  &__back {
    padding: 8rpx;
    margin: -8rpx 0 -8rpx -8rpx;
  }

  &__title {
    flex: 1;
    text-align: center;
    margin-right: 64rpx;
  }

  &__list {
    height: calc(100vh - 120rpx);
    overflow: hidden;
  }

  &__pagination {
    height: 100%;
  }

  &__rows {
    display: flex;
    flex-direction: column;
    padding: 0 32rpx;
  }

  &__row {
    display: flex;
    flex-direction: column;
    gap: 8rpx;
    padding: 24rpx 0;
    border-bottom: 1rpx solid var(--v-border-200);
  }

  &__row-top,
  &__row-bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24rpx;
  }

  &__identity {
    flex: 1;
    min-width: 0;
  }
}
</style>
