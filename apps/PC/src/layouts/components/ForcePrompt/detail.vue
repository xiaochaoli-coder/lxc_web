<script setup lang="ts">
import { LocaleType } from '@valulu/enums'
import {
  InvitePrivacyENUS,
  InvitePrivacyVIVN,
  InvitePrivacyZHCN,
  InvitePrivacyZHTW,
  PrivacyEN,
  PrivacyVIVN,
  PrivacyZHCN,
  PrivacyZHTW,
  TermsEN,
  TermsVIVN,
  TermsZHCN,
  TermsZHTW,
  VipAgreementENUS,
  VipAgreementVIVN,
  VipAgreementZHCN,
  VipAgreementZHTW
} from '@valulu/terms'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
const privacy = useTemplateRef<InstanceType<typeof PrivacyZHCN>>('privacy')
const invite = useTemplateRef<InstanceType<typeof InvitePrivacyZHCN>>('invite')
function handleNav(key: string) {
  if (key === 'privacy') {
    privacy.value?.$el.scrollIntoView({ behavior: 'smooth' })
  }
  if (key === 'invite') {
    invite.value?.$el.scrollIntoView({ behavior: 'smooth' })
  }
}
</script>

<template>
  <div class="prompt-detail">
    <template v-if="appStore.locale === LocaleType.ZH_CN">
      <TermsZHCN class="terms-detail" :custom-nav="true" @nav="handleNav" />
      <InvitePrivacyZHCN ref="invite" class="invite-detail" />
      <PrivacyZHCN ref="privacy" class="privacy-detail" />
      <VipAgreementZHCN class="vip-detail>" />
    </template>
    <template v-else-if="appStore.locale === LocaleType.ZH_TW">
      <TermsZHTW class="terms-detail" :custom-nav="true" @nav="handleNav" />
      <InvitePrivacyZHTW ref="invite" class="invite-detail" />
      <PrivacyZHTW ref="privacy" class="privacy-detail" />
      <VipAgreementZHTW class="vip-detail>" />
    </template>
    <template v-else-if="appStore.locale === LocaleType.VI_VN">
      <TermsVIVN class="terms-detail" :custom-nav="true" @nav="handleNav" />
      <InvitePrivacyVIVN ref="invite" class="invite-detail" />
      <PrivacyVIVN ref="privacy" class="privacy-detail" />
      <VipAgreementVIVN class="vip-detail>" />
    </template>
    <template v-else>
      <TermsEN class="terms-detail" :custom-nav="true" @nav="handleNav" />
      <InvitePrivacyENUS ref="invite" class="invite-detail" />
      <PrivacyEN ref="privacy" class="privacy-detail" />
      <VipAgreementENUS class="vip-detail>" />
    </template>
  </div>
</template>

<style scoped lang="less">

</style>
