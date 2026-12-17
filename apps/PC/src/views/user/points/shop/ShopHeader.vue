<script setup lang="ts">
import { LocaleType } from '@valulu/enums'
import valuluIllustration from '@/assets/images/points/valulu.png'
import DocEnUS from '@/assets/markdown/PointShop/en-US.md?raw'
import DocViVN from '@/assets/markdown/PointShop/vi-VN.md?raw'
import DocZhCN from '@/assets/markdown/PointShop/zh-CN.md?raw'
import DocZhTW from '@/assets/markdown/PointShop/zh-TW.md?raw'
import { MarkdownDialog } from '@/components/MarkdownDialog'
import { SkeletonText } from '@/components/Skeleton'
import SvgIcon from '@/components/SvgIcon/index'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'

interface Props {
  balance: number
  loading: boolean
}

const props = defineProps<Props>()

const SHOP_RULES_MARKDOWN: Record<LocaleType, string> = {
  [LocaleType.EN_US]: DocEnUS,
  [LocaleType.ZH_CN]: DocZhCN,
  [LocaleType.ZH_TW]: DocZhTW,
  [LocaleType.VI_VN]: DocViVN
}

const markdownDialogRef = useTemplateRef<InstanceType<typeof MarkdownDialog>>('markdownDialog')

const appStore = useAppStore()

function openShopRulesDialog() {
  const markdown = SHOP_RULES_MARKDOWN[appStore.locale] ?? SHOP_RULES_MARKDOWN[LocaleType.ZH_CN]
  markdownDialogRef.value?.open(markdown, $t('points.shopRulesTitle'))
}
</script>

<template>
  <div class="shop-header">
    <div class="shop-header__main">
      <div class="flex items-center gap-8px">
        <SvgIcon icon="CoinsStack" size="28" />
        <span class="text-body-1b color-text-950">{{ $t('points.shopTitle') }}</span>
      </div>

      <div class="shop-header__balance-block">
        <div class="text-body-3 color-text-600">
          {{ $t('points.myPoints') }}
        </div>
        <SkeletonText v-if="props.loading" class="mt-4px w-160px" font="text-headline-3" />
        <div v-else class="mt-4px text-headline-3 color-text-brand-1">
          {{ props.balance }}
        </div>
      </div>

      <t-link theme="primary" hover="color" @click="openShopRulesDialog">
        {{ $t('points.shopRules') }}
      </t-link>
    </div>

    <img class="shop-header__illustration" :src="valuluIllustration" alt="">
    <MarkdownDialog ref="markdownDialog" />
  </div>
</template>

<style scoped lang="less">
.shop-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 16px;
  border: 1px solid var(--v-border-200);
  background: var(--v-bg-000);

  &__main {
    display: flex;
    flex-direction: column;
    gap: 32px;
    min-width: 0;
    flex: 1;
  }

  &__balance-block {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__rules {
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
    text-align: left;
  }

  &__illustration {
    width: 280px;
    min-width: 200px;
    max-width: 280px;
    height: auto;
    object-fit: contain;
    flex-shrink: 0;
  }
}
</style>
