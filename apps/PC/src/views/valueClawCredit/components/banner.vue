<script setup lang="ts">
import { api_valueClawCreditBalance } from '@valulu/api/valueClaw'
import { useRequest } from 'alova/client'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'

const appStore = useAppStore()
const userStore = useUserStore()
const router = useRouter()

const { data: balanceInfo } = useRequest(api_valueClawCreditBalance, {
  immediate: true,
  middleware: (context, next) => {
    if (!userStore.isLogin) return
    next()
  }
})

function goToConsole() {
  router.push('/agentHub/dev-portal/home')
}

function openValueClawDocUrl() {
  router.push('/docs/valueClawIntro')
}
</script>

<template>
  <div class="value-claw-credit-banner" :class="{ 'is-en-us': ['en-US'].includes(appStore.locale), 'is-vi-vn': ['vi-VN'].includes(appStore.locale) }">
    <div class="value-claw-credit-banner__breadcrumb text-caption-1 color-text-500">
      <span class="cursor-pointer hover:color-text-brand-1" @click="goToConsole">
        {{ $t('valueClawCredit.console') }}
      </span>
      <v-svg-icon icon="TaillessLineArrowRight1" size="16" :color="appStore.semanticColor.icon['500']" />
      <span class="cursor-pointer color-text-950 text-caption-1b hover:color-text-brand-1">{{ $t('valueClawCredit.buyTitle') }}</span>
    </div>
    <div class="value-claw-credit-banner__title text-headline-2 color-text-950 mb-16px">
      {{ $t('valueClawCredit.bannerTitle') }}
    </div>
    <div class="value-claw-credit-banner__description text-body-1 color-text-950 mb-16px">
      {{ $t('valueClawCredit.bannerDescription') }}
    </div>
    <div class="value-claw-credit-banner__info">
      <div class="text-caption-2 color-text-500 mb-6px">
        {{ $t('valueClawCredit.tokenDescription') }}
      </div>
      <div class="flex items-end gap-8px">
        <span class="text-headline-4 color-text-brand-1">
          {{ $b(balanceInfo?.totalBalance).toFormat() }}
        </span>
        <span class="text-caption-2 color-text-500 pb-4px">
          tokens
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.value-claw-credit-banner {
  width: 1521px;
  max-width: 100%;
  box-sizing: border-box;

  &__breadcrumb {
    margin-bottom: 32px;
    display: flex;
    align-items: center;
  }

  &__title {
    .user-info {
      border: 1px solid var(--v-border-200);
      width: 720px;
    }
  }
  &__info {
    border: 1px solid var(--v-border-200);
    padding: 20px;
  }
}
</style>
