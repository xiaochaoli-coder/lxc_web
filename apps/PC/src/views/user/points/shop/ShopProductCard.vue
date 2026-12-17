<script setup lang="ts">
import type { ShopProductCardData } from './shopUtils'
import { parseI18nString } from '@/utils'
import { getMemberProductImage, getMemberTypeLabel, isInsufficientPoints } from './shopUtils'

interface Props {
  product: ShopProductCardData
  balance: number
  variant?: 'discount' | 'fixed'
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'fixed'
})

const emit = defineEmits<{
  action: [product: ShopProductCardData]
}>()

const memberLabel = computed(() => getMemberTypeLabel(props.product.memberType))
const memberProductImage = computed(() => getMemberProductImage(props.product.memberType))
const isDiscount = computed(() => props.variant === 'discount')
const insufficientPoints = computed(() => isInsufficientPoints(props.balance, props.product.points))
const limitReached = computed(() => props.product.limitReached)
const actionDisabled = computed(() => insufficientPoints.value || limitReached.value)
const actionButtonText = computed(() => {
  if (limitReached.value) return $t('points.shopLimitReached')
  if (insufficientPoints.value) return $t('points.shopInsufficientPoints')
  return $t('points.shopRedeemNow')
})

function handleAction() {
  if (actionDisabled.value) return
  emit('action', props.product)
}
</script>

<template>
  <div class="product-card" :class="isDiscount && 'product-card--discount'">
    <template v-if="isDiscount">
      <div class="product-card__head">
        <div class="text-body-1b color-text-brand-1">
          {{ parseI18nString(props.product.title) }}
        </div>
      </div>
      <div class="product-card__body product-card__body--discount">
        <p class="text-caption-1b color-text-600">
          {{ props.product.description }}
        </p>
        <div class="product-card__discount-row">
          <div class="product-card__price-group">
            <div v-if="props.product.originalPoints !== null" class="text-caption-1b color-text-500 line-through">
              {{ $t('points.shopExchangePointsWithUnit', { n: props.product.originalPoints }) }}
            </div>
            <div class="flex items-end gap-4px">
              <span class="product-card__price-large color-text-950">{{ props.product.points }}</span>
              <span class="pb-8px text-caption-1b color-text-950">{{ $t('points.shopPointsLabel') }}</span>
            </div>
            <div v-if="props.product.stockLabel" class="text-caption-1b color-text-500">
              {{ props.product.stockLabel }}
            </div>
          </div>
          <t-button
            :theme="actionDisabled ? 'default' : 'primary'"
            :variant="actionDisabled ? 'outline' : 'base'"
            :disabled="actionDisabled"
            @click="handleAction"
          >
            {{ actionButtonText }}
          </t-button>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="product-card__media">
        <img
          class="product-card__cover"
          :src="memberProductImage"
          :alt="memberLabel"
        >
      </div>
      <div class="product-card__content">
        <div class="text-body-2b color-text-950">
          {{ parseI18nString(props.product.title) }}
        </div>
        <div class="mt-16px flex items-end gap-4px">
          <span class="text-headline-4 color-text-950">{{ props.product.points }}</span>
          <span class="pb-4px text-caption-1b color-text-950">{{ $t('points.shopPointsLabel') }}</span>
        </div>
        <div class="mt-auto pt-16px">
          <t-button
            class="w-full"
            :class="actionDisabled && 'product-card__action--insufficient'"
            :theme="actionDisabled ? 'default' : 'primary'"
            :variant="actionDisabled ? 'outline' : 'base'"
            :disabled="actionDisabled"
            @click="handleAction"
          >
            {{ actionButtonText }}
          </t-button>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped lang="less">
.product-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 302px;
  background: var(--v-bg-000);
  border: 2px solid var(--v-border-200);

  &--discount {
    border: 0;
    min-height: 0;
  }

  &__head {
    padding: 24px 16px 16px;
    background: var(--v-bg-brand-1-light);
    border: 2px solid var(--v-border-brand-1);
    border-bottom: 0;
  }

  &__body {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 32px;
    padding: 0 16px 32px;
    background: var(--v-bg-brand-1-light);
    border: 2px solid var(--v-border-brand-1);
    border-top: 0;

    &--discount {
      min-height: 170px;
    }
  }

  &__discount-row {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
  }

  &__price-group {
    display: flex;
    flex-direction: column;
    gap: 0;
    min-width: 0;
  }

  &__price-large {
    font-size: 48px;
    font-weight: 600;
    line-height: 60px;
    letter-spacing: -0.96px;
  }

  &__media {
    flex-shrink: 0;
    height: 154px;
    padding: 16px;
    box-sizing: border-box;
    border-bottom: 2px solid var(--v-border-200);
    background: var(--v-bg-000);
  }

  &__cover {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    border-radius: 8px;
  }

  &__content {
    display: flex;
    flex: 1;
    flex-direction: column;
    padding: 16px;
    min-height: 148px;
  }

  &__action--insufficient {
    &:disabled {
      color: var(--v-text-400);
      background-color: var(--v-bg-100);
      border-color: var(--v-border-200);
    }
  }
}
</style>
