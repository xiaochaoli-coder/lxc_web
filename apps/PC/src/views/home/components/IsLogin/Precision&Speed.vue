<script setup lang="ts">
import Page from '@/components/Page'
import { $t } from '@/utils'
import Header from '@/views/home/components/Header.vue'
import { HighlightBox } from '../HighlightBox'

const list = computed(() => [
  {
    title: $t('home.discoverPotentialCoins'),
    info: $t('home.discoverPotentialCoinsTip'),
    icon: new URL('@/assets/images/home/discoverPotentialCoins.png', import.meta.url).href
  },
  {
    title: $t('home.proactiveRiskAvoidance'),
    info: $t('home.proactiveRiskAvoidanceTip'),
    icon: new URL('@/assets/images/home/proactiveRiskAvoidance.png', import.meta.url).href
  },
  {
    title: $t('home.dataVisualization'),
    info: $t('home.dataVisualizationTip'),
    icon: new URL('@/assets/images/home/dataVisualization.png', import.meta.url).href
  }
])
</script>

<template>
  <div class="precision-and-speed">
    <Page :safe-area-width="0">
      <template #lg>
        <Header class="mx-20px" :title="$t('home.precisionAndSpeed')" :intro="$t('home.precisionAndSpeedTip')" />
        <div class="mt-64px flex flex-items-center flex-justify-center gap-16px">
          <HighlightBox v-for="item in list" :key="item.icon" class="box">
            <div class="w-62px h-62px flex flex-items-center flex-justify-center">
              <img :src="item.icon" alt="">
            </div>
            <div class="color-text-brand-3 title">
              {{ item.title }}
            </div>
            <div class="color-text-600 info">
              {{ item.info }}
            </div>
          </HighlightBox>
        </div>
      </template>
      <template #md>
        <Header class="mx-20px" :title="$t('home.precisionAndSpeed')" :intro="$t('home.precisionAndSpeedTip')" />
        <t-swiper style="margin-top: 64px;" class="w-full" type="card" :height="280">
          <t-swiper-item v-for="item in list" :key="item.icon">
            <div class="box mini">
              <div class="w-62px h-62px flex flex-items-center flex-justify-center">
                <img :src="item.icon" alt="">
              </div>
              <div class="color-text-brand-3 title">
                {{ item.title }}
              </div>
              <div class="color-text-600 info">
                {{ item.info }}
              </div>
            </div>
          </t-swiper-item>
        </t-swiper>
      </template>
    </Page>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.precision-and-speed {
  padding: 44px 0;
  background: var(--v-bg-50);

  :deep(.page) {
    .container {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
  }

  :deep(.t-swiper) {
    .t-swiper--inside .t-swiper__navigation {
      bottom: -40px;
    }

    .t-swiper__navigation-item span {
      background-color: var(--v-bg-300);
    }
    .t-swiper__navigation-item.t-is-active span {
      background-color: var(--v-bg-brand-1);
    }
  }

  .box {
    width: 456px;
    height: 280px;
    border: 1px solid var(--v-border-200);
    background: var(--v-bg-000);

    :deep(.highlight-box_inner) {
      padding: 32px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 16px;
      text-align: center;
    }

    .title {
      .text-body-1b();
    }

    .info {
      .text-body-3();
    }

    &.mini {
      width: 100%;
      padding: 32px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 16px;
      text-align: center;
    }
  }

  .sm {
    .box {
      .title {
        .text-body-3b();
      }

      .info {
        .text-caption-1();
      }

      &.mini {
        padding: 24px;
        gap: 8px;
      }
    }
  }
}
</style>
