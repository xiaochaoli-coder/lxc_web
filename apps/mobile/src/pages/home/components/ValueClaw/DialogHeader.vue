<script setup lang="ts">
import type { Mode } from './types'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { getValueClawModeI18n } from './utils/modeLabels'

interface Props {
  expanded: boolean
  title: string
  mode: Mode | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  toggleSidebar: []
}>()

const appStore = useAppStore()
const statusBarPx = uni.getSystemInfoSync().statusBarHeight ?? 0

const statusBarStyle = {
  height: `${statusBarPx}px`,
  width: '100%'
}

const iconColor = computed(() => appStore.semanticColor.icon['brand-1'])

const modeTextColor = computed(() => {
  if (props.mode === 'strategy')
    return appStore.semanticColor.state.warning['500']
  if (props.mode === 'job')
    return appStore.semanticColor.state['brand-3']['500']
  return appStore.semanticColor.state.success['500']
})
</script>

<template>
  <view class="dialog-header">
    <view class="status-spacer" :style="statusBarStyle" />
    <view class="header-row">
      <view class="toggle-btn" @click="emit('toggleSidebar')">
        <SvgIcon
          icon="TableStack2"
          size="48"
          :color="iconColor"
          :fixed-color="false"
        />
      </view>
      <view class="header-title-wrap">
        <text class="header-title">
          {{ props.title }}
        </text>
        <text v-if="props.mode" class="header-mode" :style="{ color: modeTextColor }">
          {{ getValueClawModeI18n(props.mode, 'label') }}
        </text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.dialog-header {
  flex-shrink: 0;
  background: var(--v-bg-000);
  border-bottom: 1px solid var(--v-border-200);
}

.header-row {
  min-height: 104rpx;
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: 16rpx 24rpx;
  box-sizing: border-box;
}

.toggle-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64rpx;
  height: 64rpx;
  flex-shrink: 0;
}

.header-title-wrap {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.header-title {
  .text-body-3b();
  color: var(--v-text-950);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.header-mode {
  .text-caption-2();
  margin-top: 4rpx;
  white-space: nowrap;
}
</style>
