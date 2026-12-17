<script setup lang="ts">
import { LocaleType } from '@valulu/enums'
import { VipAgreementENUS, VipAgreementVIVN, VipAgreementZHCN, VipAgreementZHTW } from '@valulu/terms'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

const router = useRouter()
</script>

<template>
  <div class="vipAgreement-container">
    <!-- 简中 -->
    <VipAgreementZHCN v-if="appStore.locale === LocaleType.ZH_CN" />

    <!-- 繁中 -->
    <VipAgreementZHTW v-else-if="appStore.locale === LocaleType.ZH_TW" />

    <!-- 越南语 -->
    <VipAgreementVIVN v-else-if="appStore.locale === LocaleType.VI_VN" />

    <!-- 英语 -->
    <VipAgreementENUS v-else />

    <t-back-top size="small" />
  </div>
</template>

<style lang="scss" scoped>
.vipAgreement-container {
  max-width: 1440px;
  margin: 0 auto;
  padding: 2rem 20px;
}
</style>
