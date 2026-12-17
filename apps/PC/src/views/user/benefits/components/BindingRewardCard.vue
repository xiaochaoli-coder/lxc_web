<script lang="ts" setup>
import type { BindingRewardStatus } from '@valulu/api/activityCenter'
import { useAppStore } from '@/stores/app'
import { openUrl } from '@/utils'
import { ACTIVITY_PAGE_LINKS, ACTIVITY_ROUTES } from '../constants'

const props = defineProps<{
  credit: number
  status: BindingRewardStatus
}>()

const router = useRouter()
const appStore = useAppStore()

const ctaLabel = computed(() => {
  if (props.status === 'CLAIMED')
    return $t('benefit.bindApiClaimed')
  if (props.status === 'ELIGIBLE')
    return $t('benefit.bindApiPending')
  return $t('benefit.bindApiCta')
})

const ctaDisabled = computed(() => props.status !== 'UNBOUND')

function handleBind() {
  if (ctaDisabled.value)
    return
  router.push(ACTIVITY_ROUTES.bindApi)
}

function openRegister() {
  if (!ACTIVITY_PAGE_LINKS.bitgetRegisterUrl)
    return
  openUrl(ACTIVITY_PAGE_LINKS.bitgetRegisterUrl)
}
</script>

<template>
  <div class="bind-card flex flex-col gap-32px p-16px border-1px border-solid border-[var(--v-border-200)] bg-[var(--v-bg-000)]">
    <div class="flex items-center gap-16px flex-wrap">
      <div class="flex items-center gap-8px">
        <div class="card-no text-body-3b color-text-brand-1 flex items-center justify-center shrink-0">
          01
        </div>
        <h2 class="text-body-1b color-text-950">
          {{ $t('benefit.bindApiTitle') }}
        </h2>
      </div>
      <div class="tag text-caption-1b color-text-brand-1 px-8px h-32px flex items-center">
        {{ $t('benefit.bindApiHeaderTag') }}
      </div>
    </div>

    <div class="bind-card__body flex gap-20px">
      <div class="bind-card__step bind-card__step--bind flex gap-16px p-16px border-1px border-solid border-[var(--v-border-200)]">
        <div class="step-no text-caption-1b color-text-brand-1 flex items-center justify-center shrink-0">
          1
        </div>
        <div class="flex flex-col justify-between gap-12px flex-1 min-w-0 py-4px">
          <div class="flex items-center gap-12px flex-wrap">
            <p class="text-body-2b color-text-950">
              {{ $t('benefit.bindApiStep1Title') }}
            </p>
          </div>

          <div class="flex items-center gap-12px">
            <p class="text-headline-3 color-text-brand-1 shrink-0">
              {{ credit }}
              <span class="text-body-2b color-text-brand-1">Token</span>
            </p>
            <div class="tag text-caption-1b color-text-brand-1 px-8px h-32px flex items-center">
              {{ $t('benefit.bindApiTag') }}
            </div>
          </div>
          <div class="flex flex-col gap-4px min-w-0">
            <p class="text-caption-1 color-text-500">
              {{ $t('benefit.bindApiSub') }}
            </p>
          </div>

          <t-button
            variant="outline"
            theme="primary"
            block
            :disabled="ctaDisabled"
            @click="handleBind"
          >
            {{ ctaLabel }}
          </t-button>
        </div>
      </div>

      <div class="bind-card__step bind-card__step--register flex gap-16px p-16px border-1px border-solid border-[var(--v-border-200)]">
        <div class="step-no text-caption-1b color-text-brand-1 flex items-center justify-center shrink-0">
          2
        </div>
        <div class="flex flex-col gap-24px flex-1 min-w-0 py-4px">
          <div class="flex flex-col gap-12px">
            <p class="text-body-2b color-text-950">
              {{ $t('benefit.bindApiStep2Title') }}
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
    </div>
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

.bind-card {
  &__step {
    min-width: 0;

    &--bind {
      width: 50%;
      flex-shrink: 0;
    }

    &--register {
      flex: 1;
    }
  }
}

:deep(.t-button.t-is-disabled) {
  border-color: var(--v-border-100);
  background-color: var(--v-bg-100);
  color: var(--v-text-300);
}

@media screen and (max-width: 1400px) {
  .bind-card {
    &__body {
      flex-direction: column;
    }
    &__step {
      width: 100%;
    }
  }
}
</style>
