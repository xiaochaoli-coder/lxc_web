<script setup lang="ts">
import type { Icon } from '@/components/SvgIcon'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'

const emit = defineEmits<{
  next: []
}>()

const list = computed<Array<{
  icon: Icon
  title: string
  tip: string
}>>(() => [
  {
    icon: 'SearchAI',
    title: $t('tutorial.longInflowAlert'),
    tip: $t('tutorial.longInflowAlertTip')
  },
  {
    icon: 'RiskDefense',
    title: $t('tutorial.short'),
    tip: $t('tutorial.shortTip')
  },
  {
    icon: 'SearchArrowIncrease',
    title: $t('tutorial.long'),
    tip: $t('tutorial.longTip')
  },
  {
    icon: 'FilterTokens',
    title: $t('tutorial.detail'),
    tip: $t('tutorial.detailTip')
  }
])

function handleNext() {
  emit('next')
}

const appStore = useAppStore()
</script>

<template>
  <div class="home">
    <div class="text-headline-2 color-[var(--v-neutral-950)]">
      <div>ValueScan</div>
      <div>{{ $t('home.findFutureValue') }}</div>
    </div>
    <div class="mt-64px text-headline-4 color-text-brand-1">
      {{ $t('tutorial.free') }}
    </div>
    <div class="mt-12px list max-h-280px">
      <div v-for="(item, index) in list" :key="index" class="item">
        <SvgIcon :icon="item.icon" size="36" />
        <div>
          <div class="text-body-2b color-[var(--v-neutral-950)]">
            {{ item.title }}
          </div>
          <div class="mt-8px text-body-3 color-[var(--v-neutral-950)]">
            {{ item.tip }}
          </div>
        </div>
      </div>
    </div>
    <div class="mt-20px flex flex-col flex-items-center gap-16px">
      <div class="text-caption-1 color-[var(--v-neutral-950)]">
        {{ $t('tutorial.matching') }}
      </div>
      <t-button @click="handleNext">
        {{ $t('tutorial.done') }}
      </t-button>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.home {
  .list {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    padding: 12px 4px 12px 0;
    margin-right: -4px;
    overflow-y: auto;
    .scrollbar();
  }

  .item {
    background: var(--v-neutral-0);
    padding: 24px 20px;
    display: flex;
    align-items: center;
    gap: 16px;
  }

  @media screen and (max-width: 1023px) {
    .list {
      grid-template-columns: 1fr;
    }
  }
}
</style>
