<script setup lang="ts">
import Popup from '@/components/Popup'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const emit = defineEmits<{ transfer: [], assetOverview: [] }>()
const visible = defineModel<boolean>({ required: true })
const appStore = useAppStore()
function handleTransfer() {
  visible.value = false
  emit('transfer')
}

function handleAssetOverview() {
  visible.value = false
  emit('assetOverview')
}
</script>

<template>
  <Popup
    v-model="visible"
    :header="false"
    position="bottom"
    :z-index="202"
    :safe-area-inset-bottom="true"
    :close-on-click-modal="true"
  >
    <view class="trade-more-popup">
      <view class="trade-more-popup__header">
        <text class="text-body-3b color-text-950">
          {{ $t('common.more') }}
        </text>
        <view class="trade-more-popup__close" @click="visible = false">
          <SvgIcon icon="Delete1" size="48" :color="appStore.semanticColor.icon['950']" />
        </view>
      </view>

      <view class="trade-more-popup__actions">
        <view
          class="trade-more-popup__action"
          hover-class="trade-more-popup__action--active"
          @click="handleTransfer"
        >
          <view class="trade-more-popup__action-icon">
            <SvgIcon icon="SwitchIcon" size="40" :color="appStore.semanticColor.icon['950']" />
          </view>
          <text class="trade-more-popup__action-label text-caption-1 color-text-950">
            {{ $t('user.tradeDialogTransfer') }}
          </text>
        </view>
        <view
          class="trade-more-popup__action"
          hover-class="trade-more-popup__action--active"
          @click="handleAssetOverview"
        >
          <view class="trade-more-popup__action-icon">
            <SvgIcon icon="UserWorkLaptop" size="40" :color="appStore.semanticColor.icon['950']" />
          </view>
          <text class="trade-more-popup__action-label text-caption-1 color-text-950">
            {{ $t('user.tradeDialogAssetOverview') }}
          </text>
        </view>
      </view>
    </view>
  </Popup>
</template>

<style scoped lang="less">
.trade-more-popup {
  box-sizing: border-box;
  width: 100%;
  padding: 32rpx;
  background: var(--v-bg-dialog-000);
  border-bottom: 2rpx solid var(--v-border-100);
}

.trade-more-popup__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.trade-more-popup__close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
}

.trade-more-popup__actions {
  display: flex;
  gap: 48rpx;
  margin-top: 32rpx;
}

.trade-more-popup__action {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 0;
  gap: 12rpx;
  box-sizing: border-box;
  padding: 16rpx 0;
}

.trade-more-popup__action--active,
.trade-more-popup__action:active {
  opacity: 0.6;
}

.trade-more-popup__action-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
}

.trade-more-popup__action-label {
  width: 100%;
  overflow: hidden;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
