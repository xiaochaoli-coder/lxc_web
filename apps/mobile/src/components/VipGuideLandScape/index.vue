<script setup lang="ts">
import ConfigProvider from '@/layouts/components/ConfigProvider.vue'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const visible = ref(false)
const router = useRouter()

function open() {
  visible.value = true
}

function close() {
  visible.value = false
}

const appStore = useAppStore()

defineExpose({
  open,
  close
})
</script>

<template>
  <wd-root-portal>
    <ConfigProvider>
      <wd-overlay :z-index="100" :show="visible" @click="close">
        <view class="vip-guide-modal">
          <view class="header color-text-950">
            {{ $t('common.pleaseUpgrade') }}
          </view>
          <view class="content color-text-600">
            <image src="/static/images/common/no-permission.png" class="mb-10rpx w-80rpx" mode="widthFix" />
            <view class="mb-10rpx color-text-700">
              {{ $t('common.upgradeMore') }}
            </view>
          </view>
          <view class="footer flex align-center">
            <wd-button style="min-width: unset;" class="flex-1" type="info">
              {{ $t('common.cancel') }}
            </wd-button>
            <wd-button style="min-width: unset;" class="flex-1" type="primary" @click="router.push('/pages/vip/index')">
              {{ $t('common.goUpgrade') }}
            </wd-button>
          </view>
        </view>
      </wd-overlay>
    </ConfigProvider>
  </wd-root-portal>
</template>

<style scoped lang="less">
.wd-overlay {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.vip-guide-modal {
  width: 260rpx;
  max-height: 200rpx;
  background-color: var(--v-bg-dialog-000);
  .header {
    height: 35rpx;
    font-size: 16rpx;
    font-weight: 600;
    padding: 10px 0px 0px 10px;
  }
  .content {
    height: 120rpx;
    font-size: 16rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .footer {
    height: 45rpx;
    font-size: 16rpx;
    .wd-button {
      height: 45rpx !important;
      font-size: 16rpx !important;
    }
  }
}
</style>
