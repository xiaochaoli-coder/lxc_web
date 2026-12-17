<script setup lang="ts">
import type { ValueClawQuota } from '@valulu/api/valueClaw'
import type { ValueClawAccessBlockedReason } from './types'
import { SkeletonText } from '@/components/Skeleton'

interface Props {
  loading: boolean
  canUseChat: boolean
  blockedReason: ValueClawAccessBlockedReason | null
  quota: ValueClawQuota | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  cta: []
  buy: []
}>()

const remainQuotaText = computed(() => String(props.quota?.remainQuota ?? 0))

const blockedText = computed(() => {
  if (props.blockedReason === 'no_balance')
    return $t('valueClaw.blockedHasIdentityNoQuotaBody')
  if (props.blockedReason === 'vip_invalid')
    return $t('valueClaw.blockedNoIdentityHasQuotaBody')
  if (props.blockedReason === 'not_activated')
    return $t('valueClaw.blockedNoIdentityNoQuotaBody')
  return ''
})

const ctaText = computed(() => {
  if (props.blockedReason === 'no_balance')
    return $t('valueClaw.blockedHasIdentityNoQuotaCta')
  return $t('valueClaw.blockedNoIdentityNoQuotaCta')
})
</script>

<template>
  <view class="credit-panel">
    <template v-if="loading">
      <SkeletonText class="w-220rpx" font="text-caption-1b" />
      <SkeletonText class="mt-12rpx w-160rpx" font="text-caption-2" />
    </template>
    <template v-else-if="canUseChat">
      <view class="credit-row">
        <text class="token-label">
          {{ $t('valueClaw.tokenBalanceLabel') }}
        </text>
        <text class="token-value">
          {{ remainQuotaText }}
        </text>
      </view>
      <wd-button size="small" type="primary" block @click="emit('buy')">
        {{ $t('valueClaw.buyCredits') }}
      </wd-button>
    </template>
    <template v-else>
      <text class="blocked-text">
        {{ blockedText }}
      </text>
      <wd-button size="small" type="primary" block @click="emit('cta')">
        {{ ctaText }}
      </wd-button>
    </template>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.credit-panel {
  padding: 24rpx;
  border: 1px solid var(--v-border-200);
  background: var(--v-bg-50);
}

.credit-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 16rpx;
}

.token-label,
.blocked-text {
  .text-caption-2();
  color: var(--v-text-500);
}

.blocked-text {
  display: block;
  margin-bottom: 16rpx;
  line-height: 1.5;
}

.token-value {
  .text-caption-1b();
  color: var(--v-text-900);
}
</style>
