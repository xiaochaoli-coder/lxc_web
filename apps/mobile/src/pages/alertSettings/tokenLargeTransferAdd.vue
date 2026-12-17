<script setup lang="ts">
import CoinSearch from '@/components/CoinSearch'
import { $t } from '@/utils'
import TokenTrackingPopup from './components/TokenTrackingPopup.vue'

definePage({
  layout: false
})

const tokenTrackingPopupRef = ref<any>(null)

function handleClickItem(item: any) {
  tokenTrackingPopupRef.value.edit({
    ...item
  })
}

const router = useRouter()

function handleSuccess() {
  router.back()
}
</script>

<template>
  <uni-layout name="default" :refresh="false">
    <template #title>
      {{ $t('monitor.largeTokenTransfer') }}
    </template>
    <view class="h-full p-32rpx">
      <CoinSearch @click-item="handleClickItem" />
      <TokenTrackingPopup ref="tokenTrackingPopupRef" @success="handleSuccess" />
    </view>
  </uni-layout>
</template>

<style lang="scss" scoped></style>
