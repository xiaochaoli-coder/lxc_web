<script setup lang="tsx">
import Copy from '@/components/Copy'
import Tag from '@/components/Tag'
import { $t, addressEllipsis } from '@/utils'

interface Props {
  data: { [key: string]: any }
  hideType?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  hideType: false
})
</script>

<template>
  <view class="on-chain-tags">
    <Tag v-if="props.data.coinInfo.symbol" class="info">
      {{ props.data.coinInfo.symbol }}
    </Tag>
    <Tag v-if="!props.hideType" :class="props.data.fromExchangeName ? 'error' : 'success'">
      {{ props.data.fromExchangeName ? $t('common.withdraw') : $t('common.deposit') }}
    </Tag>
    <Tag v-if="props.data.addressInfo.address" class="tertiary">
      <view class="flex items-center gap-8rpx">
        <view class="text-caption-1b">
          {{ addressEllipsis(props.data.addressInfo.address) }}
        </view>
        <Copy :content="props.data.addressInfo.address" />
      </view>
    </Tag>
  </view>
</template>

<style scoped lang="less">
.on-chain-tags {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8rpx;

  @import '@valulu/alert-template/styles';
}
</style>
