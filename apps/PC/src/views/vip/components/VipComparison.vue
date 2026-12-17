<script setup lang="ts">
import { computed } from 'vue'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $t, formatTime } from '@/utils'

const appStore = useAppStore()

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
      { label: $t('vipComparison.opportunityTokens'), free: $t('vipComparison.countUnit', { count: 1 }), basic: $t('vipComparison.max3TokensDaily'), pro: $t('vipComparison.realtimeFullTokens'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.aiTrackingRealtimeMessages'), free: $t('vipComparison.allMessages8HoursAgo'), basic: $t('vipComparison.max3TokensDaily'), pro: $t('vipComparison.realtimeTokenMessages'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.aiTrackingHistoricalMessages'), free: $t('vipComparison.allMessages8HoursAgo'), basic: $t('vipComparison.allMessages8HoursAgo'), pro: $t('vipComparison.realtimeTokenMessages'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.aiTrackingRealtimePopups'), free: false, basic: $t('vipComparison.max3TokensDaily'), pro: $t('vipComparison.allNotifications'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.aiTrackingHistoricalTokens'), free: $t('vipComparison.allData'), basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') }
    ]
  },
  {
    title: $t('vipComparison.signals'),
    items: [
      { label: $t('vipComparison.martketAnalysis'), free: $t('vipComparison.allData8HoursAgo'), basic: $t('vipComparison.realtimeAllData'), pro: $t('vipComparison.realtimeAllData'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.aiTrackingHistory'), free: $t('vipComparison.allData8HoursAgo'), basic: $t('vipComparison.allData8HoursAgo'), pro: $t('vipComparison.realtimeAllData'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.onChainLargeTransactions'), free: $t('vipComparison.allData'), basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') }
    ]
  },
  {
    title: $t('vipComparison.tokenData'),
    items: [
      { label: $t('vipComparison.candlestickData'), free: $t('vipComparison.allData'), basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.basicInformation'), free: $t('vipComparison.allData'), basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.capitalAccumulation'), free: `${formatTime('m5')} / ${formatTime('m15')} / ${formatTime('m30')}`, basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.capitalFlowHistory'), free: `${formatTime('m5')} / ${formatTime('m15')} / ${formatTime('m30')}`, basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.tradingVolumeHistory'), free: `${formatTime('m5')} / ${formatTime('m15')} / ${formatTime('m30')}`, basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.mainForceCost'), free: $t('vipComparison.data6MonthsAgo'), basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.onChainAddresses'), free: $t('vipComparison.allData'), basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.onChainAddressAnalysis'), free: false, basic: false, pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.tokenFlowDirection'), free: `${formatTime('H1')} / ${formatTime('H4')} / ${formatTime('H8')}`, basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.aiTrackingHistory'), free: $t('vipComparison.allData8HoursAgo'), basic: $t('vipComparison.allData8HoursAgo'), pro: $t('vipComparison.realtimeAllData'), custom: $t('vipComparison.fullyCustomizable') }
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
      { label: $t('vipComparison.tokenFlowDirection'), free: `${formatTime('H1')} / ${formatTime('H4')} / ${formatTime('H8')}`, basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') }
    ]
  },
  {
    title: $t('vipComparison.capitalFlowData'),
    items: [
      { label: $t('vipComparison.mainCapital'), free: `${formatTime('m5')} / ${formatTime('m15')} / ${formatTime('m30')}`, basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.capitalFlowHistory'), free: `${formatTime('m5')} / ${formatTime('m15')} / ${formatTime('m30')}`, basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.tradingVolumeHistory'), free: `${formatTime('m5')} / ${formatTime('m15')} / ${formatTime('m30')}`, basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.sectorData'), free: `${formatTime('m5')} / ${formatTime('m15')} / ${formatTime('m30')}`, basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.capitalMarketCapRatio'), free: false, basic: $t('vipComparison.allData'), pro: $t('vipComparison.allData'), custom: $t('vipComparison.fullyCustomizable') }
    ]
  },
  {
    title: $t('vipComparison.customTracking'),
    items: [
      { label: $t('vipComparison.priceTracking'), free: false, basic: $t('vipComparison.fullyOpen'), pro: $t('vipComparison.fullyOpen'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.capitalTracking'), free: false, basic: $t('vipComparison.fullyOpen'), pro: $t('vipComparison.fullyOpen'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.tradingVolumeTracking'), free: false, basic: $t('vipComparison.fullyOpen'), pro: $t('vipComparison.fullyOpen'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.onChainTokenLargeTransactionTracking'), free: false, basic: $t('vipComparison.fullyOpen'), pro: $t('vipComparison.fullyOpen'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.onChainAddressLargeTransactionTracking'), free: false, basic: $t('vipComparison.fullyOpen'), pro: $t('vipComparison.fullyOpen'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.emailNotifications'), free: false, basic: $t('vipComparison.emailLimit300'), pro: $t('vipComparison.unlimited'), custom: $t('vipComparison.fullyCustomizable') },
      { label: $t('vipComparison.tgBotNotifications'), free: false, basic: $t('vipComparison.max3TokensDaily'), pro: $t('vipComparison.fullyOpen'), custom: $t('vipComparison.fullyCustomizable') }
    ]
  },
  {
    title: $t('vipComparison.custom'),
    items: [
      { label: $t('vipComparison.customFeatures'), free: false, basic: false, pro: false, custom: $t('vipComparison.fullyCustomizable') }
    ]
  }
])
</script>

