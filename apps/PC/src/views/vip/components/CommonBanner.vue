<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon'
</script>

<template>
  <div class="vip-hero__container">
    <div class="vip-hero__content">
      <h1 class="vip-hero__title text-headline-1">
        <span>
          {{ $t('vip.upgradeToPro') }}
          <SvgIcon icon="Blink" :size="50" />
        </span>
        <br>
        <span>{{ $t('vip.tradeSmarter') }}</span>
      </h1>
      <p class="vip-hero__description text-body-1">
        {{ $t('vip.slogan') }}
      </p>
    </div>
    <img class="vip-hero__image" src="@/assets/images/vip/banner.png" alt="VIP Premium Banner">
  </div>
</template>

<style scoped lang="less">
.vip-hero__container {
  width: 1050px;
  max-width: 100%;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 24px;

  @media (max-width: 960px) {
    justify-content: center;
  }

  .vip-hero__content {
    flex: 1;
    min-width: 320px;
    max-width: 512px;

    .vip-hero__title {
      position: relative;
      display: inline-block;
      margin: 0;
      color: var(--v-text-brand-1);
      line-height: 1.2;
    }

    .vip-hero__description {
      margin-top: 16px;
      margin-bottom: 0;
      color: var(--v-text-800);
      line-height: 1.6;
    }
  }

  .vip-hero__image {
    width: 250px;
    height: 320px;
    object-fit: contain;

    @media (max-width: 960px) {
      display: none;
    }
  }
}
</style>
