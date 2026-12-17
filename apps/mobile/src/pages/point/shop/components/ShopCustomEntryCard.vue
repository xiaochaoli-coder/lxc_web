<script setup lang="ts">
import type { MallProductMemberType, MallShopConfig } from '@valulu/api/mall'

import { MallProductMemberType as MemberType } from '@valulu/api/mall'
import { $t } from '@/utils'
import {
  formatMallConfigNumber,
  getCustomStartingPoints,
  getMemberProductImage,
  getMemberTypeLabel
} from '../shopUtils'

interface Props {
  memberType: MallProductMemberType
  config: MallShopConfig | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  action: []
}>()

const memberLabel = computed(() => getMemberTypeLabel(props.memberType))
const isSvip = computed(() => props.memberType === MemberType.SVIP)
const startingPoints = computed(() => getCustomStartingPoints(props.config, props.memberType))
const memberProductImage = computed(() => getMemberProductImage(props.memberType))
const startingPointsLabel = computed(() => {
  const points = startingPoints.value
  if (points === null) return '--'
  return $t('points.shopCustomStartingFrom', { n: formatMallConfigNumber(points) })
})

function handleClick() {
  emit('action')
}
</script>

<template>
  <view
    class="shop-custom-entry"
    :class="isSvip && 'shop-custom-entry--svip'"
    @click="handleClick"
  >
    <view class="shop-custom-entry__media">
      <image
        class="shop-custom-entry__cover"
        :src="memberProductImage"
        :alt="memberLabel"
        mode="aspectFill"
      />
    </view>
    <view class="shop-custom-entry__body">
      <text class="shop-custom-entry__title text-caption-1 color-text-950">
        {{ $t('points.shopCustomEntryTitle', { member: memberLabel }) }}
      </text>
      <text class="shop-custom-entry__points text-caption-1 color-text-brand-1">
        {{ startingPointsLabel }}
      </text>
    </view>
  </view>
</template>

<style scoped lang="less">
.shop-custom-entry {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--v-bg-000);
  box-shadow: 0 2rpx 16rpx rgb(0 0 0 / 4%);

  &__media {
    position: relative;
    height: 200rpx;
    padding: 16rpx;
    box-sizing: border-box;
  }

  &__cover {
    width: 100%;
    height: 100%;
  }

  &__watermark {
    position: absolute;
    right: 24rpx;
    bottom: 8rpx;
    font-weight: 700;
    color: rgb(100 110 130 / 12%);
    pointer-events: none;
  }

  &__body {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 12rpx;
    padding: 20rpx 16rpx 24rpx;
  }

  &__title {
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }

  &__points {
    margin-top: auto;
  }
}
</style>
