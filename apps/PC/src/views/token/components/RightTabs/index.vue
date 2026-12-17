<script setup lang="ts">
import { useUserStore } from '@/stores/user'
import AITracking from '../AITracking.vue'
import AI from './AI/index.vue'
import StrategyCopy from './StrategyCopy.vue'
import Trade from './Trade.vue'

enum RightTab {
  TRADE = 'trade',
  AI_SIGNAL = 'aiSignal',
  AI = 'ai',
  STRATEGY_COPY = 'strategyCopy'
}

const tabs = computed(() => [
  { type: RightTab.TRADE, name: $t('token.rightTabTrade') },
  { type: RightTab.AI_SIGNAL, name: $t('token.aiSignal') },
  { type: RightTab.AI, name: $t('token.rightTabAI') }
  // { type: RightTab.STRATEGY_COPY, name: $t('token.rightTabStrategyCopy') }
])

const activeTab = ref(RightTab.TRADE)
const userStore = useUserStore()
const router = useRouter()

function changeTab(tab: RightTab) {
  activeTab.value = tab
}

function goToLogin() {
  router.push('/login')
}
</script>

<template>
  <div
    class="right-tabs"
    :class="activeTab === RightTab.AI_SIGNAL && 'is-fill-height'"
  >
    <div class="right-tabs__nav">
      <t-button
        v-for="item in tabs"
        :key="item.type"
        class="cursor-pointer"
        :variant="activeTab === item.type ? 'base' : 'outline'"
        @click="changeTab(item.type)"
      >
        {{ item.name }}
      </t-button>
    </div>

    <div v-if="userStore.isLogin" class="right-tabs__content">
      <Trade v-if="activeTab === RightTab.TRADE" />
      <AITracking v-if="activeTab === RightTab.AI_SIGNAL" class="h-full min-h-0" />
      <AI v-else-if="activeTab === RightTab.AI" />
      <StrategyCopy v-else-if="activeTab === RightTab.STRATEGY_COPY" />
    </div>
    <div v-else class="login-required-tip">
      <img
        src="@/assets/images/common/no-permission.png"
        alt=""
        class="tip-image"
      >
      <t-button style="margin-top: 8px;" @click="goToLogin">
        {{ $t('common.goToLogin') }}
      </t-button>
      <div class="mt-8px text-caption-1">
        <span>{{ $t('common.goToLoginTip') }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.right-tabs {
  flex: 1;
  min-height: 100%;
  display: flex;
  flex-direction: column;
  /* 允许 AI SSE 等内容自然撑高，由外层 token-page-body 同步整体高度 */
  overflow: visible;

  &.is-fill-height {
    height: 100%;
    min-height: 0;
    overflow: hidden;

    .right-tabs__content {
      flex: 1 1 0;
      min-height: 0;
      overflow: hidden;
    }
  }

  &__nav {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 16px 16px 8px 16px;
    :deep(.t-button) {
      height: 32px;
    }
    :deep(.t-button__text) {
      font-size: 14px;
    }
  }

  &__content {
    flex: 1 0 auto;
    min-height: 0;
    overflow: visible;
  }
}
.login-required-tip {
  position: sticky;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  width: min(calc(100vw - 40px), 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  overflow: hidden;

  .tip-image {
    margin-top: 80px;
    width: 75%;
  }
}
</style>
