<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const appStore = useAppStore()
const iconBrand = computed(() => appStore.semanticColor.icon['950'])
</script>

<template>
  <section class="activate-detail mx-auto max-w-1440px px-16px pb-48px pt-16px">
    <h2 class="m-0 mb-72px text-center text-headline-2 color-text-brand-1">
      {{ $t('valueClawActivate.activitySectionTitle') }}
    </h2>
    <div class="flex flex-col gap-24px lg:flex-row lg:flex-justify-center">
      <article
        class="activate-detail__card border border-solid border-[var(--v-border-brand-1)] bg-[var(--v-bg-000)] p-16px lg:w-464px"
      >
        <div class="activate-detail__icon-wrap mb-16px flex size-80px flex-items-center flex-justify-center bg-[var(--v-bg-brand-1-light)]">
          <SvgIcon
            icon="LightbulbOn"
            size="44"
            class="shrink-0"
            :color="iconBrand"
          />
        </div>
        <h3 class="m-0 mb-16px text-body-1b color-text-950">
          {{ $t('valueClawActivate.cardHowTitle') }}
        </h3>
        <ol class="activate-detail__list activate-detail__list--num m-0 list-decimal text-body-3 color-text-950">
          <li>{{ $t('valueClawActivate.cardHowStep1') }}</li>
          <li>{{ $t('valueClawActivate.cardHowStep2') }}</li>
          <li>{{ $t('valueClawActivate.cardHowStep3') }}</li>
        </ol>
      </article>

      <article
        class="activate-detail__card border border-solid border-[var(--v-border-brand-1)] bg-[var(--v-bg-000)] p-16px lg:w-464px"
      >
        <div class="activate-detail__icon-wrap mb-16px flex size-80px flex-items-center flex-justify-center bg-[var(--v-bg-brand-1-light)]">
          <SvgIcon
            icon="UserIdentifierCard"
            size="44"
            class="shrink-0"
            :color="iconBrand"
          />
        </div>
        <h3 class="m-0 mb-16px text-body-1b color-text-950">
          {{ $t('valueClawActivate.cardRulesTitle') }}
        </h3>
        <div class="text-body-3 color-text-950">
          <p class="activate-detail__para">
            {{ $t('valueClawActivate.cardRulesLine1') }}
          </p>
          <p class="activate-detail__para">
            {{ $t('valueClawActivate.cardRulesLine2') }}
          </p>
          <p class="activate-detail__para mb-0">
            {{ $t('valueClawActivate.cardRulesLine3') }}
          </p>
        </div>
      </article>

      <article
        class="activate-detail__card border border-solid border-[var(--v-border-brand-1)] bg-[var(--v-bg-000)] p-16px lg:w-464px"
      >
        <div class="activate-detail__icon-wrap mb-16px flex size-80px flex-items-center flex-justify-center bg-[var(--v-bg-brand-1-light)]">
          <SvgIcon
            icon="SmartContract"
            size="44"
            class="shrink-0"
            :color="iconBrand"
          />
        </div>
        <h3 class="m-0 mb-16px text-body-1b color-text-950">
          {{ $t('valueClawActivate.cardPermissionTitle') }}
        </h3>
        <div class="text-body-3 color-text-950">
          <p class="activate-detail__para">
            {{ $t('valueClawActivate.cardPermLine1') }}
          </p>
          <p class="activate-detail__para">
            <span>{{ $t('valueClawActivate.cardPermLine2a') }}</span>
            <strong class="text-body-3b color-text-950">{{ $t('valueClawActivate.cardPermBold2') }}</strong>
            <span>{{ $t('valueClawActivate.cardPermLine2b') }}</span>
          </p>
          <p class="activate-detail__para mb-0">
            {{ $t('valueClawActivate.cardPermLine3') }}
          </p>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped lang="less">
.activate-detail {
  &__card {
    border-radius: 0;
  }

  &__icon-wrap {
    border-radius: 0;
  }

  &__para {
    margin: 0 0 12px;
    line-height: 24px;
  }

  &__list {
    &--num {
      padding-left: 0;
      list-style-position: inside;
      line-height: 24px;

      li {
        margin-bottom: 8px;
        padding-left: 0;

        &:last-child {
          margin-bottom: 0;
        }
      }
    }
  }
}
</style>
