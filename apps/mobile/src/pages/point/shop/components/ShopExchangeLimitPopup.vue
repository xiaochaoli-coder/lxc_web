<script setup lang="ts">
import type { ShopExchangeLimitReason } from '../shopUtils'
import { $t } from '@/utils'

const visible = ref(false)
const reason = ref<ShopExchangeLimitReason | null>(null)
const router = useRouter()

const isVipToSvip = computed(() => reason.value === 'vip-to-svip')

function open(limitReason: ShopExchangeLimitReason) {
  reason.value = limitReason
  visible.value = true
}

function close() {
  visible.value = false
}

function handleUpgrade() {
  close()
  router.push('/pages/vip/index')
}

defineExpose({ open, close })
</script>

<template>
  <wd-popup
    v-model="visible"
    position="center"
    custom-class="shop-limit-popup"
    closable
    @close="close"
  >
    <view class="shop-limit-popup__inner">
      <view class="text-body-3b color-text-950 mb-16rpx">
        {{ $t('points.shopExchangeTitle') }}
      </view>
      <text v-if="isVipToSvip" class="mt-24rpx text-caption-1 color-text-600">
        {{ $t('points.shopLimitVipToSvip') }}
        <text class="color-text-brand-1">
          {{ $t('points.shopLimitUpgradeSvip') }}
        </text>
      </text>
      <text v-else class="mt-24rpx text-caption-1 color-text-600">
        {{ $t('points.shopLimitSvipToVip') }}
      </text>
      <view class="shop-limit-popup__actions mt-48rpx">
        <wd-button type="info" plain @click="close">
          {{ isVipToSvip ? $t('points.shopCancel') : $t('points.shopLimitDismiss') }}
        </wd-button>
        <wd-button v-if="isVipToSvip" type="primary" @click="handleUpgrade">
          {{ $t('points.shopGoUpgrade') }}
        </wd-button>
        <wd-button v-else type="primary" @click="close">
          {{ $t('points.shopConfirm') }}
        </wd-button>
      </view>
    </view>
  </wd-popup>
</template>

<style scoped lang="less">
.shop-limit-popup {
  &__inner {
    width: 600rpx;
    padding: 32rpx;
    box-sizing: border-box;
  }

  &__actions {
    display: flex;
    justify-content: flex-end;
    gap: 16rpx;
  }
}
</style>
