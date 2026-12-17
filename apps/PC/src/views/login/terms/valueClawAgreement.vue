<script setup lang="ts">
import { LocaleType } from '@valulu/enums'
import {
  ValueClawAgreementENUS,
  ValueClawAgreementVIVN,
  ValueClawAgreementZHCN,
  ValueClawAgreementZHTW
} from '@valulu/terms'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
</script>

<template>
  <div class="value-claw-agreement-container">
    <ValueClawAgreementZHCN v-if="appStore.locale === LocaleType.ZH_CN" />
    <ValueClawAgreementZHTW v-else-if="appStore.locale === LocaleType.ZH_TW" />
    <ValueClawAgreementVIVN v-else-if="appStore.locale === LocaleType.VI_VN" />
    <ValueClawAgreementENUS v-else />
    <t-back-top size="small" />
  </div>
</template>

<style lang="scss" scoped>
.value-claw-agreement-container {
  max-width: 1440px;
  margin: 0 auto;
  padding: 2rem 20px;
}
</style>
