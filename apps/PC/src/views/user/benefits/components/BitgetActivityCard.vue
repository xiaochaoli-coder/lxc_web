<script lang="ts" setup>
import { useAppStore } from '@/stores/app'
import { openUrl } from '@/utils'
import { ACTIVITY_PAGE_LINKS } from '../constants'
import TipBar from './TipBar.vue'

const appStore = useAppStore()

const bitgetNewcomerTiers = computed(() => [
  {
    rewardUsdt: 20,
    rule1: $t('benefit.bitgetTier20Rule1'),
    rule2: $t('benefit.bitgetTier20Rule2')
  },
  {
    rewardUsdt: 50,
    rule1: $t('benefit.bitgetTier50Rule1'),
    rule2: $t('benefit.bitgetTier50Rule2')
  },
  {
    rewardUsdt: 80,
    rule1: $t('benefit.bitgetTier80Rule1'),
    rule2: $t('benefit.bitgetTier80Rule2')
  }
])

function openRegister() {
  if (!ACTIVITY_PAGE_LINKS.bitgetRegisterUrl)
    return
  openUrl(ACTIVITY_PAGE_LINKS.bitgetRegisterUrl)
}

function openDetail() {
  openUrl(ACTIVITY_PAGE_LINKS.bitgetActivityDetailUrl)
}
</script>

<template>
  <div class="bitget-card flex flex-col gap-32px p-16px border-1px border-solid border-[var(--v-border-200)] bg-[var(--v-bg-000)]">
    <div class="flex items-center gap-16px flex-wrap">
      <div class="flex items-center gap-8px">
        <div class="card-no text-body-3b color-text-brand-1 flex items-center justify-center shrink-0">
          03
        </div>
        <h2 class="text-body-1b color-text-950">
          {{ $t('benefit.bitgetTitle') }}
        </h2>
      </div>
      <div class="tag text-caption-1b color-text-brand-1 px-8px h-32px flex items-center">
        {{ $t('benefit.bitgetTag') }}
      </div>
    </div>

    <div class="bitget-card__body flex gap-20px">
      <div class="bitget-card__step flex gap-16px p-16px border-1px border-solid border-[var(--v-border-200)]">
        <div class="step-no text-caption-1b color-text-brand-1 flex items-center justify-center shrink-0">
          1
        </div>
        <div class="flex flex-col gap-24px flex-1 min-w-0">
          <div class="flex flex-col gap-12px">
            <p class="text-body-2b color-text-950">
              {{ $t('benefit.bitgetStep1Title') }}
            </p>
            <div class="tag inline-flex items-center gap-4px px-8px h-32px w-fit">
              <v-svg-icon icon="CheckSquare" size="20px" :color="appStore.semanticColor.icon['brand-1']" />
              <span class="text-caption-1b color-text-brand-1">{{ $t('benefit.bitgetStep1Badge') }}</span>
            </div>
            <p class="text-caption-1 color-text-600">
              {{ $t('benefit.bitgetStep1Desc') }}
            </p>
          </div>
          <t-button theme="primary" block @click="openRegister">
            {{ $t('benefit.bitgetRegisterCta') }}
          </t-button>
        </div>
      </div>

      <div class="bitget-card__step bitget-card__step--wide flex gap-16px p-16px border-1px border-solid border-[var(--v-border-200)]">
        <div class="step-no text-caption-1b color-text-brand-1 flex items-center justify-center shrink-0">
          2
        </div>
        <div class="flex flex-col gap-12px flex-1 min-w-0">
          <p class="text-body-2b color-text-950">
            {{ $t('benefit.bitgetStep2Title') }}
          </p>
          <p class="text-caption-1b color-text-500">
            {{ $t('benefit.bitgetStep2Desc') }}
          </p>
          <div class="tier-row border-1px border-solid border-[var(--v-border-200)] flex">
            <div
              v-for="(tier, index) in bitgetNewcomerTiers"
              :key="tier.rewardUsdt"
              class="tier-item flex flex-col gap-4px px-16px py-8px"
              :class="index < bitgetNewcomerTiers.length - 1 && 'tier-item--divider'"
            >
              <div class="flex items-end gap-4px">
                <span class="text-body-2b color-text-brand-1">{{ tier.rewardUsdt }}</span>
                <span class="text-caption-2 color-text-950 pb-4px">{{ $t('benefit.usdt') }}</span>
              </div>
              <p class="text-caption-3b color-text-950">
                {{ tier.rule1 }}
              </p>
              <p class="text-caption-3b color-text-500">
                {{ tier.rule2 }}
              </p>
            </div>
          </div>
          <button type="button" class="bitget-link text-caption-1b color-text-brand-1 w-fit" @click="openDetail">
            {{ $t('benefit.bitgetDetailLink') }}
          </button>
        </div>
      </div>
    </div>

    <TipBar :text="$t('benefit.bitgetTip')" />
  </div>
</template>

<style scoped lang="less">
.card-no {
  width: 32px;
  height: 32px;
  background: var(--v-bg-brand-1-light);
}

.tag {
  background: var(--v-bg-brand-1-light);
}

.step-no {
  width: 32px;
  height: 32px;
  border-radius: 16px;
  border: 2px solid var(--v-border-brand-1, var(--v-bg-brand-1));
  background: var(--v-bg-brand-1-light);
  box-sizing: border-box;
}

.bitget-card {
  &__step {
    width: 430px;
    flex-shrink: 0;

    &--wide {
      width: auto;
      flex: 1;
      min-width: 0;
    }
  }
}

.tier-item {
  flex: 1;
  min-width: 0;

  &--divider {
    border-right: 1px solid var(--v-border-200);
  }
}

.bitget-link {
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
}
</style>
