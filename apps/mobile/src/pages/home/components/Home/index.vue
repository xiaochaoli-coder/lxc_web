<script setup lang="ts">
import type { PointHomeNavIntent } from '@/stores/pointStayRoute'
import { getRefreshPaging } from '@/components/Refresh/useRefreshPaging'
import SvgIcon from '@/components/SvgIcon'
import { useElementReachTop } from '@/hooks/useElementReachTop'
import { useComponentLifecycle } from '@/hooks/useLifecycle'
import { useAppStore } from '@/stores/app'
import { usePointStayRouteStore } from '@/stores/pointStayRoute'
import { px2rpx, rpx2px } from '@/utils/mobile'
import Navbar from '../Navbar.vue'
import AITracking from './components/AITracking'
import Community from './components/Community'
import MyTracking from './components/MyTracking'
import OnChain from './components/OnChain'
import OverallTrend from './components/OverallTrend.vue'
import PromoBanner from './components/PromoBanner.vue'
import QuickEntry from './components/QuickEntry.vue'
import { homeExtraPageContextKey } from './homeExtraPageContext'

const props = defineProps<{
  curSubTab?: string
  pointNavIntent?: PointHomeNavIntent | null
}>()

const appStore = useAppStore()
const router = useRouter()
const route = useRoute()
const pointStayRouteStore = usePointStayRouteStore()

type HomeSubTab = 'Community' | 'AITracking' | 'OnChain' | 'MyTracking'

const HOME_SUB_TABS: HomeSubTab[] = ['Community', 'AITracking', 'OnChain', 'MyTracking']

function resolveHomeSubTab(subTab?: string): HomeSubTab {
  if (subTab && HOME_SUB_TABS.includes(subTab as HomeSubTab))
    return subTab as HomeSubTab
  return 'Community'
}

const currentHomeTab = ref<HomeSubTab>(resolveHomeSubTab(props.curSubTab ?? props.pointNavIntent?.subTab))

const homeTabRenderSet = reactive(new Set<HomeSubTab>())

watchEffect(() => {
  homeTabRenderSet.add(currentHomeTab.value)
})

const DEFAULT_TABS_NAV_HEIGHT_RPX = 64

const navbarHeight = ref('0')
const navbarHeightPx = ref(0)
const tabsNavHeight = ref(`${DEFAULT_TABS_NAV_HEIGHT_RPX}rpx`)
const tabsNavHeightPx = ref(rpx2px(DEFAULT_TABS_NAV_HEIGHT_RPX))

function onNavbarLoad(e: UniNamespace.NodeInfo) {
  navbarHeightPx.value = e.height ?? 0
  navbarHeight.value = `${px2rpx(e.height!)}rpx`
  void nextTick(measureTabsNavHeight)
}

async function measureTabsNavHeight() {
  const instance = getCurrentInstance()
  if (!instance) return

  await new Promise<void>(resolve => {
    uni.createSelectorQuery()
      .in(instance)
      .select('.home-tab__tabs .wd-tabs__nav')
      .boundingClientRect(node => {
        if (node && !Array.isArray(node) && node.height) {
          tabsNavHeightPx.value = node.height
          tabsNavHeight.value = `${px2rpx(node.height)}rpx`
        }
        resolve()
      })
      .exec()
  })
}

onMounted(() => {
  void nextTick(measureTabsNavHeight)
})

/**
 * 布局高度不能跟键盘联动的 100vh/windowHeight：
 * 社区编辑页（webview）唤起键盘时，栈底首页会被改窗高；
 * 若把矮窗高写进 layoutViewportHeight，extra-page 变短 → 外层提前滚到底，
 * 但 .extra-page 未到顶（isExtraPageAtTop=false），内层列表也不能滚，形成卡死。
 *
 * 策略：同宽度下只接受窗高变大（键盘收起）；变矮一律忽略。横竖屏（宽度变化）才重置。
 * 从编辑页返回时强制用当前满屏窗高抬升快照。
 */
