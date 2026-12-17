<script setup lang="ts">
import { DurationType } from '@valulu/enums'
import { getUnit } from '@/components/VipDialog/composables/useVip'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const props = defineProps<{
  durationType: number
}>()

function getPrice(durationType: number) {
  switch (durationType) {
    case DurationType.MONTH:
      return '2999'
    case DurationType.QUARTER:
      return '9000'
    case DurationType.YEAR:
      return '36000'
  }
}

const appStore = useAppStore()

function handleContact() {
  window.open('https://t.me/valuescanCN', '_blank')
}
</script>

<template>
  <div class="vip-card">
    <div class="vip-card__header">
      <span class="vip-card__level">{{ $t('vipComparison.CustomVersion') }}</span>
    </div>

    <div class="vip-card__content">
      <div class="vip-card__content-inner">
        <div class="vip-card__info h-80px">
          <p class="vip-card__description">
            {{ $t('vipComparison.customizableFeaturesAndRealTimeData') }}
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
            {{ $t('vip.custom') }}
          </div>
          <!-- <div class="flex items-center justify-between text-caption-1b color-text-950">
            <div class="flex items-center gap-4px text-caption-1b color-text-500">
              <v-svg-icon icon="Api" size="20" :fixed-color="false" :color="appStore.semanticColor.icon['500']" />
              {{ $t('vip.openApiCredit') }}
            </div>
            {{ $t('vip.custom') }}
          </div> -->
        </div>

        <div class="vip-card__pricing">
          <div class="vip-card__price-row">
            <i18n-t keypath="vip.customPrice" tag="span">
              <template #price>
                <span class="vip-card__price">{{ getPrice(props.durationType) }}</span>
              </template>
              <template #unit>
                <span class="vip-card__unit">U/{{ getUnit(props.durationType) }}</span>
              </template>
            </i18n-t>
          </div>
          <div class="vip-card__desc flex flex-col color-text-600">
            <span class="vip-card__desc-text">{{ $t('vip.privateCustomization') }}</span>
            <span class="vip-card__desc-text mt-5px">{{ $t('vip.privateCustomizationDesc') }}</span>
          </div>
        </div>
      </div>

      <t-button
        theme="primary"
        variant="outline"
        size="large"
        block
        @click.stop="handleContact"
      >
        {{ $t('common.contactUs') }}
      </t-button>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.vip-card {
  width: 356px;
  min-height: 435px;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  position: relative;
  will-change: transform;
  transition: transform 0.3s ease;
  border: 1px solid transparent;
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
    gap: 32px;
    position: relative;
    max-height: 435px;
    height: 435px;

    .vip-card__content-inner {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 32px;
      height: 327px;

      .vip-card__info {
        display: flex;
        flex-direction: column;
        gap: 12px;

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
    .t-button:hover {
      background-color: var(--v-bg-brand-1) !important;
      color: rgba(255, 255, 255, 0.9) !important;
    }
  }
}
</style>
