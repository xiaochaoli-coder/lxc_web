<script setup lang="ts">
import emptyBannerImg from '@/assets/images/user/trade/empty-banner.png'
import emptyGuide1Img from '@/assets/images/user/trade/empty-guide-1.png'
import emptyGuide2Img from '@/assets/images/user/trade/empty-guide-2.png'
import emptyGuide3Img from '@/assets/images/user/trade/empty-guide-3.png'
import { openUrl } from '@/utils'

interface Props {
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false
})

const router = useRouter()
const bitgetRegisterUrl = import.meta.env.VITE_FAST_API_BITGET_REGISTER_URL

const guideItems = [
  {
    titleKey: 'user.tradeApiEmptyGuide1Title',
    descKey: 'user.tradeApiEmptyGuide1Desc',
    image: emptyGuide1Img
  },
  {
    titleKey: 'user.tradeApiEmptyGuide2Title',
    descKey: 'user.tradeApiEmptyGuide2Desc',
    image: emptyGuide2Img
  },
  {
    titleKey: 'user.tradeApiEmptyGuide3Title',
    descKey: 'user.tradeApiEmptyGuide3Desc',
    image: emptyGuide3Img
  }
]

function handleBindApiKey() {
  router.push('/user/tradeApi/api')
}

function handleOpenBitgetRegister() {
  if (!bitgetRegisterUrl)
    return

  openUrl(bitgetRegisterUrl)
}
</script>

<template>
  <div class="trade-api-empty">
    <div class="trade-api-empty__banner flex items-start justify-between gap-24px">
      <div class="trade-api-empty__banner-content flex flex-col gap-16px">
        <h2 class="trade-api-empty__banner-title text-headline-1 color-text-brand-1">
          {{ $t('user.tradeApiEmptyBannerTitle') }}
        </h2>
        <p class="trade-api-empty__banner-desc text-body-1 color-text-800">
          {{ $t('user.tradeApiEmptyBannerDesc') }}
        </p>
        <t-button size="large" theme="primary" class="trade-api-empty__banner-btn" :disabled="props.disabled" @click="handleBindApiKey">
          {{ $t('user.tradeApiEmptyBindApiKey') }}
        </t-button>
      </div>
      <img
        class="trade-api-empty__banner-image"
        :src="emptyBannerImg"
        alt=""
      >
    </div>

    <v-card class="trade-api-empty__card">
      <template #title>
        <span class="text-body-1b color-text-950">
          {{ $t('user.tradeApiEmptyTradingTitle') }}
        </span>
      </template>

      <p class="text-body-3 color-text-600">
        {{ $t('user.tradeApiEmptyTradingDesc') }}
      </p>
      <i18n-t keypath="user.fastApiRegisterBitget" tag="p" class="text-body-3 color-text-600 mb-24px">
        <template #link>
          <t-link theme="primary" @click="handleOpenBitgetRegister">
            {{ $t('user.fastApiRegisterBitgetLink') }}
          </t-link>
        </template>
      </i18n-t>

      <div class="trade-api-empty__guide-list flex flex-nowrap gap-16px">
        <div
          v-for="item in guideItems"
          :key="item.titleKey"
          class="trade-api-empty__guide-item flex flex-col gap-12px"
        >
          <div class="trade-api-empty__guide-text">
            <p class="text-body-3b color-text-950 mb-4px">
              {{ $t(item.titleKey) }}
            </p>
            <p class="text-body-3 color-text-600">
              {{ $t(item.descKey) }}
            </p>
          </div>
          <img
            class="trade-api-empty__guide-image"
            :src="item.image"
            alt=""
          >
        </div>
      </div>
    </v-card>
  </div>
</template>

<style scoped lang="less">
.trade-api-empty {
  display: flex;
  flex-direction: column;
  gap: 16px;

  &__banner {
    padding: 32px;
    padding-right: 48px;
    border-radius: 4px;
    background: var(--v-bg-brand-1-light);
  }

  &__banner-content {
    flex: 1;
    min-width: 0;
  }

  &__banner-desc {
    max-width: 575px;
    min-height: 56px;
  }

  &__banner-btn {
    align-self: flex-start;
  }

  &__banner-image {
    flex-shrink: 0;
    align-self: center;
    width: 280px;
    max-width: 40%;
    height: auto;
    object-fit: contain;
  }

  &__guide-item {
    flex: 1;
    min-width: 0;
    padding: 16px;
    background: var(--v-bg-50);
  }

  &__guide-text {
    min-height: 78px;
  }

  &__guide-image {
    width: 100%;
    height: auto;
    object-fit: contain;
  }

  @media (max-width: 960px) {
    &__banner-image {
      display: none;
    }
  }
}
</style>
