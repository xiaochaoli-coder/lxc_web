<script setup lang="ts">
import { LocaleType } from '@valulu/enums'
import { VipAgreementENUS, VipAgreementVIVN, VipAgreementZHCN, VipAgreementZHTW } from '@valulu/terms'
import { useAppStore } from '@/stores/app'

definePage({
  layout: false
})
const appStore = useAppStore()
const scrollTop = ref<number>(0)
onPageScroll(e => {
  scrollTop.value = e.scrollTop
})
</script>

<template>
  <uni-layout name="default">
    <template #title>
      {{ $t('vip.agreement') }}
    </template>
    <view>
      <view class="p-32rpx">
        <!-- 简中 -->
        <VipAgreementZHCN v-if="appStore.locale === LocaleType.ZH_CN" />

        <!-- 繁中 -->
        <VipAgreementZHTW v-else-if="appStore.locale === LocaleType.ZH_TW" />

        <!-- 越南语 -->
        <VipAgreementVIVN v-else-if="appStore.locale === LocaleType.VI_VN" />

        <!-- 英语 -->
        <VipAgreementENUS v-else />
      </view>
      <wd-backtop :scroll-top="scrollTop" />
    </view>
  </uni-layout>
</template>

<style lang="scss" scoped>
.vipAgreement-container {
  max-width: 1440px;
  margin: 0 auto;
  padding: 2rem 20px;
}
</style>
