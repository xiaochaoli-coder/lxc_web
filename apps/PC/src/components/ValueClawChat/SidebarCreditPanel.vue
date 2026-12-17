<script setup lang="ts">
import type { ValueClawQuota } from '@valulu/api/valueClaw'
import type { ValueClawAccessBlockedReason } from './types'

interface Props {
  loading?: boolean
  canUseChat: boolean
  blockedReason?: ValueClawAccessBlockedReason | null
  quota?: ValueClawQuota | null
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  blockedReason: null,
  quota: null
})

const emit = defineEmits<{
  cta: []
  buy: []
}>()

const tokenBalanceText = computed(() => {
  if (props.loading || !props.quota)
    return '--'
  return $b(props.quota.remainQuota).toFormatKMB({ decimalPlaces: 0 })
})

const tokenBarPercent = computed(() => {
  if (props.loading || !props.quota)
    return 0
  const total = props.quota.totalQuota
  if (!$b(total).comparedTo(0))
    return 0
  const ratio = $b(props.quota.remainQuota).dividedBy(total).times(100)
  const percent = Number(ratio.toFixed(2))
  if (!Number.isFinite(percent))
    return 0
  return Math.min(100, Math.max(0, percent))
})

const blockedHint = computed(() => {
  switch (props.blockedReason) {
    case 'login_required':
      return $t('valueClaw.loginRequired')
    case 'not_activated':
      return $t('valueClaw.blockedNoIdentityNoQuotaBody')
    case 'no_balance':
      return $t('valueClaw.blockedHasIdentityNoQuotaHint')
    default:
      return ''
  }
})

const blockedCta = computed(() => {
  switch (props.blockedReason) {
    case 'login_required':
      return $t('valueClaw.loginCta')
    case 'not_activated':
      return $t('valueClaw.blockedNoIdentityNoQuotaCta')
    case 'no_balance':
      return $t('valueClaw.blockedHasIdentityNoQuotaCta')
    default:
      return ''
  }
})
</script>

<template>
  <div class="credit-panel">
    <template v-if="loading">
      <p class="hint hint--loading">
        {{ $t('valueClaw.loadingChat') }}
      </p>
    </template>

    <template v-else-if="canUseChat">
      <div class="token-row">
        <span class="token-label">{{ $t('valueClaw.tokenBalanceLabel') }}</span>
        <span class="token-value">{{ tokenBalanceText }}</span>
        <t-button size="small" theme="warning" class="btn-buy" @click="emit('buy')">
          {{ $t('valueClaw.buyCredits') }}
        </t-button>
      </div>
      <div class="token-bar">
        <div class="token-bar-fill" :style="{ width: `${tokenBarPercent}%` }" />
      </div>
    </template>

    <template v-else>
      <p class="hint">
        {{ blockedHint }}
      </p>
      <t-button
        block
        size="small"
        theme="primary"
        variant="outline"
        @click="emit('cta')"
      >
        {{ blockedCta }}
      </t-button>
    </template>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.credit-panel {
  padding: 8px 12px;
  border: 1px solid var(--v-border-200);
  background: var(--v-bg-50);
}

.token-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.token-label {
  .text-caption-2();
  color: var(--v-text-500);
}

.token-value {
  .text-caption-1b();
  color: var(--v-state-warning-500);
  margin-left: auto;
}

.btn-buy {
  flex-shrink: 0;
  min-width: 40px;
  height: 24px;
  padding: 0 8px;
}

.token-bar {
  height: 4px;
  background: var(--v-border-200);
  overflow: hidden;
}

.token-bar-fill {
  height: 100%;
  background: var(--v-state-warning-500);
}

.hint {
  .text-caption-2();
  color: var(--v-text-600);
  margin: 0 0 8px;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 4;
  overflow: hidden;
}

.hint--loading {
  margin-bottom: 0;
  color: var(--v-text-400);
  -webkit-line-clamp: unset;
}
</style>
