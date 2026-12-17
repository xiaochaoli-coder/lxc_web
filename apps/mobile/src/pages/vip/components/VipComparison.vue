<script setup lang="ts">
import { PermissionType } from '@valulu/enums'
import { computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const props = defineProps<{
  permissionType: PermissionType
}>()

const appStore = useAppStore()

const isBasicHighlight = computed(() => props.permissionType === PermissionType.BASIC)

const isProHighlight = computed(() => props.permissionType === PermissionType.PRO)

const isCustomHighlight = computed(() => props.permissionType === PermissionType.CUSTOM)

interface PrivilegeItem {
  label: string
  free: string | boolean
  basic: string | boolean
  pro: string | boolean
  custom: string | boolean
}

interface PrivilegeCategory {
  title: string
  items: PrivilegeItem[]
}

const privilegeData = computed<PrivilegeCategory[]>(() => [
  {
    title: $t('vipComparison.smartCoinSelection'),
    items: [
      {
        label: $t('vipComparison.opportunityTokens'),
        free: $t('vipComparison.countUnit', { count: 1 }),
        basic: $t('vipComparison.max3TokensDaily'),
        pro: $t('vipComparison.realtimeFullTokens_mobile'),
        custom: $t('vipComparison.fullyCustomizable')
      },
      {
        label: $t('vipComparison.aiTrackingRealtimeMessages'),
        free: $t('vipComparison.allMessages8HoursAgo_mobile'),
        basic: $t('vipComparison.max3TokensDaily'),
        pro: $t('vipComparison.realtimeTokenMessages_mobile'),
        custom: $t('vipComparison.fullyCustomizable')
      },
      {
        label: $t('vipComparison.aiTrackingHistoricalMessages'),
        free: $t('vipComparison.allMessages8HoursAgo_mobile'),
        basic: $t('vipComparison.allMessages8HoursAgo_mobile'),
        pro: $t('vipComparison.realtimeTokenMessages_mobile'),
        custom: $t('vipComparison.fullyCustomizable')
      },
      {
        label: $t('vipComparison.aiTrackingRealtimePopups'),
        free: false,
        basic: $t('vipComparison.max3TokensDaily'),
        pro: $t('vipComparison.allNotifications'),
        custom: $t('vipComparison.fullyCustomizable')
      },
      {
        label: $t('vipComparison.aiTrackingHistoricalTokens'),
        free: $t('vipComparison.allData'),
        basic: $t('vipComparison.allData'),
        pro: $t('vipComparison.allData'),
        custom: $t('vipComparison.fullyCustomizable')
      }
    ]
  },
  {
    title: $t('vipComparison.signals'),
    items: [
      {
        label: $t('vipComparison.martketAnalysis'),
        free: $t('vipComparison.allData8HoursAgo_mobile'),
        basic: $t('vipComparison.realtimeAllData_mobile'),
        pro: $t('vipComparison.realtimeAllData_mobile'),
        custom: $t('vipComparison.fullyCustomizable')
      },
      {
        label: $t('vipComparison.aiTrackingHistory'),
        free: $t('vipComparison.allData8HoursAgo_mobile'),
        basic: $t('vipComparison.allData8HoursAgo_mobile'),
        pro: $t('vipComparison.realtimeAllData_mobile'),
        custom: $t('vipComparison.fullyCustomizable')
      },
      {
        label: $t('vipComparison.onChainLargeTransactions'),
        free: $t('vipComparison.allData'),
        basic: $t('vipComparison.allData'),
        pro: $t('vipComparison.allData'),
        custom: $t('vipComparison.fullyCustomizable')
      }
    ]
  },
  {
    title: $t('vipComparison.tokenData'),
    items: [
      { label: $t('vipComparison.candlestickData'), free: $t('vipComparison.allData'), basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.basicInformation'), free: $t('vipComparison.allData'), basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') },
      {
        label: $t('vipComparison.capitalAccumulation'),
        free: formatTimeMobile(['m5', 'm15', 'm30']),
        basic: $t('vipComparison.allData'),
        pro: $t('vipComparison.allData'),
        custom: $t('vipComparison.fullyCustomizable')
      },
      {
        label: $t('vipComparison.capitalFlowHistory'),
        free: formatTimeMobile(['m5', 'm15', 'm30']),
        basic: $t('vipComparison.allData'),
        pro: $t('vipComparison.allData'),
        custom: $t('vipComparison.fullyCustomizable')
      },
      {
        label: $t('vipComparison.tradingVolumeHistory'),
        free: formatTimeMobile(['m5', 'm15', 'm30']),
        basic: $t('vipComparison.allData'),
        pro: $t('vipComparison.allData'),
        custom: $t('vipComparison.fullyCustomizable')
      },
      {
        label: $t('vipComparison.mainForceCost'),
        free: $t('vipComparison.data6MonthsAgo_mobile'),
        basic: $t('vipComparison.allData'),
        pro: $t('vipComparison.allData'),
        custom: $t('vipComparison.fullyCustomizable')
      },
      { label: $t('vipComparison.onChainAddresses'), free: $t('vipComparison.allData'), basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.onChainAddressAnalysis'), free: false, basic: false, pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') },
      {
        label: $t('vipComparison.tokenFlowDirection'),
        free: formatTimeMobile(['H1', 'H4', 'H8']),
        basic: $t('vipComparison.allData'),
        pro: $t('vipComparison.allData'),
        custom: $t('vipComparison.fullyCustomizable')
      },
      {
        label: $t('vipComparison.aiTrackingHistory'),
        free: $t('vipComparison.allData8HoursAgo_mobile'),
        basic: $t('vipComparison.allData8HoursAgo_mobile'),
        pro: $t('vipComparison.realtimeAllData_mobile'),
        custom: $t('vipComparison.fullyCustomizable')
      }
    ]
  },
  {
    title: $t('vipComparison.rankings'),
    items: [
      { label: $t('vipComparison.gainersList'), free: $t('vipComparison.allData'), basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.losersList'), free: $t('vipComparison.allData'), basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') }
    ]
  },
  {
    title: $t('vipComparison.onChainData'),
    items: [
      { label: $t('vipComparison.mainForceCost'), free: $t('vipComparison.allData'), basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') },
      {
        label: $t('vipComparison.tokenFlowDirection'),
        free: formatTimeMobile(['H1', 'H4', 'H8']),
        basic: $t('vipComparison.allData'),
        pro: $t('vipComparison.allData'),
        custom: $t('vipComparison.fullyCustomizable')
      }
    ]
  },
  {
    title: $t('vipComparison.capitalFlowData'),
    items: [
      {
        label: $t('vipComparison.mainCapital'),
        free: formatTimeMobile(['m5', 'm15', 'm30']),
        basic: $t('vipComparison.allData'),
        pro: $t('vipComparison.allData'),
        custom: $t('vipComparison.fullyCustomizable')
      },
      {
        label: $t('vipComparison.capitalFlowHistory'),
        free: formatTimeMobile(['m5', 'm15', 'm30']),
        basic: $t('vipComparison.allData'),
        pro: $t('vipComparison.allData'),
        custom: $t('vipComparison.fullyCustomizable')
      },
      {
        label: $t('vipComparison.tradingVolumeHistory'),
        free: formatTimeMobile(['m5', 'm15', 'm30']),
        basic: $t('vipComparison.allData'),
        pro: $t('vipComparison.allData'),
        custom: $t('vipComparison.fullyCustomizable')
      },
      {
        label: $t('vipComparison.sectorData'),
        free: formatTimeMobile(['m5', 'm15', 'm30']),
        basic: $t('vipComparison.allData'),
        pro: $t('vipComparison.allData'),
        custom: $t('vipComparison.fullyCustomizable')
      },
      { label: $t('vipComparison.capitalMarketCapRatio'), free: false, basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') }
    ]
  },
  {
    title: $t('vipComparison.customTracking'),
    items: [
      { label: $t('vipComparison.priceTracking'), free: false, basic: $t('vipComparison.fullyOpen'), pro: $t('vipComparison.fullyOpen'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.capitalTracking'), free: false, basic: $t('vipComparison.fullyOpen'), pro: $t('vipComparison.fullyOpen'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.tradingVolumeTracking'), free: false, basic: $t('vipComparison.fullyOpen'), pro: $t('vipComparison.fullyOpen'), custom: $t('vipComparison.fullyCustomizable') },
      {
        label: $t('vipComparison.onChainTokenLargeTransactionTracking'),
        free: false,
        basic: $t('vipComparison.fullyOpen'),
        pro: $t('vipComparison.fullyOpen'),
        custom: $t('vipComparison.fullyCustomizable')
      },
      {
        label: $t('vipComparison.onChainAddressLargeTransactionTracking'),
        free: false,
        basic: $t('vipComparison.fullyOpen'),
        pro: $t('vipComparison.fullyOpen'),
        custom: $t('vipComparison.fullyCustomizable')
      },
      { label: $t('vipComparison.emailNotifications'), free: false, basic: $t('vipComparison.emailLimit300'), pro: $t('vipComparison.unlimited'), custom: $t('vipComparison.fullyCustomizable') }
    ]
  },
  {
    title: $t('vipComparison.custom'),
    items: [
      { label: $t('vipComparison.customFeatures'), free: false, basic: false, pro: false, custom: $t('vipComparison.fullyCustomizable') }
    ]
  }
])

