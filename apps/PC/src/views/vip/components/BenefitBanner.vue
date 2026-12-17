<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon'

const router = useRouter()

function goToBenefit() {
  router.push('/user/benefits')
}
</script>

<template>
  <div class="vip-benefit__container" @click="goToBenefit">
    <img class="vip-benefit__image" src="@/assets/images/vip/benefit-banner.png" alt="VIP Benefit Banner">
    <div class="vip-benefit__content">
      <h1 class="vip-benefit__title text-headline-1">
        <span>
          {{ $t('vip.vipBenefits') }}
          <SvgIcon icon="Blink" :size="50" />
        </span>
      </h1>
      <div class="vip-benefit__desc flex align-center mt-16px">
        <h2 class="text-headline-2 color-text-brand-1">
          {{ $t('vip.bannerSubscribeBenefits') }}
        </h2>
        <SvgIcon icon="Cross" :size="34" />
        <h2 class="text-headline-2 color-text-brand-1">
          {{ $t('vip.bannerReferralBenefits') }}
        </h2>
      </div>
      <div class="vip-benefit__card">
        <div class="card-wrapper text-headline-4 color-text-static-0">
          <div class="left-circle w-34px h-34px" />
          <i18n-t keypath="vip.benefitCardDesc">
            <template #number>
              <span class="color-state-yellow-400">&nbsp;+7&nbsp;</span>
            </template>
          </i18n-t>
          <div class="right-circle w-34px h-34px" />
        </div>
        <div class="card-dig" />
        <div class="card-icon">
          <v-svg-icon icon="Line" size="35" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.vip-benefit__container {
  width: 1250px;
  max-width: 100%;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  cursor: pointer;

  @media (max-width: 960px) {
    justify-content: center;
  }

  .vip-benefit__content {
    flex: 1;
    min-width: 320px;
    max-width: 712px;

    .vip-benefit__title {
      position: relative;
      display: inline-block;
      margin: 0;
      color: var(--v-text-brand-1);
      line-height: 1.2;
    }

    .vip-benefit__desc {
      align-items: center;
      gap: 16px;
    }
    .vip-benefit__card {
      position: relative;
      margin-top: 54px;
      transform: rotateZ(6deg);
      .card-wrapper {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 80px;
        width: 440px;
        min-width: 428px;
        position: relative;
        background-color: var(--v-bg-brand-1);
      }
      .card-dig {
        position: absolute;
        left: 15px;
        top: 7px;
        width: 10px;
        height: 10px;
        background-color: var(--v-bg-brand-1-light);
        border-radius: 50%;
      }
      .card-icon {
        position: absolute;
        top: -26px;
        left: 3px;
      }
      .left-circle,
      .right-circle {
        background-color: var(--v-bg-brand-1-light);
        border-radius: 50%;
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
      }
      .left-circle {
        left: -17px;
      }
      .right-circle {
        right: -17px;
      }
    }
  }

  .vip-benefit__image {
    width: 475px;
    height: 310px;
    object-fit: contain;

    @media (max-width: 960px) {
      display: none;
    }
  }
}
</style>
