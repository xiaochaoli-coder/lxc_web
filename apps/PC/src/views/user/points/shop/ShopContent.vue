<script setup lang="ts">
import type { MallProductMemberType, MallShopConfig } from '@valulu/api/mall'
import type { ShopProductCardData, ShopSectionData } from './shopUtils'
import { NativeSvgIcon } from '@/components/SvgIcon/index'
import ShopCustomCard from './ShopCustomCard.vue'
import ShopProductCard from './ShopProductCard.vue'

type ShopTabKey = 'discount' | 'fixed'

interface Props {
  sections: Record<ShopSectionData['key'], ShopSectionData>
  shopConfig: MallShopConfig | null
  balance: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  action: [product: ShopProductCardData]
  customExchange: [payload: { memberType: MallProductMemberType, hours: number, points: number }]
  record: []
}>()

const visibleTabs = computed(() => {
  const tabs: ShopTabKey[] = []
  if (props.sections.discount.enabled) tabs.push('discount')
  if (props.sections.fixed.enabled) tabs.push('fixed')
  return tabs
})

/** 仅在有当前有效折扣商品时展示/默认限时折扣 Tab（见 createShopSections） */
function getPreferredTab(): ShopTabKey {
  if (props.sections.discount.enabled) return 'discount'
  if (props.sections.fixed.enabled) return 'fixed'
  return 'fixed'
}

const activeTab = ref<ShopTabKey>('fixed')

watch(
  () => ({
    discountEnabled: props.sections.discount.enabled,
    fixedEnabled: props.sections.fixed.enabled
  }),
  ({ discountEnabled, fixedEnabled }) => {
    if (discountEnabled) {
      activeTab.value = 'discount'
      return
    }
    if (fixedEnabled) {
      activeTab.value = 'fixed'
      return
    }
    if (!visibleTabs.value.includes(activeTab.value)) {
      activeTab.value = getPreferredTab()
    }
  },
  { immediate: true }
)

const countdownLabel = computed(() => props.sections.discount.countdownLabel)

const discountEmpty = computed(() => !props.sections.discount.products.length)

const fixedEmpty = computed(() =>
  !props.sections.fixed.products.length && !props.sections.fixed.showCustomCard
)
</script>

<template>
  <div class="shop-content">
    <t-tabs v-model="activeTab" class="shop-content__tabs" size="large">
      <t-tab-panel v-if="sections.discount.enabled" value="discount">
        <template #label>
          <span class="text-body-1b color-text-950">{{ $t('points.shopTabDiscount') }}</span>
        </template>

        <div v-if="countdownLabel" class="shop-content__countdown text-body-3b color-text-brand-1">
          {{ countdownLabel }}
        </div>

        <div class="mt-16px shop-content__grid shop-content__grid--discount">
          <ShopProductCard
            v-for="product in sections.discount.products"
            :key="product.id"
            variant="discount"
            :balance
            :product
            @action="emit('action', product)"
          />
        </div>

        <t-empty v-if="discountEmpty" class="shop-content__empty py-48px" :description="$t('points.shopEmptyProducts')" />
      </t-tab-panel>

      <t-tab-panel v-if="sections.fixed.enabled" value="fixed">
        <template #label>
          <span class="text-body-1b color-text-950">{{ $t('points.shopTabFixed') }}</span>
        </template>

        <div class="mt-16px shop-content__grid shop-content__grid--fixed">
          <ShopCustomCard
            v-if="sections.fixed.showCustomCard"
            :config="shopConfig"
            :balance
            @exchange="emit('customExchange', $event)"
          />
          <ShopProductCard
            v-for="product in sections.fixed.products"
            :key="product.id"
            variant="fixed"
            :balance
            :product
            @action="emit('action', product)"
          />
        </div>

        <t-empty v-if="fixedEmpty" class="shop-content__empty py-48px" :description="$t('points.shopEmptyProducts')" />
      </t-tab-panel>
    </t-tabs>

    <div class="extra">
      <t-link theme="primary" hover="color" @click="emit('record')">
        <div class="flex flex-items-center gap-4px">
          <div class="text-body-3">
            {{ $t('points.shopExchangeRecord') }}
          </div>
          <NativeSvgIcon icon="TaillessLineArrowRight1" size="16" />
        </div>
      </t-link>
    </div>
  </div>
</template>

<style scoped lang="less">
.shop-content {
  position: relative;
  padding: 0 16px 16px;
  border: 1px solid var(--v-border-200);
  background: var(--v-bg-000);

  .extra {
    position: absolute;
    display: flex;
    align-items: center;
    gap: 16px;
    height: 64px;
    top: 0;
    right: 16px;
    z-index: 1;
  }

  &__countdown {
    display: inline-flex;
    align-items: center;
    margin-bottom: 16px;
    padding: 6px 12px;
    background: var(--v-bg-brand-1-light);
  }

  &__grid {
    display: grid;
    gap: 16px;

    &--discount {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    &--fixed {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }

  &__empty {
    margin-top: 16px;
  }
}

.md {
  .shop-content {
    &__grid {
      &--discount {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }

      &--fixed {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }
  }
}

.sm {
  .shop-content {
    &__grid {
      &--discount {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      &--fixed {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  }
}
</style>
