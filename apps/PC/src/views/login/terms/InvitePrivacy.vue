<script setup lang="ts">
import { LocaleType } from '@valulu/enums'
import { InvitePrivacyENUS, InvitePrivacyVIVN, InvitePrivacyZHCN, InvitePrivacyZHTW } from '@valulu/terms'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

const router = useRouter()
</script>

<template>
  <div class="terms-container">
    <!-- 简中 -->
    <InvitePrivacyZHCN v-if="appStore.locale === LocaleType.ZH_CN" />

    <!-- 繁中 -->
    <InvitePrivacyZHTW v-else-if="appStore.locale === LocaleType.ZH_TW" />

    <!-- 越南语 -->
    <InvitePrivacyVIVN v-else-if="appStore.locale === LocaleType.VI_VN" />

    <!-- 英语 -->
    <InvitePrivacyENUS v-else />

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
