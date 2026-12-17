<script setup lang="ts">
import { LocaleType } from '@valulu/enums'
import { TermsEN, TermsVIVN, TermsZHCN, TermsZHTW } from '@valulu/terms'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

const router = useRouter()

provide('privacyPolicyUrl', '/privacy')
provide('invitePolicyUrl', '/invitePrivacy')
provide('navigate', (url: string) => router.push(url))
</script>

<template>
  <div class="terms-container">
    <!-- 简中 -->
    <TermsZHCN v-if="appStore.locale === LocaleType.ZH_CN" />

    <!-- 繁中 -->
    <TermsZHTW v-else-if="appStore.locale === LocaleType.ZH_TW" />

    <!-- 越南语 -->
    <TermsVIVN v-else-if="appStore.locale === LocaleType.VI_VN" />

    <!-- 英语 -->
    <TermsEN v-else />

    <t-back-top size="small" />
  </div>
</template>

<style lang="scss" scoped>
.terms-container {
  max-width: 1440px;
  margin: 0 auto;
  padding: 2rem 20px;
}
</style>
