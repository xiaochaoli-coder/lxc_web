<script setup lang="ts">
import type * as Types from '@valulu/api/openApi'
import { DurationType } from '@valulu/enums'
import { useVip } from '@/components/VipDialog/composables/useVip'
import { useAppStore } from '@/stores/app'
import { checkLogin } from '@/utils'

const props = defineProps<{
  product: Types.OpenApiProduct
}>()

const emit = defineEmits<{
  buy: [id: number]
}>()

const appStore = useAppStore()
const { discount, showOriginalPrice, unit } = useVip(toRef(props, 'product'))
const resetDate = computed(() => {
  if (props.product.durationType === DurationType.DAY) {
    return $t('openApi.dayReset', { day: props.product.duration })
  } else if (props.product.durationType === DurationType.MONTH) {
    return $t('openApi.monthReset', { month: props.product.duration })
  } else if (props.product.durationType === DurationType.QUARTER) {
    return $t('openApi.quarterReset', { quarter: props.product.duration * 3 })
  } else if (props.product.durationType === DurationType.YEAR) {
    return $t('openApi.yearReset', { year: props.product.duration })
  }
  return ''
})
const isMainPackage = computed(() => {
  return false
})
function handleBuy() {
  if (!checkLogin()) return
  emit('buy', props.product.id)
}
</script>

<template>
  <div class="api-card-wrapper" :class="{ 'is-main-card': isMainPackage }">
    <div class="api-card-header text-headline-4 color-text-950 flex items-end justify-start pl-12px gap-4px">
      {{ `${$b(product.creditCount).toFormatKMB({ decimalPlaces: 0 })}` }}
      <span class="text-caption-1b color-text-950 pb-4px">{{ $t('openApi.token') }}</span>
    </div>
    <div class="api-card-content p-16px pb-32px">
      <div class="api-card-info">
        <div class="api-card-price-row">
          <span class="api-card-price">{{ product.payPrice }}</span>
          <!-- <span class="api-card-unit">U/{{ unit }}</span> -->
          <span class="api-card-unit">U</span>
          <span v-if="showOriginalPrice" class="api-card-original-price">{{ product.price }}U</span>
        </div>
        <div class="api-card-pricing-discount">
          <div v-if="discount" class="api-card-offer">
            <span class="api-card-offer-text">{{ $t('openApi.limitedTimeOffer') }}</span>
            <div class="api-card-discount-badge">
              {{ discount }}
            </div>
          </div>
        </div>
        <div v-if="product.creditCount > 0" class="api-card-credit-count text-caption-1b color-text-600">
          <i18n-t
            keypath="openApi.creditCount"
            :params="{ creditCount: product.creditCount, resetDate }"
          >
            <template #creditCount>
              <span class="color-text-brand-1">{{ `${$b(product.creditCount).toFormatKMB({ decimalPlaces: 0 })}` }}</span>
            </template>
            <template #resetDate>
              <span class="color-text-brand-1">{{ resetDate }}</span>
            </template>
          </i18n-t>
        </div>
      </div>
      <div class="api-card-skills flex flex-col gap-6px">
        <p class="text-caption-1b color-text-600">
          {{ $t('openApi.apiSkills1') }}
        </p>
        <p class="text-caption-1b color-text-600">
          {{ $t('openApi.apiSkills2') }}
        </p>
        <p class="text-caption-1b color-text-600">
          {{ $t('openApi.apiSkills3') }}
        </p>
        <p class="text-caption-1b color-text-600">
          {{ $t('openApi.apiSkills4') }}
        </p>
      </div>
    </div>
    <div class="api-card-footer flex items-center justify-center pb-16px">
      <t-button
        class="w-85%"
        theme="primary"
        :variant="isMainPackage ? undefined : 'outline'"
        size="large"
        :disabled="product.creditCount === 0"
        @click.stop="handleBuy"
      >
        {{ $t('openApi.buyNow') }}
      </t-button>
    </div>
    <div v-if="isMainPackage" class="api-card-hot-icon flex items-center justify-center">
      <v-svg-icon icon="Like" size="24" :color="appStore.semanticColor.icon['static-0']" />
      <span class="ml-5px text-caption-1 color-text-static-0">{{ $t('vip.mostPopular') }}</span>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';
.api-card-wrapper {
  position: relative;
  min-width: 325px;
  will-change: transform;
  transition: transform 0.3s ease;
  border: 1px solid var(--v-border-200);
  height: 400px;
  .api-card-header {
    width: 100%;
    height: 64px;
  }
  .api-card-content {
    border-top: none;
    border-bottom: none;
    .api-card-info {
      display: flex;
      flex-direction: column;
      gap: 6px;
      min-height: 120px;

      .api-card-price-row {
        display: flex;
        align-items: flex-end;
        gap: 2px;

        .api-card-price {
          .text-headline-2();
          color: var(--v-text-950);
        }

        .api-card-unit {
          .text-caption-1b();
          color: var(--v-text-950);
          padding-bottom: 6px;
        }

        .api-card-original-price {
          .text-caption-1();
          color: #717784;
          text-decoration: line-through;
          padding-bottom: 6px;
        }
      }

      .api-card-pricing-discount {
        display: flex;
        flex-direction: column;
        gap: 6px;

        .api-card-average-price {
          .text-caption-1b();
          color: var(--v-text-600);
        }

        .api-card-offer {
          display: flex;
          align-items: center;
          gap: 6px;

          .api-card-offer-text {
            .text-caption-1b();
            color: var(--v-text-brand-1);
          }

          .api-card-discount-badge {
            .text-caption-1b();
            color: var(--v-text-brand-1);
            background: var(--v-bg-brand-1-light);
            padding: 0 5px;
            display: inline-block;
            min-width: 40px;
            text-align: center;
          }
        }
      }
    }
  }
  .api-card-footer {
    .t-button:hover:not(.t-is-disabled) {
      background-color: var(--v-bg-brand-1) !important;
      color: rgba(255, 255, 255, 0.9) !important;
    }
  }
  &:hover {
    transform: translateY(-10px);
  }
  &.is-main-card {
    position: relative;
    top: -15px;
    border: 2px solid var(--v-border-brand-1);
    background-color: var(--v-bg-brand-1-light);
    height: 430px;
    .api-card-footer {
      .t-button {
        position: relative;
        top: 15px;
      }
    }
  }
  .api-card-hot-icon {
    position: absolute;
    top: 0;
    right: 0;
    width: 153px;
    height: 36px;
    background-color: var(--v-bg-brand-1);
    clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 10% 100%);
  }
}
</style>
