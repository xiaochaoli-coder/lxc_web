<script lang="tsx" setup>
import Refresh from '@/components/Refresh'
import { FadeTransition } from '@/components/Transition'
import TvChartPreload from '@/components/TvChartPreload/index.vue'
import { useChildrenPage } from '@/hooks/useChildrenPage'
import { useFullSwitch } from '@/hooks/useFullSwitch'
import { usePageLifecycle } from '@/hooks/useLifecycle'
import { usePointStayRouteStore } from '@/stores/pointStayRoute'
import { px2rpx } from '@/utils/mobile'
import AIGEMs from './components/AIGEMs'
// import Alerts from './components/Alerts'
import Home from './components/Home'
import { homeTabContextKey } from './components/Home/homeTabContext'
import My from './components/My/index.vue'
import Strategy from './components/Strategy'
import Tabbar from './components/Tabbar.vue'
import ValueClaw from './components/ValueClaw'

defineOptions({
  name: 'Home'
})

definePage({
  layout: false,
  style: {
    'disableScroll': true,
    'app-plus': {
      softinputMode: 'adjustResize'
    }
  }
})

const { isFullscreen } = useFullSwitch()

const tabbarHeight = ref(0)

function onTabbarLoad(e: UniNamespace.NodeInfo) {
  tabbarHeight.value = px2rpx(e.height!)
}

const styles = computed(() => ({
  '--tabbar-height': `${tabbarHeight.value}rpx`
}))

const curSubTab = ref<string | undefined>(undefined)
const pointNavIntent = ref<import('@/stores/pointStayRoute').PointHomeNavIntent | null>(null)

const pointStayRouteStore = usePointStayRouteStore()

const { currentPage, componentPage } = useChildrenPage<string>([
  { name: 'Home', value: 'Home', component: Home },
  { name: 'Strategy', value: 'Strategy', component: Strategy },
  { name: 'ValueClaw', value: 'ValueClaw', component: ValueClaw },
  { name: 'AIGEMs', value: 'AIGEMs', component: AIGEMs },
  // { name: 'Community', value: 'Community', component: Community },
  // { name: 'Alerts', value: 'Alerts', component: Alerts },
  { name: 'Me', value: 'Me', component: My }
], 'Home')

const refresherEnabled = computed(() => currentPage.value !== 'ValueClaw')

function applyHomeNavIntent() {
  const intent = pointStayRouteStore.consumeHomeNavIntent()
  if (!intent?.tab) return
  currentPage.value = intent.tab
  curSubTab.value = intent.subTab
  pointNavIntent.value = intent
  if (intent.tab === 'Home' && intent.subTab === 'Community' && intent.communityTab === 'featured') {
    void nextTick(() => {
      pointStayRouteStore.registerRoute('communityFeatured')
    })
  }
}

onLoad(() => {
  applyHomeNavIntent()
})

watch(currentPage, page => {
  if (page !== 'AIGEMs')
    pointStayRouteStore.clearRouteIfMatches('gemsFilters')
  if (page !== 'Home')
    pointStayRouteStore.clearRouteIfMatches('communityFeatured')
})

onHide(() => {
  pointStayRouteStore.clearRouteIfMatches('gemsFilters', 'communityFeatured')
})

function onTabbarChange() {
  curSubTab.value = undefined
}

provide(homeTabContextKey, {
  switchTab(tab: string, subTab?: string) {
    currentPage.value = tab
    curSubTab.value = subTab
  }
})

usePageLifecycle()
</script>

<template>
  <Refresh :refresher-enabled="refresherEnabled" :scrollable="refresherEnabled">
    <TvChartPreload />
    <view :style="styles" class="home">
      <FadeTransition>
        <component :is="componentPage" :cur-sub-tab="curSubTab" :point-nav-intent="pointNavIntent" />
      </FadeTransition>
    </view>
    <template v-if="!isFullscreen" #bottom>
      <Tabbar v-model="currentPage" @change="onTabbarChange" @load="onTabbarLoad" />
    </template>
  </Refresh>
</template>

<style lang="less" scoped>
.home {
  height: 100%;
}
</style>
