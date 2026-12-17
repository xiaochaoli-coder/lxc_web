<script setup lang="ts">
import type { ValueClawCreditBucketItem } from '@valulu/api/valueClaw'
import { api_valueClawCreditBucketPage } from '@valulu/api/valueClaw'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import Pagination from '@/components/Pagination'
import SelectPopup from '@/components/SelectPopup'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { useValueClawSourceTypeTextMap, useValueClawTypeOptions } from '../constants'

const emit = defineEmits<{
  select: [id: number]
}>()

const appStore = useAppStore()
const userStore = useUserStore()
const paginationRef = useTemplateRef<InstanceType<typeof Pagination>>('pagination')

const typeFilter = ref<number | string>('')
const typeOptions = useValueClawTypeOptions()
const sourceTypeToTextMap = useValueClawSourceTypeTextMap()

const { loading, data, page, pageSize, total, reload } = usePagination(
  (page, pageSize) => api_valueClawCreditBucketPage({
    page,
    pageSize,
    sourceType: typeFilter.value as any,
    order: [{ column: 'createTime', asc: true }]
  }),
  {
    initialData: {
      total: 0,
      data: []
    },
    initialPageSize: 10,
    data: response => response.list,
    middleware: (context, next) => {
      if (!userStore.isLogin) return
      next()
    }
  }
)

watch(typeFilter, () => {
  paginationRef.value?.reload()
})

function onReload() {
  reload()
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

function getSourceTypeText(item: ValueClawCreditBucketItem) {
  return sourceTypeToTextMap.value[item.sourceType as keyof typeof sourceTypeToTextMap.value] || '--'
}

function handleSelect(item: ValueClawCreditBucketItem) {
  emit('select', item.id)
}
</script>

<template>
  <view class="token-details">
    <view class="token-details__header">
      <text class="text-body-3b color-text-950">
        {{ $t('devPortal.tokenDetails') }}
      </text>
      <SelectPopup
        v-model="typeFilter"
        :options="typeOptions"
        :placeholder="$t('valueClawCredit.allTypes')"
        class="token-details__filter"
      />
    </view>
    <Pagination
      ref="pagination"
      v-model:page="page"
      v-model:page-size="pageSize"
      class="token-details__pagination"
      :data="data"
      :loading="loading"
      :total="total"
      data-key="id"
      padding-bottom="32rpx"
      @reload="onReload"
    >
      <template #default="{ data: bucketList }">
        <view class="token-details__list">
          <view
            v-for="item in bucketList"
            :key="item.id"
            class="token-details__item"
            @click="handleSelect(item)"
          >
            <view class="token-details__item-left">
              <text class="text-body-3b color-text-950">
                {{ getSourceTypeText(item) }}
              </text>
              <text class="text-caption-1 color-text-500">
                {{ formatTime(item.createTime) }}
              </text>
            </view>
            <view class="token-details__item-right">
              <view class="token-details__item-amount">
                <text class="text-body-3b" :class="amountClass(item.totalAmount)">
                  {{ formatAmount(item.totalAmount) }}
                </text>
                <text class="text-caption-1 color-text-500">
                  {{ $t('devPortal.remainingAmount') }}：{{ item.remainingAmount }}
                </text>
              </view>
              <v-svg-icon
                icon="TaillessLineArrowRight1"
                size="32rpx"
                :color="appStore.semanticColor.icon['500']"
              />
            </view>
          </view>
        </view>
      </template>
    </Pagination>
  </view>
</template>

<style scoped lang="less">
.token-details {
  min-height: 800rpx;

  &__pagination {
    height: 752rpx !important;
  }
  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24rpx;
    padding: 0 32rpx 24rpx;
  }

  &__filter {
    flex-shrink: 0;
    min-width: 200rpx;
  }

  &__list {
    display: flex;
    flex-direction: column;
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

  &__item-left {
    display: flex;
    flex-direction: column;
    gap: 8rpx;
    min-width: 0;
    flex: 1;
  }

  &__item-right {
    display: flex;
    align-items: center;
    gap: 16rpx;
    flex-shrink: 0;
  }

  &__item-amount {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 8rpx;
  }
}
</style>