// 将时间格式简化为：m5/m15/m30 -> 5/15/30m, H1/H4/H8 -> 1/4/8H
function formatTimeMobile(times: string[]): string {
  const nums: string[] = []
  let unit = ''
  times.forEach(time => {
    const match = time.match(/(\D+)(\d+)/)
    if (match) {
      const [, u, num] = match
      nums.push(num)
      if (!unit) unit = u // 取第一个单位
    }
  })
  return nums.length > 0 ? `${nums.join('/')}${unit}` : times.join('/')
}
</script>

<template>
  <view class="vip-comparison">
    <view class="vip-comparison__title">
      <text>{{ $t('vipComparison.membership') }}</text>
      <text class="vip-comparison__title-text--brand">
        {{ $t('vipComparison.benefits') }}
      </text>
    </view>

    <view v-for="(category, categoryIndex) in privilegeData" :key="categoryIndex" class="vip-comparison__category">
      <view class="vip-comparison__category-header">
        <text class="vip-comparison__category-title">
          {{ category.title }}
        </text>
      </view>

      <view class="vip-comparison__category-content">
        <view class="vip-comparison__row">
          <view class="vip-comparison__cell vip-comparison__cell--label vip-comparison__cell--header">
            <text class="vip-comparison__cell-text">
              {{ $t('vipComparison.rightsAndBenefits') }}
            </text>
          </view>
          <view class="vip-comparison__cell vip-comparison__cell--free vip-comparison__cell--header">
            <text class="vip-comparison__cell-text">
              {{ $t('vipComparison.freeVersion') }}
            </text>
          </view>
          <view
            class="vip-comparison__cell vip-comparison__cell--basic vip-comparison__cell--header"
            :class="{ 'vip-comparison__cell--highlight': isBasicHighlight }"
          >
            <text class="vip-comparison__cell-text">
              {{ $t('vipComparison.basicVersion') }}
            </text>
          </view>
          <view
            class="vip-comparison__cell vip-comparison__cell--pro vip-comparison__cell--header"
            :class="{ 'vip-comparison__cell--highlight': isProHighlight }"
          >
            <text class="vip-comparison__cell-text">
              {{ $t('vipComparison.proVersion') }}
            </text>
          </view>
          <view
            class="vip-comparison__cell vip-comparison__cell--custom vip-comparison__cell--header"
            :class="{ 'vip-comparison__cell--highlight': isCustomHighlight }"
          >
            <text class="vip-comparison__cell-text">
              {{ $t('vipComparison.CustomVersion') }}
            </text>
          </view>
        </view>

        <view
          v-for="(item, itemIndex) in category.items"
          :key="itemIndex"
          class="vip-comparison__row"
          :class="{ 'vip-comparison__row--uneven': itemIndex % 2 !== 0 }"
        >
          <view class="vip-comparison__cell vip-comparison__cell--label">
            <text class="vip-comparison__cell-text">
              {{ item.label }}
            </text>
          </view>
          <view class="vip-comparison__cell vip-comparison__cell--free">
            <template v-if="typeof item.free === 'boolean'">
              <v-svg-icon v-if="item.free" icon="Check" size="36rpx" :color="appStore.semanticColor.state.success['500']" />
              <v-svg-icon v-else icon="Delete1" size="36rpx" :color="appStore.semanticColor.icon['400']" />
            </template>
            <template v-else>
              <text class="vip-comparison__cell-text">
                {{ item.free }}
              </text>
            </template>
          </view>
          <view class="vip-comparison__cell vip-comparison__cell--basic" :class="{ 'vip-comparison__cell--highlight': isBasicHighlight }">
            <template v-if="typeof item.basic === 'boolean'">
              <v-svg-icon v-if="item.basic" icon="Check" size="36rpx" :color="appStore.semanticColor.state.success['500']" />
              <v-svg-icon v-else icon="Delete1" size="36rpx" :color="appStore.semanticColor.icon['400']" />
            </template>
            <template v-else>
              <text class="vip-comparison__cell-text">
                {{ item.basic }}
              </text>
            </template>
          </view>
          <view class="vip-comparison__cell vip-comparison__cell--pro" :class="{ 'vip-comparison__cell--highlight': isProHighlight }">
            <template v-if="typeof item.pro === 'boolean'">
              <v-svg-icon v-if="item.pro" icon="Check" size="36rpx" :color="appStore.semanticColor.state.success['500']" />
              <v-svg-icon v-else icon="Delete1" size="36rpx" :color="appStore.semanticColor.icon['400']" />
            </template>
            <template v-else>
              <text class="vip-comparison__cell-text">
                {{ item.pro }}
              </text>
            </template>
          </view>
          <view class="vip-comparison__cell vip-comparison__cell--custom" :class="{ 'vip-comparison__cell--highlight': isCustomHighlight }">
            <template v-if="typeof item.custom === 'boolean'">
              <v-svg-icon v-if="item.custom" icon="Check" size="36rpx" :color="appStore.semanticColor.state.success['500']" />
              <v-svg-icon v-else icon="Delete1" size="36rpx" :color="appStore.semanticColor.icon['400']" />
            </template>
            <template v-else>
              <text class="vip-comparison__cell-text">
                {{ item.custom }}
              </text>
            </template>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.vip-comparison {
  width: 100%;
  background-color: var(--v-bg-000);

  .vip-comparison__title {
    padding: 0 32rpx;
    .text-body-2b();
    color: var(--v-text-950);

    .vip-comparison__title-text--brand {
      color: var(--v-primitive-brand-primary-500);
    }
  }

  .vip-comparison__category {
    width: 100%;
    border-top: 2rpx solid var(--v-border-100);

    .vip-comparison__category-header {
      display: flex;
      align-items: center;
      height: 96rpx;
      padding: 0 32rpx;
      // border: 2rpx solid var(--v-border-100);
      // border-bottom: none;

      .vip-comparison__category-title {
        .text-body-3b();
        color: var(--v-text-950);
      }
    }

    .vip-comparison__category-content {
      width: 100%;
      // border: 2rpx solid var(--v-border-100);
      // border-top: none;
    }
  }

  .vip-comparison__row {
    width: 100%;
    min-height: 96rpx;
    display: flex;
    align-items: stretch;
    // border-bottom: 2rpx solid var(--v-border-100);

    // &:last-child {
    //   border-bottom: none;
    // }
  }

  .vip-comparison__cell {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    .text-caption-1();
    color: var(--v-text-500);
    box-sizing: border-box;
    // border-right: 2rpx solid var(--v-border-100);

    // &:last-child {
    //   border-right: none;
    // }

    &.vip-comparison__cell--header {
      background-color: var(--v-bg-50);
      color: var(--v-text-500);
    }

    &.vip-comparison__cell--label {
      width: 232rpx;
      justify-content: center;
      padding-left: 32rpx;
      padding-right: 32rpx;
      // border-right: 2rpx solid var(--v-border-100);
    }

    &.vip-comparison__cell--custom {
      flex: 1;
    }

    &.vip-comparison__cell--pro {
      flex: 1;
    }

    &.vip-comparison__cell--basic {
      flex: 1;
    }

    &.vip-comparison__cell--free {
      flex: 1;
    }

    // 高亮样式 - 用于当前选中的会员版本
    &.vip-comparison__cell--highlight {
      background-color: var(--v-bg-brand-1-light);
      color: var(--v-text-950);
    }

    .vip-comparison__cell-text {
      .text-caption-2();
      color: var(--v-text-500);
      text-align: center;
      word-break: break-word;
    }
  }

  // 高亮列始终使用品牌色背景，不受奇偶行影响
  .vip-comparison__row .vip-comparison__cell--highlight {
    background-color: var(--v-bg-brand-1-light);
    color: var(--v-text-950);
  }

  // 权益列奇数行背景
  .vip-comparison__row--uneven .vip-comparison__cell--label {
    background-color: var(--v-bg-50);
  }

  // 机构版列奇数行背景（仅在非高亮时）
  .vip-comparison__row--uneven .vip-comparison__cell--custom:not(.vip-comparison__cell--highlight) {
    background-color: var(--v-bg-50);
  }

  // 专业版列奇数行背景（仅在非高亮时）
  .vip-comparison__row--uneven .vip-comparison__cell--pro:not(.vip-comparison__cell--highlight) {
    background-color: var(--v-bg-50);
  }

  // 基础版列奇数行背景（仅在非高亮时）
  .vip-comparison__row--uneven .vip-comparison__cell--basic:not(.vip-comparison__cell--highlight) {
    background-color: var(--v-bg-50);
  }

  // 免费版列奇数行背景
  .vip-comparison__row--uneven .vip-comparison__cell--free {
    background-color: var(--v-bg-50);
  }
}
</style>
