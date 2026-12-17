<script setup lang="ts">
import type { ValueClawFlashSaleMyRecord } from '@valulu/api/valueClaw'
import { api_valueClawFlashSaleMyRecords } from '@valulu/api/valueClaw'
import dayjs from 'dayjs'
import Copy from '@/components/Copy'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'

const emit = defineEmits<{
  (e: 'updateRecords', records: ValueClawFlashSaleMyRecord[]): void
}>()
const userStore = useUserStore()

const loading = ref(false)
const allRecords = ref<ValueClawFlashSaleMyRecord[]>([])

function rowKey(row: ValueClawFlashSaleMyRecord) {
  return `${row.activationCode}_${row.grabTime}_${row.status}`
}

function sortRecords(list: ValueClawFlashSaleMyRecord[]) {
  return [...list].sort((a, b) => dayjs(b.grabTime).valueOf() - dayjs(a.grabTime).valueOf())
}

async function loadRecords() {
  if (!userStore.isLogin) {
    allRecords.value = []
    return
  }
  loading.value = true
  try {
    const list = await api_valueClawFlashSaleMyRecords()
    allRecords.value = sortRecords(Array.isArray(list) ? list : [])
    emit('updateRecords', allRecords.value)
  } catch {
    allRecords.value = []
    emit('updateRecords', [])
  } finally {
    loading.value = false
  }
}

function statusText(status: ValueClawFlashSaleMyRecord['status']) {
  if (status === 1) return $t('valueClawActivate.claimRecordsStatusUnused')
  if (status === 2) return $t('valueClawActivate.claimRecordsStatusUsed')
  if (status === 3) return $t('valueClawActivate.claimRecordsStatusDisabled')
  return $t('valueClawActivate.claimRecordsStatusOccupied')
}

function statusClass(status: ValueClawFlashSaleMyRecord['status']) {
  if (status === 2) return 'status-used'
  if (status === 3) return 'status-disabled'
  return 'status-default'
}

function formatGrabTime(time: string) {
  if (!time) return '--'
  try {
    return dayjs(time).format('YYYY/MM/DD HH:mm:ss')
  } catch {
    return '--'
  }
}

watch(
  () => userStore.isLogin,
  isLogin => {
    if (isLogin) {
      void loadRecords()
    } else {
      allRecords.value = []
      emit('updateRecords', [])
    }
  }
)

onMounted(() => {
  if (userStore.isLogin) void loadRecords()
})

defineExpose({
  reload: loadRecords
})
</script>

<template>
  <view class="claim-records-list">
    <view v-if="loading" class="record-loading flex flex-col flex-items-center gap-16rpx py-32rpx">
      <wd-loading />
      <text class="text-caption-1 color-text-500">
        {{ $t('common.loading') }}
      </text>
    </view>
    <view v-else-if="!allRecords.length" class="empty-tip">
      {{ $t('valueClawActivate.claimRecordsEmpty') }}
    </view>
    <view v-else class="record-list">
      <view v-for="item in allRecords" :key="rowKey(item)" class="record-item">
        <view class="record-row-top">
          <view class="record-code-row flex items-center gap-8rpx">
            <text class="record-code break-all">
              {{ item.activationCode }}
            </text>
            <Copy v-if="item.activationCode" class="flex-shrink-0" :content="item.activationCode" />
          </view>
        </view>
        <view class="record-row-bottom flex items-center justify-between">
          <text class="record-time text-caption-2">
            {{ formatGrabTime(item.grabTime) }}
          </text>
          <text class="record-status text-caption-2" :class="statusClass(item.status)">
            {{ dayjs(item.expireTime).isAfter(dayjs()) ? statusText(item.status) : $t('valueClawActivate.claimRecordsStatusExpired') }}
          </text>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.claim-records-list {
  padding: 0 32rpx;
  width: 100%;
}

.record-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  padding-top: 16rpx;
}

.record-item {
  border: 2rpx solid var(--v-border-200);
  border-radius: 0;
  padding: 24rpx 32rpx;
  background-color: var(--v-bg-000);
}

.record-row-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
}

.record-code-row {
  display: flex;
  align-items: flex-start;
  gap: 8rpx;
  min-width: 0;
  flex: 1;
}

.record-code {
  .text-body-3();
  color: var(--v-text-950);
}

.record-status {
  .text-caption-2b();
  flex-shrink: 0;

  &.status-used {
    color: var(--v-state-success-500);
  }

  &.status-disabled {
    color: var(--v-text-500);
  }

  &.status-default {
    color: var(--v-text-500);
  }
}

.record-time {
  .text-caption-1();
  color: var(--v-text-500);
  margin-top: 12rpx;
  display: block;
}

.empty-tip {
  .text-caption-1();
  color: var(--v-text-500);
  text-align: center;
  padding: 32rpx 16rpx 48rpx;
}
</style>
