<script setup lang="ts">
import type { InviteRebateType, RecordTab } from '../types'
import { api_getRebateRecordsPage } from '@valulu/api/commission'
import { api_getInvitePageFriend } from '@valulu/api/partner'
import { SkeletonText } from '@/components/Skeleton'
import { $t } from '@/utils'
import {
  formatDateTime,
  formatRebateAmount,
  formatVolume,
  renderFriendAccount
} from '../format'
import { INVITE_TYPE_TO_REBATE_TYPE } from '../types'
import { useAccumulativeRecordList } from '../useAccumulativeRecordList'
import RecordListFooter from './RecordListFooter.vue'

const props = withDefaults(defineProps<{
  type: Extract<InviteRebateType, 'friendTrade' | 'subscription'>
  scrollEnabled?: boolean
  bodyMaxHeightPx?: number
}>(), {
  scrollEnabled: false,
  bodyMaxHeightPx: 0
})

const activeTab = ref<RecordTab>('invite')

const tabs = computed(() => [
  { value: 'invite' as const, label: $t('user.invitationRecord') },
  { value: 'rebate' as const, label: $t('user.rebateRecord') }
])

const {
  list,
  loading,
  page,
  finished,
  loadMore,
  reload,
  resetList
} = useAccumulativeRecordList(
  (pageNo, size) => {
    if (activeTab.value === 'invite') {
      return api_getInvitePageFriend({
        page: pageNo,
        pageSize: size
      })
    }
    return api_getRebateRecordsPage({
      page: pageNo,
      pageSize: size,
      type: INVITE_TYPE_TO_REBATE_TYPE[props.type]
    }) as any
  }
)

const bodyStyle = computed(() => {
  if (!props.scrollEnabled || !props.bodyMaxHeightPx) return undefined
  return { maxHeight: `${props.bodyMaxHeightPx}px` }
})

function switchTab(tab: RecordTab) {
  if (activeTab.value === tab) return
  activeTab.value = tab
}

watch(activeTab, () => {
  resetList()
  if (page.value === 1) {
    reload()
    return
  }
  page.value = 1
})

watch(
  () => props.type,
  () => {
    if (activeTab.value !== 'rebate') return
    resetList()
    if (page.value === 1) {
      reload()
      return
    }
    page.value = 1
  }
)

function formatSettleDate(value?: string | null) {
  if (!value) return '--'
  return value.slice(0, 10).replace(/-/g, '/')
}

defineExpose({ loadMore })
</script>

<template>
  <view class="friend-record invite-record-section">
    <view class="friend-record__tabs invite-record-section__header p-32rpx">
      <view
        v-for="tab in tabs"
        :key="tab.value"
        class="friend-record__tab"
        @click="switchTab(tab.value)"
      >
        <text
          class="text-body-3b"
          :class="activeTab === tab.value ? 'color-text-950' : 'color-text-500'"
        >
          {{ tab.label }}
        </text>
        <view
          v-if="activeTab === tab.value"
          class="friend-record__tab-line"
        />
      </view>
    </view>

    <scroll-view
      class="friend-record__scroll invite-record-section__body"
      :style="bodyStyle"
      :scroll-y="scrollEnabled"
      :lower-threshold="120"
      @scrolltolower="loadMore"
    >
      <view class="friend-record__list">
        <template v-if="loading && !list.length">
          <view
            v-for="item in 5"
            :key="item"
            class="friend-record__item"
          >
            <SkeletonText font="text-body-3b" />
            <view class="mt-8rpx">
              <SkeletonText font="text-caption-1" />
            </view>
          </view>
        </template>

        <template v-else-if="activeTab === 'invite'">
          <view
            v-for="item in list"
            :key="item.id"
            class="friend-record__item"
          >
            <text class="text-body-3b color-text-950 truncate">
              {{ renderFriendAccount(item) }}
            </text>
            <view class="flex items-center justify-between">
              <text class="text-caption-1 color-text-500">
                {{ $t('user.inviteTime') }}:
              </text>
              <text class="text-caption-1 color-text-500">
                {{ formatDateTime(item.inviteTime) }}
              </text>
            </view>
          </view>
        </template>

        <template v-else-if="props.type === 'friendTrade'">
          <view
            v-for="item in list"
            :key="`${item.createTime}-${item.settleDate}-${item.amount}`"
            class="friend-record__item"
          >
            <view class="friend-record__row">
              <text class="text-body-3b color-text-950 truncate">
                {{ renderFriendAccount(item) }}
              </text>
              <text class="text-body-3b color-text-brand-1">
                {{ formatRebateAmount(item.amount) }}
              </text>
            </view>
            <view class="friend-record__row">
              <text class="text-caption-1 color-text-500">
                {{ $t('user.settlementDate') }} {{ formatSettleDate(item.settleDate) }}
              </text>
              <text class="text-caption-1 color-text-500">
                USDT
              </text>
            </view>
            <text class="text-caption-1 color-text-500">
              {{ $t('user.tradeVolume') }} {{ formatVolume(item.tradeAmount) }}
            </text>
          </view>
        </template>

        <template v-else>
          <view
            v-for="item in list"
            :key="`${item.createTime}-${item.amount}`"
            class="friend-record__item"
          >
            <view class="friend-record__row">
              <text class="text-body-3b color-text-950 truncate">
                {{ renderFriendAccount(item) }}
              </text>
              <text class="text-body-3b color-text-brand-1">
                {{ formatRebateAmount(item.amount) }}
              </text>
            </view>
            <view class="flex items-center justify-between">
              <text class="text-caption-1 color-text-500">
                {{ $t('user.rebateTime') }}:
              </text>
              <text class="text-caption-1 color-text-500">
                {{ formatDateTime(item.createTime) }}
              </text>
            </view>
          </view>
        </template>

        <view v-if="loading && list.length" class="friend-record__loading">
          <SkeletonText font="text-caption-1" />
        </view>

        <RecordListFooter v-if="finished" />
        <v-empty v-else-if="!loading && !list.length" />
      </view>
    </scroll-view>
  </view>
</template>

<style scoped lang="less">
.friend-record {
  display: flex;
  flex-direction: column;

  &__tabs {
    display: flex;
    align-items: flex-start;
    gap: 32rpx;
    flex-shrink: 0;
    background: var(--v-bg-000);
  }

  &__tab {
    display: flex;
    flex-direction: column;
    gap: 8rpx;
    cursor: pointer;
  }

  &__tab-line {
    height: 4rpx;
    background: var(--v-bg-brand-1);
    border-radius: 2rpx;
  }

  &__scroll {
    width: 100%;
  }

  &__list {
    display: flex;
    flex-direction: column;
    padding: 0 32rpx 32rpx 32rpx;
  }

  &__item {
    display: flex;
    flex-direction: column;
    gap: 8rpx;
    padding: 24rpx 0;
    border-bottom: 1rpx solid var(--v-border-200);
  }

  &__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24rpx;
  }

  &__loading {
    padding: 32rpx 0;
  }
}
</style>
