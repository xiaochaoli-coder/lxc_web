<script setup lang="ts">
import CoinSearch from '@/components/CoinSearch'
import PriceTrackingPopup from './components/PriceTrackingPopup.vue'

definePage({
  layout: false
})

const priceTrackingPopupRef = ref<any>(null)

function handleClickItem(item: any) {
  priceTrackingPopupRef.value.edit(item)
}

const router = useRouter()

function handleSuccess() {
  router.back()
}
</script>

<template>
  <uni-layout name="default" :refresh="false">
    <template #title>
      {{ $t('monitor.priceTracking') }}
    </template>
    
    <view class="h-full p-32rpx">
      <CoinSearch @click-item="handleClickItem" />
      <PriceTrackingPopup ref="priceTrackingPopupRef" @success="handleSuccess" />
    </view>
  </uni-layout>
</template>

<style lang="scss" scoped></style>
