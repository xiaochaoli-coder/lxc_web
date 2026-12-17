<script lang="ts" setup>
import type { InviteRebateType, MainTab } from './types'
import { api_getRebateStatistics } from '@valulu/api/commission'
import { SkeletonText } from '@/components/Skeleton'
import { usePointStayRouteRegister } from '@/hooks/usePointStayRouteRegister'
import { $b, $t } from '@/utils'
import ApiTradeRecordList from './components/ApiTradeRecordList.vue'
import FriendRecordList from './components/FriendRecordList.vue'
import IdentityBar from './components/IdentityBar.vue'
import InvitationInfo from './components/InvitationInfo.vue'
import InviteBottomTabbar from './components/InviteBottomTabbar.vue'
import InviteStats from './components/InviteStats.vue'
import RebateSummary from './components/RebateSummary.vue'
import RuleCarousel from './components/RuleCarousel.vue'
import Rules from './components/Rules.vue'
import WalletCard from './components/WalletCard.vue'
import { INVITE_REBATE_TABS } from './types'
import { useInviteRecordNestedScroll } from './useInviteRecordNestedScroll'

definePage({
  layout: false
})

usePointStayRouteRegister('invite')

const mainTab = ref<MainTab>('invite')
const showApiTradeTab = ref(false)
const showFriendTradeTab = ref(false)
const tabsReady = ref(false)
const currentType = ref<InviteRebateType>('subscription')
const rebateTabIndex = ref(0)

/** 底部 Tabbar 占用高度（px） */
const BOTTOM_TABBAR_HEIGHT_PX = 60

const tabOptions = computed(() =>
  INVITE_REBATE_TABS
    .filter(tab => {
      if (tab.type === 'apiTrade') return showApiTradeTab.value
      if (tab.type === 'friendTrade') return showFriendTradeTab.value
      return true
    })
    .map(tab => ({
      label: $t(tab.titleKey),
      value: tab.type
    }))
)

const currentRebateType = computed(() =>
  tabOptions.value[rebateTabIndex.value]?.value ?? 'subscription'
)

const {
  isRecordAtTop,
  outerScrollTop,
  recordBodyMaxHeightPx,
  measureLayout,
  handleOuterScroll,
  resetOuterScrollPin
} = useInviteRecordNestedScroll({
  sectionSelector: '.invite-record-section',
  tabsSelector: '.invite-page__rebate-tabs',
  recordHeaderSelector: '.invite-record-section__header',
  fixedOffsetPx: () => BOTTOM_TABBAR_HEIGHT_PX
})

const recordListRef = useTemplateRef<{ loadMore: () => void }>('recordList')

function resolveDefaultType(): InviteRebateType {
  if (showApiTradeTab.value) return 'apiTrade'
  if (showFriendTradeTab.value) return 'friendTrade'
  return 'subscription'
}

watch(tabOptions, options => {
  const index = options.findIndex(item => item.value === currentType.value)
  rebateTabIndex.value = index >= 0 ? index : 0
})

watch(rebateTabIndex, index => {
  const nextType = tabOptions.value[index]?.value
  if (nextType) {
    currentType.value = nextType
  }
  resetOuterScrollPin()
  outerScrollTop.value = 0
  nextTick(measureLayout)
})

watch(mainTab, tab => {
  if (tab !== 'rebate') return
  nextTick(measureLayout)
})

onMounted(() => {
  api_getRebateStatistics().then(res => {
    showApiTradeTab.value = !$b(res.apiTrading?.rate || 0).eq(0)
    showFriendTradeTab.value = !$b(res.friendTrading?.rate || 0).eq(0)
    currentType.value = resolveDefaultType()
    tabsReady.value = true
    nextTick(measureLayout)
  })
})

function handleRebateScrollToLower() {
  if (!isRecordAtTop.value) {
    recordListRef.value?.loadMore()
  }
}

const ruleTips = useTemplateRef('ruleTips')

function showGuide() {
  ruleTips.value?.open()
}
</script>

<template>
  <uni-layout name="default">
    <template #title>
      {{ $t('route.ReferralFriends') }}
    </template>

    <view class="invite-page">
      <template v-if="mainTab === 'invite'">
        <scroll-view scroll-y class="invite-page__invite-scroll">
          <view class="invite-page__container px-32rpx pt-32rpx">
            <WalletCard
              :show-api-trade-tab="showApiTradeTab"
              :show-friend-trade-tab="showFriendTradeTab"
            />
            <RuleCarousel
              class="invite-page__carousel"
              :show-api-trade-tab="showApiTradeTab"
              :show-friend-trade-tab="showFriendTradeTab"
              @open-rules="showGuide"
            />
            <view class="invite-page__section">
              <InvitationInfo />
            </view>
          </view>
        </scroll-view>
      </template>

      <template v-else-if="!tabsReady">
        <view class="invite-page__loading px-32rpx py-48rpx">
          <SkeletonText font="text-body-3b" />
        </view>
      </template>

      <template v-else>
        <view class="invite-page__rebate">
          <view class="invite-page__rebate-tabs">
            <wd-tabs
              v-model="rebateTabIndex"
              slidable="always"
            >
              <wd-tab
                v-for="(item, index) in tabOptions"
                :key="item.value"
                :name="index"
                :title="item.label"
              />
            </wd-tabs>
          </view>

          <scroll-view
            scroll-y
            class="invite-page__rebate-scroll"
            :scroll-top="outerScrollTop"
            :lower-threshold="120"
            @scroll="handleOuterScroll"
            @scrolltolower="handleRebateScrollToLower"
          >
            <view class="invite-page__rebate-content">
              <IdentityBar
                v-if="currentRebateType === 'subscription'"
                class="invite-page__identity"
              />

              <RebateSummary :type="currentRebateType" />

              <InviteStats
                v-if="currentRebateType !== 'apiTrade'"
                :type="currentRebateType"
              />

              <ApiTradeRecordList
                v-if="currentRebateType === 'apiTrade'"
                ref="recordList"
                :scroll-enabled="isRecordAtTop"
                :body-max-height-px="recordBodyMaxHeightPx"
              />
              <FriendRecordList
                v-else
                ref="recordList"
                :type="currentRebateType"
                :scroll-enabled="isRecordAtTop"
                :body-max-height-px="recordBodyMaxHeightPx"
              />
            </view>
          </scroll-view>
        </view>
      </template>
    </view>

    <InviteBottomTabbar v-model="mainTab" />
    <Rules ref="ruleTips" />
  </uni-layout>
</template>

<style lang="less" scoped>
.invite-page {
  display: flex;
  flex-direction: column;
  height: calc(100% - 88rpx);
  overflow: hidden;

  &__invite-scroll {
    flex: 1;
    min-height: 0;
    height: 0;
  }

  &__rebate {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
  }

  &__rebate-scroll {
    flex: 1;
    min-height: 0;
    height: 0;
  }

  &__carousel {
    margin-top: 32rpx;
  }

  &__section {
    display: flex;
    flex-direction: column;
    gap: 32rpx;
    margin-top: 48rpx;
    padding-bottom: 32rpx;
  }

  &__rebate-tabs {
    position: sticky;
    top: 0;
    z-index: 2;
    flex-shrink: 0;
    background: var(--v-bg-000);
  }

  &__rebate-content {
    display: flex;
    flex-direction: column;
    gap: 48rpx;
    margin-top: 32rpx;
    padding-bottom: 32rpx;
  }

  &__identity {
    margin-top: -16rpx;
  }

  :deep(.invite-record-section__header) {
    position: sticky;
    top: 0;
    z-index: 1;
  }
}
</style>
