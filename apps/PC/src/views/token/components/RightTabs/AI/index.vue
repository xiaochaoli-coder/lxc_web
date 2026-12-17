<script setup lang="ts">
// import { UserRole } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import DataInterpretation from './DataInterpretation.vue'
import {
  aiInterpretationTipKey,
  aiInterpretationWsKey,
  createAiInterpretationTipApi,
  createAiInterpretationWsApi
} from './interpretationContext'
import SignalInterpretation from './SignalInterpretation.vue'
import StrategyAnalysis from './StrategyAnalysis.vue'

enum AISubTab {
  DATA_INTERPRETATION = 'dataInterpretation',
  SIGNAL_INTERPRETATION = 'signalInterpretation',
  STRATEGY_ANALYSIS = 'strategyAnalysis'
}

interface RefreshablePanel {
  refreshIfStale: (options?: { notifyIfFresh?: boolean }) => boolean
  ensureLoaded: () => boolean
}

const userStore = useUserStore()
const appStore = useAppStore()
const router = useRouter()

/** 暂放开 VIP：登录即可使用；还原时改回下方 VIP 判断 */
const hasAiAccess = computed(() => true)
// /** VIP 及以上才可访问三者 AI 解读 */
// const hasAiAccess = computed(() =>
//   [UserRole.VIP, UserRole.VIP_PRO].includes(userStore.userRole)
// )

const tipApi = createAiInterpretationTipApi()
const wsApi = createAiInterpretationWsApi()
provide(aiInterpretationTipKey, tipApi)
provide(aiInterpretationWsKey, wsApi)

onUnmounted(() => {
  wsApi.disconnectStream()
})

const subTabs = computed(() => [
  {
    type: AISubTab.DATA_INTERPRETATION,
    name: $t('token.aiSubDataInterpretation')
  },
  {
    type: AISubTab.SIGNAL_INTERPRETATION,
    name: $t('token.aiSubSignalInterpretation')
  },
  {
    type: AISubTab.STRATEGY_ANALYSIS,
    name: $t('token.aiSubStrategyAnalysis')
  }
])

const activeSubTab = ref(AISubTab.DATA_INTERPRETATION)

const dataInterpretationRef = useTemplateRef<RefreshablePanel>('dataInterpretation')
const signalInterpretationRef = useTemplateRef<RefreshablePanel>('signalInterpretation')
const strategyAnalysisRef = useTemplateRef<RefreshablePanel>('strategyAnalysis')

function getActivePanel(): RefreshablePanel | null {
  switch (activeSubTab.value) {
    case AISubTab.DATA_INTERPRETATION:
      return dataInterpretationRef.value
    case AISubTab.SIGNAL_INTERPRETATION:
      return signalInterpretationRef.value
    case AISubTab.STRATEGY_ANALYSIS:
      return strategyAnalysisRef.value
    default:
      return null
  }
}

function goToLogin() {
  router.push('/login')
}

// function goUpgrade() {
//   router.push('/vip')
// }

watch([activeSubTab, hasAiAccess, () => userStore.isLogin], async () => {
  if (!userStore.isLogin || !hasAiAccess.value)
    return
  await nextTick()
  getActivePanel()?.ensureLoaded()
}, { immediate: true })
</script>

<template>
  <div class="ai-panel">
    <div class="ai-panel__header">
      <div class="ai-panel__tabs">
        <t-tabs v-model="activeSubTab" class="token-sub-tabs">
          <t-tab-panel
            v-for="item in subTabs"
            :key="item.type"
            :value="item.type"
            :label="item.name"
          />
        </t-tabs>
      </div>
    </div>

    <div v-if="userStore.isLogin && hasAiAccess" class="ai-panel__content">
      <DataInterpretation
        v-show="activeSubTab === AISubTab.DATA_INTERPRETATION"
        ref="dataInterpretation"
        class="ai-panel__pane"
      />
      <SignalInterpretation
        v-show="activeSubTab === AISubTab.SIGNAL_INTERPRETATION"
        ref="signalInterpretation"
        class="ai-panel__pane"
      />
      <StrategyAnalysis
        v-show="activeSubTab === AISubTab.STRATEGY_ANALYSIS"
        ref="strategyAnalysis"
        class="ai-panel__pane"
      />
    </div>

    <div v-else class="ai-panel__access-tip">
      <img
        src="@/assets/images/common/no-permission.png"
        alt=""
        class="tip-image"
      >
      <template v-if="!userStore.isLogin">
        <t-button style="margin-top: 8px;" @click="goToLogin">
          {{ $t('common.goToLogin') }}
        </t-button>
        <div class="mt-8px text-caption-1">
          <span>{{ $t('common.goToLoginTip') }}</span>
        </div>
      </template>
      <!-- VIP 限制恢复时取消下方注释，并去掉上方「仅登录」的 v-else 登录引导独占 -->
      <!--
      <template v-else>
        <div class="text-caption-1 color-text-500">
          {{ $t('common.pleaseUpgrade') }}
        </div>
        <t-button size="small" theme="primary" @click="goUpgrade">
          {{ $t('common.goUpgrade') }}
        </t-button>
      </template>
      -->
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.ai-panel {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  overflow: visible;

  &__header {
    display: flex;
    align-items: center;
    gap: 8px;
    padding-right: 16px;
    min-width: 0;
  }

  &__tabs {
    flex: 1 1 auto;
    min-width: 0;
    max-width: 100%;
    overflow-x: auto;
    overflow-y: hidden;
    .scrollbar();
  }

  &__history {
    flex: 0 0 auto;
  }

  .token-sub-tabs {
    padding: 0 16px;
    width: max-content;
    min-width: 100%;

    :deep(.t-tabs__header) {
      margin-bottom: 0;
    }

    :deep(.t-tabs__nav-item) {
      color: var(--v-text-500);
      white-space: nowrap;
    }

    :deep(.t-tabs__nav-item.t-is-active) {
      color: var(--v-text-950);
    }

    :deep(.t-tabs__nav-item-wrapper) {
      padding: 0px !important;
    }

    :deep(.t-tabs__nav-container::after) {
      display: none !important;
    }
  }

  &__content {
    flex: 1 1 auto;
    min-height: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  &__pane {
    flex: 1 1 auto;
    min-height: 0;
    height: 100%;
  }

  &__access-tip {
    position: sticky;
    top: 0;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    overflow: hidden;
    padding: 0 16px 16px;

    .tip-image {
      margin-top: 80px;
      width: 75%;
      max-width: 275px;
    }
  }
}
</style>
