<script setup lang="tsx">
import Copy from '@/components/Copy'
import Tag from '@/components/Tag'
import { $t, addressEllipsis } from '@/utils'

interface Props {
  data: { [key: string]: any }
}

const props = withDefaults(defineProps<Props>(), {})
</script>

<template>
  <view class="on-chain-tags">
    <Tag v-if="props.data.coinInfo.symbol" class="info">
      {{ props.data.coinInfo.symbol }}
    </Tag>
    <Tag :class="props.data.fromExchangeName ? 'error' : 'success'">
      {{ props.data.fromExchangeName ? $t('common.withdraw') : $t('common.deposit') }}
    </Tag>
    <Tag v-if="props.data.addressInfo.address" class="tertiary">
      <div class="flex items-center gap-4px">
        <div class="text-caption-1b">
          {{ addressEllipsis(props.data.addressInfo.address) }}
        </div>
        <Copy :content="props.data.addressInfo.address" />
      </div>
    </Tag>
  </view>
</template>

<style scoped lang="less">
.on-chain-tags {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;

  @import '@valulu/alert-template/styles';
}
</style>
