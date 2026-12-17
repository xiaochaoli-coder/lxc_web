<script setup lang="ts">
import type { VipProduct } from '@valulu/api/order'
import { PermissionType, UserPermissionType } from '@valulu/enums'
import { useVip } from '@/components/VipDialog/composables/useVip'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t, checkLogin } from '@/utils'

const props = defineProps<{
  data: VipProduct
}>()

const emit = defineEmits<{
  buy: [data: VipProduct]
}>()

const appStore = useAppStore()
const userStore = useUserStore()

const { levelName, icon, discount, showOriginalPrice, unit, averagePrice, description } = useVip(toRef(props, 'data'))

const isFreePackage = computed(() => props.data.permissionType === PermissionType.FREE)
const isSvipPackage = computed(() => props.data.permissionType === PermissionType.PRO)
const isNormalUser = computed(() => userStore.userInfo?.permissionType === UserPermissionType.NORMAL)

// 简易对话轮数转换分母
const CHAT_ROUND_DIVISOR = 13
// 综合分析数量转换分母
const ANALYSIS_COUNT_DIVISOR = 65

const chatRound = computed(() => {
  return Math.round(Number(props.data.valueClawCreditGrantAmount) / CHAT_ROUND_DIVISOR)
})

const analysisCount = computed(() => {
  return Math.round(Number(props.data.valueClawCreditGrantAmount) / ANALYSIS_COUNT_DIVISOR)
})

const buttonText = computed(() => {
  if (isFreePackage.value) {
    return isNormalUser.value ? $t('vip.currentPackage') : $t('vip.free')
  }
  return $t('vip.subscribe')
})

function handleBuy() {
  if (!checkLogin()) return
  emit('buy', props.data)
}
</script>

<template>
  <div class="vip-card" :class="{ 'is-svip-card': isSvipPackage }">
    <div class="vip-card__header">
      <span class="vip-card__level">{{ levelName }}</span>
    </div>

    <div class="vip-card__content">
      <div class="vip-card__content-inner">
        <div class="vip-card__info mb-8px">
          <div class="text-body-3b color-text-950 mb-4px">
            {{ $t('vip.vipBenefitsTitle') }}
          </div>
          <p v-for="(des, index) in description" :key="index" class="vip-card__description">
            {{ des }}
          </p>
        </div>

        <div class="vip-card__info-extra">
          <div class="text-body-3b color-text-950 mb-4px">
            {{ $t('vip.creditCount') }}
          </div>
          <div class="flex items-center justify-between text-caption-1b color-text-950 mb-8px">
            <div class="flex items-center gap-4px text-caption-1b color-text-500">
              <v-svg-icon icon="Token" size="20" :fixed-color="false" :color="appStore.semanticColor.icon['500']" />
              Token
            </div>
            {{ $t('vip.valueClawCredit', { count: `${$b(data.valueClawCreditGrantAmount || 0).toFormatKMB({ decimalPlaces: 0 })}`, round: chatRound || 0 }) }}
          </div>
          <!-- <div class="flex items-center justify-between text-caption-1b color-text-950">
            <div class="flex items-center gap-4px text-caption-1b color-text-500">
              <v-svg-icon icon="Api" size="20" :fixed-color="false" :color="appStore.semanticColor.icon['500']" />
              {{ $t('vip.openApiCredit') }}
            </div>
            {{ `${$b(data.openApiCreditGrantAmount || 0).toFormatKMB({ decimalPlaces: 0 })}` }}
          </div> -->
        </div>

        <div class="vip-card__pricing">
          <div class="vip-card__price-row">
            <span class="vip-card__price">{{ data.payPrice }}</span>
            <span class="vip-card__unit">U/{{ unit }}</span>
            <span v-if="showOriginalPrice" class="vip-card__original-price">{{ data.price }}U</span>
          </div>

          <div class="vip-card__pricing-discount">
            <div v-if="averagePrice" class="vip-card__average-price">
              {{ averagePrice }}
            </div>
            <div v-if="discount" class="vip-card__offer">
              <span class="vip-card__offer-text">{{ $t('vip.limitedTimeOffer') }}</span>
              <div class="vip-card__discount-badge">
                {{ discount }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <t-button
        theme="primary"
        :variant="isSvipPackage ? undefined : 'outline'"
        :disabled="isFreePackage"
        size="large"
        block
        @click.stop="handleBuy"
      >
        {{ buttonText }}
      </t-button>
    </div>
    <div v-if="isSvipPackage" class="vip-card-hot-icon flex items-center justify-center">
      <v-svg-icon icon="Like" size="24" :color="appStore.semanticColor.icon['static-0']" />
      <span class="ml-5px text-caption-1 color-text-static-0">{{ $t('vip.mostPopular') }}</span>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.vip-card {
  width: 375px;
  min-height: 435px;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  position: relative;
  will-change: transform;
  transition: transform 0.3s ease;
  border: 1px solid transparent;
  &.is-svip-card {
    position: relative;
    top: -15px;
    border: 2px solid var(--v-border-brand-1);
    .vip-card__header {
      background-color: var(--v-bg-brand-1-light) !important;
      .vip-card__level {
        font-size: 32px;
        color: var(--v-text-brand-1);
      }
    }
    .vip-card__content {
      background-color: var(--v-bg-brand-1-light) !important;
      max-height: 470px;
      gap: 62px;
      height: 470px;
      .t-button {
        position: relative;
        top: -25px;
      }
    }
  }
  &:hover {
    transform: translateY(-10px);
  }
  .vip-card__header {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 6px;
    height: 64px;
    padding: 10px 12px;
    background: var(--v-bg-000);

    .vip-card__level {
      .text-body-1b();
      color: var(--v-text-950);
    }
  }

  .vip-card__content {
    flex: 1;
    background: var(--v-bg-000);
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 24px;
    position: relative;
    max-height: 440px;
    height: 440px;

    .vip-card__content-inner {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 24px;
      height: 327px;

      .vip-card__info {
        display: flex;
        flex-direction: column;
        gap: 8px;
        height: 88px;
        .vip-card__description {
          .text-caption-1b();
          color: var(--v-text-600);
          margin: 0;
        }
      }

      .vip-card__pricing {
        display: flex;
        flex-direction: column;
        gap: 6px;

        .vip-card__price-row {
          display: flex;
          align-items: flex-end;
          gap: 2px;

          .vip-card__price {
            .text-headline-2();
            color: var(--v-text-950);
          }

          .vip-card__unit {
            .text-caption-1b();
            color: var(--v-text-950);
            padding-bottom: 6px;
          }

          .vip-card__original-price {
            .text-caption-1();
            color: #717784;
            text-decoration: line-through;
            padding-bottom: 6px;
          }
        }

        .vip-card__pricing-discount {
          display: flex;
          flex-direction: column;
          gap: 6px;
          height: 46px;

          .vip-card__average-price {
            .text-caption-1b();
            color: var(--v-text-600);
          }

          .vip-card__offer {
            display: flex;
            align-items: center;
            gap: 6px;

            .vip-card__offer-text {
              .text-caption-1b();
              color: var(--v-text-brand-1);
            }

            .vip-card__discount-badge {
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
    .t-button:hover:not(.t-is-disabled) {
      background-color: var(--v-bg-brand-1) !important;
      color: rgba(255, 255, 255, 0.9) !important;
    }
  }
  .vip-card-hot-icon {
    position: absolute;
    top: 0px;
    right: 0px;
    width: 153px;
    height: 36px;
    background-color: var(--v-bg-brand-1);
    clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 10% 100%);
  }
}
</style>
