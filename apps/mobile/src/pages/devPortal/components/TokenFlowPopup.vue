<script setup lang="ts">
import { api_valueClawCreditFlowPage } from '@valulu/api/valueClaw'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import Pagination from '@/components/Pagination'
import { useAppStore } from '@/stores/app'
import { px2rpx } from '@/utils/mobile'
import { useValueClawFlowTypeTextMap } from '../constants'

const appStore = useAppStore()
const flowTypeToTextMap = useValueClawFlowTypeTextMap()
const paginationRef = useTemplateRef<InstanceType<typeof Pagination>>('pagination')

const visible = ref(false)
const bucketId = ref<number>()

const statusBarHeight = px2rpx(uni.getWindowInfo().statusBarHeight)

const { loading, data, page, pageSize, total, reload } = usePagination(
  (page, pageSize) => api_valueClawCreditFlowPage({
    page,
    pageSize,
    bucketId: bucketId.value
  }),
  {
    immediate: false,
    initialData: {
      total: 0,
      data: []
    },
    initialPageSize: 10,
    data: response => response.list
  }
)

function onReload() {
  reload()
}

function open(id: number) {
  bucketId.value = id
  visible.value = true
  reload()
}

function close() {
  visible.value = false
}

function formatTime(value: string) {
  if (!value) return '--'
  return dayjs(value).format('YYYY/MM/DD HH:mm:ss')
}

function formatAmount(amount: number) {
  if (Number.isNaN(Number(amount))) return '--'
  const num = Number(amount)
  if (num > 0) return `+${num}`
  return `${num}`
}

function amountClass(amount: number) {
  return Number(amount) > 0 ? 'color-state-success-500' : 'color-state-error-500'
}

defineExpose({ open, close })
</script>

<template>
  <v-root-portal>
    <wd-popup
      v-model="visible"
      position="right"
      lock-scroll
      :z-index="200"
      custom-style="width: 100%; height: 100%; border-radius: 0;"
      @close="close"
    >
      <view class="token-flow-popup" :style="{ paddingTop: `${statusBarHeight}rpx` }">
        <view class="token-flow-popup__header">
          <view class="token-flow-popup__back" @click="close">
            <v-svg-icon
              icon="TaillessLineArrowLeft1"
              size="40rpx"
              :color="appStore.semanticColor.icon['950']"
            />
          </view>
          <text class="text-body-3b color-text-950">
            {{ $t('devPortal.tokenFlow') }}
          </text>
        </view>

        <view class="token-flow-popup__body">
          <Pagination
            ref="pagination"
            v-model:page="page"
            v-model:page-size="pageSize"
            class="token-flow-popup__pagination"
            :data="data"
            :loading="loading"
            :total="total"
            data-key="id"
            padding-bottom="32rpx"
            @reload="onReload"
          >
            <template #default="{ data: flowList }">
              <view class="token-flow-popup__list">
                <view
                  v-for="item in flowList"
                  :key="item.id"
                  class="token-flow-popup__item"
                >
                  <view class="token-flow-popup__item-left">
                    <text class="text-body-3b color-text-950">
                      {{ flowTypeToTextMap[item.flowType as keyof typeof flowTypeToTextMap] || '--' }}
                    </text>
                    <text class="text-caption-1 color-text-500">
                      {{ formatTime(item.flowTime) }}
                    </text>
                  </view>
                  <view class="token-flow-popup__item-right">
                    <text class="text-body-3b" :class="amountClass(item.amount)">
                      {{ formatAmount(item.amount) }}
                    </text>
                    <text class="text-caption-1 color-text-500">
                      {{ $t('devPortal.balanceAfter') }}：{{ item.balanceAfter }}
                    </text>
                  </view>
                </view>
              </view>
            </template>
          </Pagination>
        </view>
      </view>
    </wd-popup>
  </v-root-portal>
</template>

<style scoped lang="less">
.token-flow-popup {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: var(--v-bg-000);

  &__header {
    display: flex;
    align-items: center;
    gap: 16rpx;
    flex-shrink: 0;
    padding: 24rpx 32rpx;
    border-bottom: 2rpx solid var(--v-border-200);
  }

  &__back {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 64rpx;
    height: 64rpx;
  }

  &__body {
    flex: 1;
    min-height: 0;
    height: 0;
  }

  &__pagination {
    height: 100%;
  }

  &__list {
    padding: 0 32rpx;
  }

  &__item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24rpx;
    padding: 32rpx 0;
    border-bottom: 2rpx solid var(--v-border-200);
  }

  &__item-left,
  &__item-right {
    display: flex;
    flex-direction: column;
    gap: 8rpx;
  }

  &__item-right {
    align-items: flex-end;
    flex-shrink: 0;
  }
}
</style>
