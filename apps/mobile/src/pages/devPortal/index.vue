<script setup lang="ts">
import { useUserStore } from '@/stores/user'
import { showLoginDialog } from '@/utils/alova'
import TokenBalance from './components/TokenBalance.vue'
import TokenDetails from './components/TokenDetails.vue'
import TokenFlowPopup from './components/TokenFlowPopup.vue'
import TokenUseChart from './components/TokenUseChart.vue'

definePage({
  layout: false
})

const userStore = useUserStore()
const tokenFlowRef = useTemplateRef<InstanceType<typeof TokenFlowPopup>>('tokenFlow')

function handleSelectBucket(id: number) {
  tokenFlowRef.value?.open(id)
}

onShow(() => {
  if (!userStore.isLogin) {
    showLoginDialog()
  }
})
</script>

<template>
  <uni-layout name="default" :refresh="false">
    <template #title>
      {{ $t('devPortal.valueClaw') }}
    </template>
    <scroll-view v-if="userStore.isLogin" class="dev-portal-page" :scroll-y="true">
      <TokenBalance />
      <TokenUseChart />
      <TokenDetails @select="handleSelectBucket" />
    </scroll-view>
    <view v-else class="dev-portal-page__empty">
      <v-empty />
    </view>
    <TokenFlowPopup ref="tokenFlow" />
  </uni-layout>
</template>

<style scoped lang="less">
.dev-portal-page {
  height: 100%;
  min-height: 100vh;
  background-color: var(--v-bg-000);

  &__empty {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 120rpx 32rpx;
  }
}
</style>
