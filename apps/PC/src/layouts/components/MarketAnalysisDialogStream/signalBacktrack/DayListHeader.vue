<script lang="ts" setup>
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

interface Props {
  expanded?: boolean
  showToggle?: boolean
}

withDefaults(defineProps<Props>(), {
  expanded: false,
  showToggle: false
})

const emit = defineEmits<{
  toggle: []
}>()

const appStore = useAppStore()
</script>

<template>
  <div class="day-list-header flex items-center text-caption-2 color-text-500">
    <div class="day-list-header__date">
      {{ $t('marketAnalysisDialog.backtrackColDate') }}
    </div>
    <div class="day-list-header__token">
      {{ $t('marketAnalysisDialog.backtrackColToken') }}
    </div>
    <div class="day-list-header__signal flex-1 min-w-0">
      {{ $t('marketAnalysisDialog.backtrackColAiSignal') }}
    </div>
    <div class="day-list-header__kline">
      {{ $t('marketAnalysisDialog.backtrackColKlineTrend') }}
    </div>
    <div class="day-list-header__change">
      {{ $t('marketAnalysisDialog.backtrackColDailyChange') }}
    </div>
    <div class="day-list-header__conclusion">
      {{ $t('marketAnalysisDialog.backtrackColVerdict') }}
    </div>
    <div class="day-list-header__toggle">
      <button
        v-if="showToggle"
        type="button"
        class="day-list-header__toggle-btn flex h-28px w-28px flex-shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0"
        :aria-expanded="expanded"
        :aria-label="expanded ? $t('marketAnalysisDialog.backtrackListCollapse') : $t('marketAnalysisDialog.backtrackListExpand')"
        @click="emit('toggle')"
      >
        <SvgIcon
          class="day-list-header__chevron"
          :class="expanded && 'day-list-header__chevron--up'"
          icon="TaillessLineArrowDown1"
          size="16"
          :color="appStore.semanticColor.icon['500']"
        />
      </button>
    </div>
  </div>
</template>

<style lang="less" scoped>
@import './_backtrackTable.less';

.day-list-header {
  margin-bottom: 8px;
  border-bottom: 1px solid var(--v-border-200);

  &__date {
    width: 52px;
    flex-shrink: 0;
  }

  &__token {
    width: 48px;
    flex-shrink: 0;
    padding-left: 4px;
  }

  &__kline {
    width: 80px;
    flex-shrink: 0;
    text-align: center;
  }

  &__change {
    width: 60px;
    flex-shrink: 0;
    text-align: right;
  }

  &__conclusion {
    width: 56px;
    flex-shrink: 0;
    text-align: center;
  }

  &__toggle {
    width: 20px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__chevron {
    transition: transform 0.3s;

    &--up {
      transform: rotate(180deg);
    }
  }
}
</style>
