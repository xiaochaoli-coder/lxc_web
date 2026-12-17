<script setup lang="ts">
import { LocaleType } from '@valulu/enums'
import { NativeSvgIcon } from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'

const STORAGE_KEY = 'trade_activity_banner_closed'

const router = useRouter()
const appStore = useAppStore()

const isEmbedded = computed(() => {
  return [LocaleType.VI_VN, LocaleType.EN_US].includes(appStore.locale)
})

function readVisible() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) !== '1'
  } catch {
    return true
  }
}

const visible = ref(readVisible())

function close() {
  visible.value = false
  try {
    sessionStorage.setItem(STORAGE_KEY, '1')
  } catch {
    // ignore quota / private mode
  }
}

function handleParticipate() {
  router.push('/user/benefits')
}
</script>

<template>
  <div v-if="visible" class="trade-activity-banner cursor-pointer" :class="{ 'is-embedded': isEmbedded }">
    <div class="trade-activity-banner__glow" aria-hidden="true" />

    <div class="trade-activity-banner__inner" @click="handleParticipate">
      <div class="trade-activity-banner__leading">
        <img
          class="trade-activity-banner__gift"
          src="@/assets/images/benefits/Gift.png"
          alt=""
        >
        <div class="trade-activity-banner__title-wrap">
          <h2 class="trade-activity-banner__title text-headline-4 color-text-brand-1">
            {{ $t('benefit.entryBannerTitle') }}
          </h2>
          <span class="trade-activity-banner__tag text-caption-1b color-text-brand-1">
            {{ $t('benefit.entryBannerTag') }}
          </span>
        </div>
      </div>

      <div class="trade-activity-banner__desc text-body-3b color-text-950">
        <div class="trade-activity-banner__desc-wrap">
          <span>{{ $t('benefit.entryBannerDesc1') }}</span>
          <span class="trade-activity-banner__desc-separator" />
          <span>{{ $t('benefit.entryBannerDesc2') }}</span>
        </div>
        <img
          class="trade-activity-banner__token"
          src="@/assets/images/benefits/Group.png"
          alt=""
        >
      </div>

      <t-button
        class="trade-activity-banner__cta shrink-0"
        theme="primary"
        @click="handleParticipate"
      >
        {{ $t('benefit.entryBannerCta') }}
      </t-button>
    </div>

    <button
      type="button"
      class="trade-activity-banner__close"
      :aria-label="$t('common.close')"
      @click="close"
    >
      <NativeSvgIcon
        icon="DeleteCircle"
        size="24"
        :color="String(appStore.semanticColor.icon['950'])"
      />
    </button>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.trade-activity-banner {
  position: relative;
  width: 100%;
  height: 100px;
  overflow: visible;
  background: var(--v-bg-000);
  border-bottom: 1px solid var(--v-border-50);

  &.is-embedded {
    .trade-activity-banner__title {
      .text-body-1b();
    }
    .trade-activity-banner__desc {
      .text-caption-1b();
    }
  }

  &__glow {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: var(--v-bg-brand-1-light);
  }

  &__inner {
    position: relative;
    z-index: 1;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 32px;
    padding: 0 20px 0 0;
    max-width: 1440px;
    margin: 0 auto;
  }

  &__leading {
    display: flex;
    align-items: center;
    gap: 20px;
    min-width: 0;
    flex-shrink: 0;
  }

  &__gift {
    width: 120px;
    height: 120px;
    margin-top: -12px;
    object-fit: contain;
    pointer-events: none;
  }

  &__token {
    width: 34px;
    height: 34px;
    object-fit: contain;
    flex-shrink: 0;
  }

  &__title-wrap {
    display: flex;
    align-items: center;
    gap: 16px;
    min-width: 0;
  }

  &__title {
    margin: 0;
    white-space: nowrap;
  }

  &__tag {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 32px;
    padding: 0 8px;
    white-space: nowrap;
    background: var(--v-bg-brand-1-light);
    border: 1px solid var(--v-border-brand-1);
    color: var(--v-text-brand-1);
  }

  &__desc {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    flex: 1;
    min-width: 0;
    white-space: nowrap;
  }

  &__desc-wrap {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  &__desc-separator {
    display: inline-block;
    width: 1px;
    height: 16px;
    background: var(--v-bg-950);
  }

  &__cta {
    min-width: 140px;
  }

  &__close {
    position: absolute;
    top: 12px;
    right: 12px;
    z-index: 2;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
  }

  @media (max-width: 1500px) {
    &__close {
      top: 4px;
      right: 4px;
    }
  }
  @media (max-width: 1400px) {
    .trade-activity-banner__desc-wrap {
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
      .trade-activity-banner__desc-separator {
        display: none;
      }
    }
  }
  @media (max-width: 1100px) {
    .trade-activity-banner__desc {
      display: none;
    }
  }
}
</style>