const systemInfo = uni.getSystemInfoSync()
const layoutViewportHeightPx = ref(systemInfo.windowHeight)
let lastWindowWidth = systemInfo.windowWidth

function readWindowSize() {
  const info = uni.getSystemInfoSync()
  return {
    width: info.windowWidth,
    height: info.windowHeight
  }
}

/** 只抬升、不压低；横竖屏时用新窗高覆盖 */
function applyLayoutViewportHeight(height: number, options?: { force?: boolean }) {
  if (options?.force || height > layoutViewportHeightPx.value) {
    layoutViewportHeightPx.value = height
  }
}

function syncLayoutViewportHeightFromSystem(options?: { force?: boolean }) {
  const { width, height } = readWindowSize()
  lastWindowWidth = width
  applyLayoutViewportHeight(height, options)
}

function onWindowResize(res: { size?: { windowWidth?: number, windowHeight?: number } }) {
  const { width: fallbackWidth, height: fallbackHeight } = readWindowSize()
  const width = res.size?.windowWidth ?? fallbackWidth
  const height = res.size?.windowHeight ?? fallbackHeight

  if (width !== lastWindowWidth) {
    lastWindowWidth = width
    applyLayoutViewportHeight(height, { force: true })
    return
  }

  // 键盘弹起变矮：忽略；键盘收起变高：抬升快照
  applyLayoutViewportHeight(height)
}

uni.onWindowResize(onWindowResize)

const layoutViewportHeight = computed(() => `${layoutViewportHeightPx.value}px`)

const extraPageTopOffsetPx = computed(() => navbarHeightPx.value + tabsNavHeightPx.value)

const tabsStickyTop = computed(() => `${navbarHeightPx.value}px`)

/** hide 期间冻结外层滚动感知，返回时再恢复离开前的 scrollTop */
const outerScrollActive = ref(true)
let savedOuterScrollTop = 0
let hasLeftHomeOnce = false
let restoreOuterScrollTimer: ReturnType<typeof setTimeout> | null = null

const {
  isReachTop: isExtraPageAtTop,
  checkReachTop: checkExtraPageReachTop,
  resetOuterScrollPin,
  getLastScrollTop,
  setLastScrollTop
} = useElementReachTop({
  selector: '.extra-page',
  topOffsetPx: extraPageTopOffsetPx,
  lockOuterScroll: true,
  enabled: outerScrollActive
})

const { onShow, onHide } = useComponentLifecycle()

onHide(() => {
  hasLeftHomeOnce = true
  savedOuterScrollTop = getLastScrollTop()
  outerScrollActive.value = false
  resetOuterScrollPin()
  if (restoreOuterScrollTimer) {
    clearTimeout(restoreOuterScrollTimer)
    restoreOuterScrollTimer = null
  }
})

onShow(() => {
  if (!hasLeftHomeOnce) return
  const target = savedOuterScrollTop
  if (restoreOuterScrollTimer) clearTimeout(restoreOuterScrollTimer)
  // 先按当前系统窗高抬升布局高度，避免仍用键盘矮高度算 extra-page
  syncLayoutViewportHeightFromSystem()
  // 等键盘收起与 webview 销毁后的布局稳定，再写回外层滚动，并再次校正高度
  restoreOuterScrollTimer = setTimeout(() => {
    restoreOuterScrollTimer = null
    syncLayoutViewportHeightFromSystem()
    getRefreshPaging()?.scrollToY(target, 0, false)
    setLastScrollTop(target)
    resetOuterScrollPin()
    outerScrollActive.value = true
    nextTick(() => checkExtraPageReachTop())
  }, 200)
})

onUnmounted(() => {
  uni.offWindowResize(onWindowResize)
  if (restoreOuterScrollTimer) {
    clearTimeout(restoreOuterScrollTimer)
    restoreOuterScrollTimer = null
  }
})

