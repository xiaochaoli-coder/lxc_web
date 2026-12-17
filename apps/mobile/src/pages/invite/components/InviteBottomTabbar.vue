<script setup lang="ts">
import type { MainTab } from '../types'
import type { Icon } from '@/components/SvgIcon'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const model = defineModel<MainTab>({
  default: 'invite'
})

const appStore = useAppStore()
const safeAreaBottom = `${uni.getWindowInfo().safeAreaInsets.bottom}px`

const tabs: Array<{
  value: MainTab
  icon: Icon
  labelKey: string
}> = [
  {
    value: 'invite',
    icon: 'Invitation',
    labelKey: 'my.invite'
  },
  {
    value: 'rebate',
    icon: 'CoinShare',
    labelKey: 'user.myCommission'
  }
]
</script>

<template>
  <view class="invite-tabbar" :style="{ paddingBottom: safeAreaBottom }">
    <view
      v-for="tab in tabs"
      :key="tab.value"
      class="invite-tabbar__item"
      @click="model = tab.value"
    >
      <SvgIcon
        :icon="tab.icon"
        size="48"
        :color="model === tab.value ? appStore.semanticColor.icon['950'] : appStore.semanticColor.icon['400']"
      />
      <text
        class="text-caption-2"
        :class="model === tab.value ? 'color-text-950' : 'color-text-400'"
      >
        {{ $t(tab.labelKey) }}
      </text>
    </view>
  </view>
</template>

<style scoped lang="less">
.invite-tabbar {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding-top: 16rpx;
  background: var(--v-bg-000);
  border-top: 1rpx solid var(--v-border-200);

  &__item {
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    gap: 8rpx;
    padding: 8rpx 0;
  }
}
</style>
