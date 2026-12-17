<script setup lang="ts">
import type * as Types from '@valulu/api/order'
import { useVip } from '@/components/VipDialog/composables/useVip'
import { useAppStore } from '@/stores/app'
import { checkLogin } from '@/utils'

const props = defineProps<{
  product: Types.ValueClawCreditProduct
}>()

const emit = defineEmits<{
  buy: [id: number]
}>()

const appStore = useAppStore()

const { discount, showOriginalPrice, unit } = useVip(toRef(props, 'product'))

// 简易对话轮数转换分母
const CHAT_ROUND_DIVISOR = 13
// 综合分析数量转换分母
const ANALYSIS_COUNT_DIVISOR = 65

const chatRound = computed(() => {
  return Math.round(props.product.creditCount / CHAT_ROUND_DIVISOR)
})

const analysisCount = computed(() => {
  return Math.round(props.product.creditCount / ANALYSIS_COUNT_DIVISOR)
})
function handleBuy() {
  if (!checkLogin()) return
  emit('buy', props.product.id)
}
const isMainPackage = computed(() => {
  return false
})
const isHovering = ref(false)
function handleMouseEnter() {
  isHovering.value = true
}
function handleMouseLeave() {
  isHovering.value = false
}
</script>

<template>
  <div class="api-card-wrapper" :class="{ 'is-main-card': isMainPackage }" @mouseenter="handleMouseEnter" @mouseleave="handleMouseLeave">
    <div class="api-card-header text-headline-4 color-text-950 flex flex-col items-start justify-start pl-16px pt-8px gap-6px">
      {{ `${$b(product.creditCount).toFormatKMB({ decimalPlaces: 0 })}` }}
      <span class="text-caption-1 color-text-600 pb-2px">Token</span>
    </div>
    <div class="api-card-content p-16px pb-2px">
      <div class="api-card-skills flex flex-col gap-6px mb-12px">
        <div class="use-info flex flex-col gap-8px mb-12px">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-4px text-caption-1b color-text-500">
              <v-svg-icon icon="ChatBubbleSquareSmiley1" size="20" :fixed-color="false" :color="appStore.semanticColor.icon['500']" />
              {{ $t('valueClawCredit.chatRound', { round: chatRound }) }}
            </div>
          </div>
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-4px text-caption-1b color-text-500">
              <v-svg-icon icon="AiRedoRobot" size="20" :fixed-color="false" :color="appStore.semanticColor.icon['500']" />
              {{ $t('valueClawCredit.analysisCount', { count: analysisCount }) }}
            </div>
          </div>
        </div>
      </div>
      <div class="api-card-info">
        <div class="api-card-price-row">
          <span class="api-card-price">{{ product.payPrice }}</span>
          <!-- <span class="api-card-unit">U/{{ unit }}</span> -->
          <span class="api-card-unit">U</span>
          <span v-if="showOriginalPrice" class="api-card-original-price">{{ product.price }}U</span>
        </div>
      </div>
    </div>
    <div class="api-card-footer flex items-center justify-center pb-16px">
      <t-button
        class="w-85%"
        theme="primary"
        :variant="isMainPackage || isHovering ? undefined : 'outline'"
        size="large"
        :disabled="product.creditCount === 0"
        @click.stop="handleBuy"
      >
        {{ $t('valueClawCredit.buyNow') }}
      </t-button>
    </div>
    <div v-if="discount" class="api-card-hot-icon flex items-center justify-center">
      <span class="ml-5px text-caption-2 color-text-static-0">{{ discount }}</span>
      <span class="text-caption-2 color-text-static-0 ml-5px">OFF</span>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';
.api-card-wrapper {
  width: 285px;
  border: 1px solid var(--v-border-200);
  will-change: transform;
  transition: transform 0.3s ease;
  max-height: 400px;
  .api-card-header {
    width: 100%;
    margin-bottom: 12px;
  }
  .api-card-skills {
    border-bottom: 1px solid var(--v-border-200);
    padding-bottom: 22px;
    margin-bottom: 20px;
  }
  .api-card-content {
    height: 205px;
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
          .text-headline-3();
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
    border: 1px solid var(--v-border-brand-1);
    background-color: var(--v-bg-brand-1-light) !important;
  }
  &.is-main-card {
    position: relative;
    top: -15px;
    border: 2px solid var(--v-border-brand-1);
    background-color: var(--v-bg-brand-1-light) !important;
    max-height: 430px;
    .api-card-header {
      padding-top: 8px;
      .text-headline-3();
      line-height: 40px;
    }
    .api-card-content {
      height: 300px;
    }
    .api-card-footer {
      .t-button {
        position: relative;
        top: -30px;
      }
    }
  }
  .api-card-hot-icon {
    position: absolute;
    top: 0px;
    right: 0px;
    width: 80px;
    height: 26px;
    background-color: var(--v-bg-brand-1);
    clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 10% 100%);
  }
}
</style>
