<script setup lang="ts">
import { UserRole } from '@valulu/enums'
import { FadeTransition } from '@/components/Transition'
import { usePointStayRouteStore } from '@/stores/pointStayRoute'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import { px2rpx } from '@/utils/mobile'
import Navbar from '../Navbar.vue'
import AiLongShort from './AILongShort.vue'
import MarketAnalysis from './MarketAnalysis.vue'
import TrackingSettings from './TrackingSettings.vue'
import Watchlist from './Watchlist.vue'

defineOptions({ name: 'AIGEMs' })

const props = defineProps<{
  curSubTab?: string
  pointNavIntent?: import('@/stores/pointStayRoute').PointHomeNavIntent | null
}>()

const userStore = useUserStore()
const pointStayRouteStore = usePointStayRouteStore()

interface TabItem {
  label: string
  value: string
}

const tabs = computed(() => [
  {
    label: $t('route.AILongShort'),
    value: 'AILongShort'
  },
  {
    label: $t('route.MarketAnalysis'),
    value: 'MarketAnalysis'
  },
  {
    label: $t('route.Watchlist'),
    value: 'Watchlist'
  },
  userStore.userRole === UserRole.VIP
    ? {
        label: $t('route.TrackingSettings'),
        value: 'TrackingSettings'
      }
    : null
].filter(Boolean) as Array<TabItem>)

function resolveSubTab(subTab?: string) {
  const tabList = tabs.value
  if (subTab && tabList.some(tab => tab.value === subTab))
    return subTab
  return tabList[0].value
}

const currentTab = ref(resolveSubTab(props.curSubTab))
const renderedTabs = reactive(new Set<string>())

watchEffect(() => {
  renderedTabs.add(currentTab.value)
})

watch(() => props.curSubTab, subTab => {
  currentTab.value = resolveSubTab(subTab)
})

watch(tabs, () => {
  if (!tabs.value.some(tab => tab.value === currentTab.value))
    currentTab.value = resolveSubTab(props.curSubTab)
})

watch(currentTab, tab => {
  if (tab !== 'AILongShort')
    pointStayRouteStore.clearRouteIfMatches('gemsFilters')
})

const navbarHeight = ref(0)

function onNavbarLoad(e: UniNamespace.NodeInfo) {
  navbarHeight.value = px2rpx(e.height!)
}

const styles = computed(() => ({
  paddingTop: `${navbarHeight.value}rpx`
}))
</script>

<template>
  <view class="AI-GEMs" :style="styles">
    <Navbar @load="onNavbarLoad">
      <wd-tabs
        v-model="currentTab"
        custom-class="primary-tabs"
        animated
        slidable="always"
      >
        <wd-tab
          v-for="item in tabs"
          :key="item.value"
          :title="item.label"
          :name="item.value"
        />
      </wd-tabs>
    </Navbar>
    <view class="AI-GEMs-content">
      <FadeTransition>
        <AiLongShort v-if="renderedTabs.has('AILongShort') && currentTab === 'AILongShort'" :point-nav-intent="props.pointNavIntent" />
        <MarketAnalysis v-else-if="renderedTabs.has('MarketAnalysis') && currentTab === 'MarketAnalysis'" />
        <Watchlist v-else-if="renderedTabs.has('Watchlist') && currentTab === 'Watchlist'" />
        <TrackingSettings v-else-if="renderedTabs.has('TrackingSettings') && currentTab === 'TrackingSettings'" />
      </FadeTransition>
    </view>
  </view>
</template>

<style scoped lang="less">
.AI-GEMs {
  height: calc(100vh - var(--tabbar-height));
  display: flex;
  flex-direction: column;

  :deep(.navbar) {
    padding-left: 0rpx !important;
  }

  .primary-tabs {
    width: 100%;

    :deep(.wd-tabs__nav) {
      border-bottom: none;
    }

    :deep(.wd-tabs__container) {
      display: none;
    }
  }

  &-content {
    flex: 1;
    overflow: hidden;
  }
}
</style>
