<script setup lang="ts">
import type { Icon } from '@/components/SvgIcon'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { $t, openUrl } from '@/utils'

const emit = defineEmits<{
  close: []
}>()

const list = computed<Array<{
  icon: Icon
  title: string
  tip: string
}>>(() => [
  {
    icon: 'SearchAI',
    title: $t('tutorial.result1'),
    tip: $t('tutorial.result1Tip')
  },
  {
    icon: 'RiskDefense',
    title: $t('tutorial.result2'),
    tip: $t('tutorial.result2Tip')
  },
  {
    icon: 'SearchArrowIncrease',
    title: $t('tutorial.result3'),
    tip: $t('tutorial.result3Tip')
  },
  {
    icon: 'FilterTokens',
    title: $t('tutorial.result4'),
    tip: $t('tutorial.result4Tip')
  }
])

function handleLink() {
  openUrl('https://t.me/valuescanCN')
}

function handleNext() {
  emit('close')
}

const appStore = useAppStore()
</script>

<template>
  <div class="result">
    <div class="text-headline-4">
      <div class="color-[var(--v-primitive-brand-primary-500)]">
        {{ $t('tutorial.congratulations') }}
      </div>
      <div class="color-[var(--v-neutral-950)]">
        {{ $t('tutorial.victory') }}
      </div>
    </div>
    <div class="mt-64px text-headline-4 color-[var(--v-neutral-950)]">
      {{ $t('tutorial.harvest') }}
    </div>
    <div class="mt-12px list max-h-280px">
      <div v-for="(item, index) in list" :key="index" class="item">
        <SvgIcon icon="SearchAI" size="36" />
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
      <t-button @click="handleNext">
        {{ $t('tutorial.done') }}
      </t-button>
      <div class="flex flex-items-center gap-8px">
        <SvgIcon icon="Social-Telegram" size="24" />
        <t-link hover="color" @click="handleLink">
          {{ $t('tutorial.social') }}
        </t-link>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.result {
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

  :deep(.t-link--theme-default) {
    color: var(--v-neutral-950);
  }

  :deep(.t-link--theme-default.t-link--hover-color:hover) {
    color: var(--v-primitive-brand-primary-500);
  }
}
</style>
