<script lang="ts" setup>
import Page from '@/components/Page'
import { useDirectives } from '@/hooks/useDirectives.ts'
import { $t } from '@/utils'
import Header from './Header.vue'

const list = computed(() => [
  {
    title: $t('agentHub.whyUsDataTitle'),
    description: [
      $t('agentHub.whyUsDataItem1'),
      $t('agentHub.whyUsDataItem2'),
      $t('agentHub.whyUsDataItem3'),
      $t('agentHub.whyUsDataItem4')
    ]
  },
  {
    title: $t('agentHub.whyUsAiTitle'),
    description: [
      $t('agentHub.whyUsAiItem1'),
      $t('agentHub.whyUsAiItem2'),
      $t('agentHub.whyUsAiItem3'),
      $t('agentHub.whyUsAiItem4')
    ]
  }
])

const { vSlideIn } = useDirectives()
</script>

<template>
  <Page safe-area-height="64">
    <template #default="{ size }">
      <Header v-if="['md', 'sm'].includes(size)" :title="$t('agentHub.whyUsTitle')" :intro="$t('agentHub.whyUsIntro')" />
      <div v-slide-in class="why-us">
        <div v-if="['xl', 'lg'].includes(size)" class="flex flex-col flex-justify-center">
          <div class="text-headline-2 color-text-brand-1">
            {{ $t('agentHub.whyUsTitle') }}
          </div>
          <div class="text-body-1 color-text-950">
            {{ $t('agentHub.whyUsIntro') }}
          </div>
        </div>
        <div v-for="(item, index) in list" :key="index" class="item">
          <div class="text-body-1b color-text-950">
            {{ item.title }}
          </div>
          <div
            v-for="(desc, i) in item.description"
            :key="i"
            class="mt-16px text-body-3 color-text-400"
          >
            {{ desc }}
          </div>
        </div>
      </div>
    </template>
  </Page>
</template>

<style lang="less" scoped>
.why-us {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;

  .item {
    padding-left: 32px;
    border-left: 4px solid var(--v-border-brand-1);
  }
}

.md,
.sm {
  .why-us {
    margin-top: 64px;
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
