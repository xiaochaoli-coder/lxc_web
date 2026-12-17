<script setup lang="ts">
import { LocaleType } from '@valulu/enums'
import { PrivacyEN, PrivacyVIVN, PrivacyZHCN, PrivacyZHTW } from '@valulu/terms'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

const router = useRouter()

provide('privacyPolicyUrl', '/login/privacy')
provide('navigate', (url: string) => router.push(url))
</script>

<template>
  <div class="terms-container">
    <!-- 简中 -->
    <PrivacyZHCN v-if="appStore.locale === LocaleType.ZH_CN" />

    <!-- 繁中 -->
    <PrivacyZHTW v-else-if="appStore.locale === LocaleType.ZH_TW" />

    <!-- 越南语 -->
    <PrivacyVIVN v-else-if="appStore.locale === LocaleType.VI_VN" />

    <!-- 英语 -->
    <PrivacyEN v-else />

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
