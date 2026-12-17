<script setup lang="ts">
import { LocaleType } from '@valulu/enums'
import { PrivacyEN, PrivacyVIVN, PrivacyZHCN, PrivacyZHTW, TermsEN, TermsVIVN, TermsZHCN, TermsZHTW } from '@valulu/terms'
import { useRouter } from 'uni-mini-router'
import { useAppStore } from '@/stores/app'

const props = defineProps({
  type: {
    type: String,
    required: true
  }
})
const appStore = useAppStore()
const language = computed(() => appStore.locale)
const router = useRouter()

provide('navigate', (url: string) => router.push(url))
provide('privacyPolicyUrl', '/pages/about/terms/privacy')
provide('invitePolicyUrl', '/pages/about/terms/invitePrivacy')

const scrollTop = ref<number>(0)
onPageScroll(e => {
  scrollTop.value = e.scrollTop
})
</script>

<template>
  <view>
    <view class="p-32rpx">
      <!-- 服务条款 -->
      <template v-if="type === 'terms'">
        <!-- 简中 -->
        <TermsZHCN v-if="language === LocaleType.ZH_CN" />
        <!-- 繁中 -->
        <TermsZHTW v-else-if="language === LocaleType.ZH_TW" />
        <!-- 越南语 -->
        <TermsVIVN v-else-if="language === LocaleType.VI_VN" />
        <!-- 英语 -->
        <TermsEN v-else />
      </template>

      <!-- 隐私政策 -->
      <template v-if="type === 'privacy'">
        <!-- 简中 -->
        <PrivacyZHCN v-if="language === LocaleType.ZH_CN" />
        <!-- 繁中 -->
        <PrivacyZHTW v-else-if="language === LocaleType.ZH_TW" />
        <!-- 越南语 -->
        <PrivacyVIVN v-else-if="language === LocaleType.VI_VN" />
        <!-- 英语 -->
        <PrivacyEN v-else />
      </template>
    </view>

    <wd-backtop :scroll-top="scrollTop" />
  </view>
</template>

<style lang="scss" scoped></style>
