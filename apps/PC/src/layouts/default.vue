<script setup lang="ts">
import type { OpenValueClawOptions } from './components/StickyTool/floatingToolService'
import { useResizeObserver } from '@vueuse/core'
import TradeActivityBanner from '@/components/TradeActivityBanner'
import { FadeTransition } from '@/components/Transition'
import { useSetting } from '@/hooks/useSetting.ts'
import { clear, start } from '@/utils/layoutDialogQueue.ts'
import BenefitDialog from './components/BenefitDialog.vue'
import CampaignDialog from './components/CampaignDialog.vue'
import CommunityLeaderboardRewardDialog from './components/CommunityLeaderboardRewardDialog.vue'
import Footer from './components/Footer.vue'
import ForcePrompt from './components/ForcePrompt/index.vue'
import Header from './components/Header.vue'
import NoLoginDialog from './components/NoLoginDialog.vue'
import NotificationDialog from './components/NotificationDialog.vue'
import RiskDialog from './components/RiskDialog.vue'
import { floatingToolServiceKey } from './components/StickyTool/floatingToolService'
import Tutorial from './components/Tutorial/index.vue'
import UpdateDialog from './components/UpdateDialog.vue'
import VIPGuide from './components/VIPGuide.vue'

const HEADER_BAR_HEIGHT = 64
const headerOffset = ref(HEADER_BAR_HEIGHT)
const headerStackRef = useTemplateRef<HTMLElement>('headerStack')

useResizeObserver(headerStackRef, entries => {
  const entry = entries[0]
  if (!entry)
    return
  headerOffset.value = Math.max(HEADER_BAR_HEIGHT, Math.round(entry.contentRect.height))
})

onMounted(() => {
  start()
})

onUnmounted(() => {
  clear()
})

const route = useRoute()
const Alert = defineAsyncComponent(() => import('./components/Alert.vue'))
const AlertMessage = defineAsyncComponent(() => import('./components/AlertMessage'))
const StickyTool = defineAsyncComponent(() => import('./components/StickyTool'))
const stickyToolRef = useTemplateRef<InstanceType<typeof StickyTool>>('stickyTool')
const RiskWarning = defineAsyncComponent(() => import('./components/RiskWarning.vue'))

provide(floatingToolServiceKey, () => {
  const inst = stickyToolRef.value
  if (!inst)
    return null
  return {
    openAiAssistant: () => inst.openAiAssistant(),
    openValueClaw: (options?: OpenValueClawOptions) => inst.openValueClaw(options),
    openMarketAnalysis: () => inst.openMarketAnalysis(),
    openTrade: options => inst.openTrade(options)
  }
})

const versionCheckPassed = ref(false)

const loadAsyncComponents = computed(() => versionCheckPassed.value)
const isCommunityPage = computed(() => route.path.includes('/community'))

function onVersionCheckPass() {
  versionCheckPassed.value = true
}

const Drawer = defineAsyncComponent(() => import('./components/Drawer.vue'))
const drawerRef = useTemplateRef<InstanceType<typeof Drawer>>('drawer')

function handleOpenDrawer() {
  drawerRef.value?.open()
}

const SettingDialog = defineAsyncComponent(() => import('@/components/SettingDialog'))
const settingDialogRef = useTemplateRef<InstanceType<typeof SettingDialog>>('settingDialog')

const { onSetting } = useSetting()
onSetting(data => {
  settingDialogRef.value?.open(data)
})
</script>

<template>
  <div
    class="default"
    :style="{ '--header-height': `${headerOffset}px` }"
  >
    <t-layout>
      <t-content>
        <router-view v-slot="{ Component }">
          <FadeTransition>
            <component :is="Component" />
          </FadeTransition>
        </router-view>
      </t-content>
      <t-header>
        <div ref="headerStack" class="layout-header-stack">
          <div class="layout-header-bar">
            <Header @open-drawer="handleOpenDrawer" />
          </div>
          <TradeActivityBanner />
        </div>
      </t-header>
    </t-layout>
    <div v-if="!isCommunityPage" class="layout-footer">
      <RiskWarning class="riskWarning" />
      <Footer />
    </div>
    <template v-if="loadAsyncComponents">
      <Alert />
      <AlertMessage />
      <StickyTool ref="stickyTool" />
    </template>
    <UpdateDialog :weight="100" @pass="onVersionCheckPass" />
    <NotificationDialog :weight="200" />
    <ForcePrompt :weight="300" />
    <!--    <ToUserBenefitDialog :weight="400" /> -->
    <BenefitDialog :weight="400" />
    <Tutorial :weight="500" />
    <VIPGuide :weight="600" />
    <CampaignDialog :weight="700" />
    <RiskDialog :weight="800" />
    <CommunityLeaderboardRewardDialog :weight="900" />
    <NoLoginDialog :weight="1000" />
    <SettingDialog ref="settingDialog" />
    <Drawer ref="drawer" />
  </div>
</template>

<style scoped lang="less">
.default {
  min-width: 600px;
  overflow-x: hidden;

  .t-layout {
    @headerHeight: 64px;

    min-height: 100vh;
    padding-top: var(--header-height, @headerHeight);

    .t-layout__header {
      width: 100%;
      height: auto;
      display: block;
      background: var(--v-bg-000);
      position: fixed;
      top: 0;
      z-index: 40;
      overflow: visible;
    }

    .layout-header-stack {
      width: 100%;
      display: flex;
      flex-direction: column;
    }

    .layout-header-bar {
      height: @headerHeight;
      display: flex;
      align-items: center;
      background: var(--v-bg-000);
      border-bottom: 2px solid var(--v-border-50);
    }

    .t-layout__content {
      background: var(--v-bg-000);
    }
  }

  .layout-footer {
    border-top: 2px solid var(--v-border-100);
    border-bottom: 2px solid var(--v-border-100);
    background: var(--v-bg-000);

    .riskWarning {
      position: absolute;
      width: 100%;
    }
  }

  .footer {
    margin: 0 auto;
  }

  .bottom {
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 24px 0;
  }
}
</style>
