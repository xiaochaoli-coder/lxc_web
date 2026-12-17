<script setup lang="ts">
import type { Icon } from '@/components/SvgIcon'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t, openUrl } from '@/utils'
import { showLoginDialog } from '@/utils/alova'
import { LEARN_GITBOOK_HOME_URL } from '@/utils/learnGitbook'
import { homeTabContextKey } from '../homeTabContext'

interface QuickEntryItem {
  titleKey: string
  icon: Icon
  onClick: () => void
}

const appStore = useAppStore()
const userStore = useUserStore()
const router = useRouter()
const homeTabContext = inject(homeTabContextKey, null)

function switchHomeTab(tab: string, subTab?: string) {
  homeTabContext?.switchTab(tab, subTab)
}

function openMobilePage(path: string, needLogin: boolean = false) {
  if (needLogin && !userStore.isLogin) {
    showLoginDialog()
    return
  }
  router.push(path)
}
const entries: QuickEntryItem[] = [
  {
    titleKey: 'home.quickEntry.marketAnalysis',
    icon: 'PieChart',
    onClick: () => switchHomeTab('AIGEMs', 'MarketAnalysis')
  },
  {
    titleKey: 'home.quickEntry.fundData',
    icon: 'GraphIncrease',
    onClick: () => router.push('/pages/dataPage/index?tab=FundFlow')
  },
  {
    titleKey: 'home.quickEntry.onChainData',
    icon: 'OnChain',
    onClick: () => router.push('/pages/dataPage/index?tab=OnChain')
  },
  {
    titleKey: 'route.StrategyList',
    icon: 'Crown',
    onClick: () => switchHomeTab('Strategy')
  },
  {
    titleKey: 'home.quickEntry.apiTrading',
    icon: 'Api',
    onClick: () => openMobilePage('/pages/tradeAPI/index', true)
  },
  {
    titleKey: 'home.quickEntry.referralFriends',
    icon: 'GiveGift',
    onClick: () => openMobilePage('/pages/invite/index')
  },
  {
    titleKey: 'home.quickEntry.valueClaw',
    icon: 'AiChipRobot',
    onClick: () => switchHomeTab('ValueClaw')
  },
  {
    titleKey: 'home.quickEntry.taskCenter',
    icon: 'CoinsStack',
    onClick: () => openMobilePage('/pages/point/index', true)
  },
  {
    titleKey: 'home.quickEntry.vip',
    icon: 'Crown',
    onClick: () => openMobilePage('/pages/vip/index')
  },
  {
    titleKey: 'home.quickEntry.learnNav',
    icon: 'BulletinBoard',
    onClick: () => openUrl(LEARN_GITBOOK_HOME_URL)
  }
]
</script>

<template>
  <view class="quick-entry">
    <view
      v-for="item in entries"
      :key="item.titleKey"
      class="quick-entry__item"
      @click="item.onClick"
    >
      <view class="quick-entry__icon-wrap">
        <SvgIcon
          :icon="item.icon"
          size="40"
          :color="appStore.semanticColor.icon['brand-1']"
        />
      </view>
      <text class="quick-entry__label text-caption-1 color-text-950">
        {{ $t(item.titleKey) }}
      </text>
    </view>
  </view>
</template>

<style scoped lang="less">
.quick-entry {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  row-gap: 32rpx;
  margin-top: 32rpx;

  &__item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16rpx;
    min-width: 0;
  }

  &__icon-wrap {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 72rpx;
    height: 72rpx;
    border-radius: 36rpx;
    background: var(--v-bg-brand-1-light);
  }

  &__label {
    max-width: 100%;
    text-align: center;
    word-break: normal;
    overflow-wrap: break-word;
  }
}
</style>