provide(homeExtraPageContextKey, {
  isExtraPageAtTop,
  checkExtraPageReachTop
})

defineExpose({
  isExtraPageAtTop,
  checkExtraPageReachTop
})

const styles = computed(() => ({
  paddingTop: navbarHeight.value
}))

function handleToSearch() {
  router.push({
    path: 'pages/search/index'
  })
}

function handleToNotification() {
  router.push('/pages/notification/index')
}

const options = computed(() => [
  {
    value: 'Community' as const,
    label: $t('home.tabs.community')
  },
  {
    value: 'AITracking' as const,
    label: $t('home.tabs.aiTracking')
  },
  {
    value: 'OnChain' as const,
    label: $t('home.tabs.onChain')
  },
  {
    value: 'MyTracking' as const,
    label: $t('home.tabs.myTracking')
  }
])

watch(() => props.curSubTab, subTab => {
  currentHomeTab.value = resolveHomeSubTab(subTab)
})

watch(
  () => props.pointNavIntent?.subTab,
  subTab => {
    if (subTab && HOME_SUB_TABS.includes(subTab as HomeSubTab))
      currentHomeTab.value = subTab as HomeSubTab
  },
  { immediate: true }
)

watch(currentHomeTab, tab => {
  if (tab !== 'Community')
    pointStayRouteStore.clearRouteIfMatches('communityFeatured')
})
</script>

<template>
  <view class="home-tab" :style="styles">
    <view class="home-tab__body">
      <view class="px-32rpx">
        <PromoBanner />
        <QuickEntry />
        <OverallTrend />
      </view>
      <wd-tabs v-model="currentHomeTab" custom-class="home-tab__tabs mt-32rpx" animated slidable="always">
        <wd-tab v-for="item in options" :key="item.value" :title="item.label" :name="item.value" />
      </wd-tabs>
      <view class="extra-page">
        <Community
          v-if="homeTabRenderSet.has('Community') && currentHomeTab === 'Community'"
          :point-nav-intent="pointNavIntent"
        />
        <AITracking v-if="homeTabRenderSet.has('AITracking') && currentHomeTab === 'AITracking'" />
        <OnChain v-if="homeTabRenderSet.has('OnChain') && currentHomeTab === 'OnChain'" />
        <MyTracking v-if="homeTabRenderSet.has('MyTracking') && currentHomeTab === 'MyTracking'" />
      </view>
    </view>
    <Navbar :search="false" @load="onNavbarLoad">
      <text class="text-headline-4 color-text-950">
        ValueScan
      </text>
      <template #extra>
        <view class="flex items-center gap-32rpx">
          <SvgIcon
            icon="MagnifyingGlass"
            size="48"
            :color="appStore.semanticColor.icon['950']"
            @click="handleToSearch"
          />
          <SvgIcon
            icon="BellNotification"
            size="48"
            :color="appStore.semanticColor.icon['950']"
            @click="handleToNotification"
          />
        </view>
      </template>
    </Navbar>
  </view>
</template>

<style scoped lang="less">
.home-tab {
  height: calc(v-bind(layoutViewportHeight) - var(--tabbar-height));
  background: var(--v-bg-000);

  &__body {
    padding: 16rpx 0 var(--tabbar-height);
    min-height: calc(v-bind(layoutViewportHeight) - v-bind(navbarHeight));
    background: var(--v-bg-000);
  }

  :deep(.home-tab__tabs) {
    .wd-tabs__nav {
      position: sticky;
      top: v-bind(tabsStickyTop);
      z-index: 99;
      background: var(--v-bg-000);
    }

    .wd-tabs__container {
      display: none;
    }
  }

  .extra-page {
    --extra-page-height: calc(
      v-bind(layoutViewportHeight) - var(--tabbar-height) - v-bind(navbarHeight) - v-bind(tabsNavHeight)
    );
    height: var(--extra-page-height);
  }
}
</style>
