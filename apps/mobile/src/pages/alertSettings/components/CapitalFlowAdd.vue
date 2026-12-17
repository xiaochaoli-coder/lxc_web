<script setup lang="ts">
import CoinSearch from '@/components/CoinSearch'
import CapitalFlowPopup from './CapitalFlowPopup.vue'

const props = defineProps<{
  type: 'INFLOW' | 'VOLUME'
}>()

const capitalFlowPopupRef = ref<any>(null)

function handleClickItem(item: any) {
  capitalFlowPopupRef.value.edit(item)
}

const router = useRouter()

function handleSuccess() {
  router.back()
}
</script>

<template>
  <view class="h-full p-32rpx">
    <CoinSearch @click-item="handleClickItem" />
    <CapitalFlowPopup ref="capitalFlowPopupRef" :type="type" @success="handleSuccess" />
  </view>
</template>

<style lang="scss" scoped></style>