<template>
  <div class="privilege-comparison-table">
    <div class="table-header">
      <div class="header-title">
        {{ $t('vipComparison.privilegeComparison') }}
      </div>
    </div>

    <div class="table-columns">
      <div class="column column-label" />
      <div class="column column-free">
        {{ $t('vipComparison.freeVersion') }}
      </div>
      <div class="column column-basic">
        {{ $t('vipComparison.basicVersion') }}
      </div>
      <div class="column column-pro">
        {{ $t('vipComparison.proVersion') }}
      </div>
      <div class="column column-pro">
        {{ $t('vipComparison.CustomVersion') }}
      </div>
    </div>

    <div v-for="(category, categoryIndex) in privilegeData" :key="categoryIndex" class="table-category">
      <div class="category-header">
        <div class="category-title">
          {{ category.title }}
        </div>
      </div>

      <div class="category-content">
        <div v-for="(item, itemIndex) in category.items" :key="itemIndex" class="privilege-row">
          <div class="cell cell-label">
            {{ item.label }}
          </div>
          <div class="cell cell-value cell-free">
            <template v-if="typeof item.free === 'boolean'">
              <SvgIcon v-if="item.free" icon="Check" :size="18" :color="appStore.semanticColor.state.success['500']" />
              <SvgIcon v-else icon="Delete1" :size="18" :color="appStore.semanticColor.icon['400']" />
            </template>
            <template v-else>
              {{ item.free }}
            </template>
          </div>
          <div class="cell cell-value cell-basic">
            <template v-if="typeof item.basic === 'boolean'">
              <SvgIcon v-if="item.basic" icon="Check" :size="18" :color="appStore.semanticColor.state.success['500']" />
              <SvgIcon v-else icon="Delete1" :size="18" :color="appStore.semanticColor.icon['400']" />
            </template>
            <template v-else>
              {{ item.basic }}
            </template>
          </div>
          <div class="cell cell-value cell-pro">
            <template v-if="typeof item.pro === 'boolean'">
              <SvgIcon v-if="item.pro" icon="Check" :size="18" :color="appStore.semanticColor.state.success['500']" />
              <SvgIcon v-else icon="Delete1" :size="18" :color="appStore.semanticColor.icon['400']" />
            </template>
            <template v-else>
              {{ item.pro }}
            </template>
          </div>
          <div class="cell cell-value cell-custom">
            <template v-if="typeof item.custom === 'boolean'">
              <SvgIcon v-if="item.custom" icon="Check" :size="18" :color="appStore.semanticColor.state.success['500']" />
              <SvgIcon v-else icon="Delete1" :size="18" :color="appStore.semanticColor.icon['400']" />
            </template>
            <template v-else>
              {{ item.custom }}
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.privilege-comparison-table {
  width: 1440px;
  max-width: 100%;
  margin: 0 auto;
  background: var(--v-bg-000);

  .table-header {
    background: var(--v-bg-50);
    border-bottom: 1px solid var(--v-border-100);
    padding: 24px 16px;

    .header-title {
      .text-body-1b();
      color: var(--v-text-600);
    }
  }

  .table-columns {
    display: flex;
    background: var(--v-bg-000);
    border-left: 1px solid var(--v-border-100);
    border-right: 1px solid var(--v-border-100);

    .column {
      width: 360px;
      height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
      .text-body-3b();
      border-right: 1px solid var(--v-border-100);

      &:last-child {
        border-right: none;
      }
    }

    .column-label {
      background: var(--v-bg-000);
    }

    .column-free {
      color: var(--v-text-950);
    }

    .column-basic {
      color: var(--v-text-950);
    }

    .column-pro {
      color: var(--v-text-brand-1);
    }
  }

  .table-category {
    .category-header {
      background: var(--v-bg-brand-1-light);
      padding: 8px 16px;

      .category-title {
        .text-body-3b();
        color: var(--v-text-950);
      }
    }

    .category-content {
      border-left: 1px solid var(--v-border-100);
      border-right: 1px solid var(--v-border-100);

      .privilege-row {
        display: flex;
        min-height: 48px;
        border-bottom: 1px solid var(--v-border-100);

        .cell {
          width: 360px;
          display: flex;
          align-items: center;
          padding: 8px 16px;
          .text-caption-1();
          color: var(--v-text-600);
        }

        .cell-label {
          justify-content: flex-start;
          border-right: 1px solid var(--v-border-100);
        }

        .cell-value {
          justify-content: center;
          border-right: 1px solid var(--v-border-100);

          &:last-child {
            border-right: none;
          }
        }
      }
    }
  }
}
</style>
