<script setup lang="ts">
import type { ContractAddress } from '@valulu/api/track'
import { useAppStore } from '@/stores/app'
import { addressEllipsis, centerEllipsis } from '@/utils'

const props = defineProps<{
  contractAddresses: ContractAddress[]
}>()

const contractAddress = defineModel<ContractAddress>()

const appStore = useAppStore()

const visible = ref(false)

watch(
  () => props.contractAddresses,
  newVal => {
    contractAddress.value = newVal[0]
  },
  {
    immediate: true
  }
)

function handleSelect(item: ContractAddress) {
  contractAddress.value = item
  visible.value = false
}
</script>

<template>
  <v-popup v-model="visible" title="选择地址">
    <template #activator="{ props: activatorProps }">
      <view v-if="contractAddress" class="flex items-center gap-4rpx" v-bind="activatorProps">
        <v-chain-icon :chain-name="contractAddress.chainName" size="36rpx" />
        <text class="text-caption-1b color-text-950">
          {{ addressEllipsis(contractAddress.contractAddress) }}
        </text>
        <v-copy :content="contractAddress.contractAddress" size="40rpx" />
        <view class="w-40rpx h-40rpx flex justify-center items-center bg-bg-100">
          <v-svg-icon icon="TaillessLineArrowDown1" size="32rpx" :color="appStore.semanticColor.icon['600']" />
        </view>
      </view>
    </template>
    <template #default>
      <scroll-view class="h-[1176rpx]" :scroll-y="true">
        <view class="flex flex-col gap-24rpx">
          <view
            v-for="item in props.contractAddresses"
            :key="item.contractAddress"
            class="p-x-32rpx h-96rpx flex items-center gap-12rpx"
            :class="{ active: contractAddress?.chainName === item.chainName }"
            @click="handleSelect(item)"
          >
            <v-chain-icon :chain-name="item.chainName" size="64rpx" />
            <view>
              <view class="text-body-3b color-text-950">
                {{ item.chainName }}
              </view>
              <view class="text-caption-1 color-text-500 flex items-center">
                {{ centerEllipsis(item.contractAddress, 12) }}
                <v-copy :content="item.contractAddress" size="40rpx" />
              </view>
            </view>
          </view>
        </view>
      </scroll-view>
    </template>
  </v-popup>
</template>

<style scoped lang="scss">
.active {
  background: var(--v-bg-50);
}
</style>
