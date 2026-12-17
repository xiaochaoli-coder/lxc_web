<script setup lang="ts">
import type { TokenMarketH24Summary } from '@valulu/api/ai'
import SvgIcon from '@/components/SvgIcon'
import H24SignalDonutChart from '@/layouts/components/MarketAnalysisDialogStream/H24SignalDonutChart.vue'
import { getH24ConclusionPresentation } from '@/layouts/components/MarketAnalysisDialogStream/tokenMarketH24Summary'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

interface Props {
  summary?: TokenMarketH24Summary
}

const props = defineProps<Props>()

const appStore = useAppStore()

const conclusion = computed(() => {
  if (!props.summary)
    return null
  return getH24ConclusionPresentation(props.summary.conclusion)
})
</script>

<template>
  <div v-if="props.summary" class="token-market-analysis-h24-overview">
    <div class="token-market-analysis-h24-overview__title flex flex-items-center flex-justify-between gap-8px">
      <div class="flex flex-items-center gap-4px min-w-0">
        <SvgIcon icon="Long" size="16" :color="appStore.semanticColor.icon['950']" />
        <span class="text-caption-1b color-text-950">{{ $t('marketAnalysisDialog.h24OverviewTitle') }}</span>
      </div>
      <span
        v-if="conclusion"
        class="token-market-analysis-h24-overview__pill text-caption-2"
        :class="`token-market-analysis-h24-overview__pill--${conclusion.pillClass}`"
      >
        {{ conclusion.text }}
      </span>
    </div>
    <H24SignalDonutChart :summary="props.summary" />
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.token-market-analysis-h24-overview {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 12px;
  background: var(--v-bg-50);
  flex-shrink: 0;
  overflow: visible;

  &__pill {
    flex-shrink: 0;
    padding: 4px 8px;

    &--oscillate {
      background: var(--v-state-warning-100);
      color: var(--v-state-warning-500);
    }

    &--bullish {
      background: var(--v-state-success-100);
      color: var(--v-state-success-500);
    }

    &--bearish {
      background: var(--v-state-warning-100);
      color: var(--v-state-warning-500);
    }

    &--market-bullish {
      background: var(--v-state-success-100);
      color: var(--v-state-success-500);
    }

    &--market-bearish {
      background: var(--v-state-error-100);
      color: var(--v-state-error-500);
    }
  }
}
</style>
