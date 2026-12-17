<script setup lang="ts">
import { LocaleType } from '@valulu/enums'
import {
  ValueClawAgreementENUS,
  ValueClawAgreementVIVN,
  ValueClawAgreementZHCN,
  ValueClawAgreementZHTW
} from '@valulu/terms'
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
      {{ $t('vip.valueClawAgreement') }}
    </template>
    <view>
      <view class="p-32rpx">
        <ValueClawAgreementZHCN v-if="appStore.locale === LocaleType.ZH_CN" />
        <ValueClawAgreementZHTW v-else-if="appStore.locale === LocaleType.ZH_TW" />
        <ValueClawAgreementVIVN v-else-if="appStore.locale === LocaleType.VI_VN" />
        <ValueClawAgreementENUS v-else />
      </view>
      <wd-backtop :scroll-top="scrollTop" />
    </view>
  </uni-layout>
</template>
