<script setup lang="ts">
import { api_updateUserAgreement } from '@valulu/api/user'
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
import { useUserStore } from '@/stores/user'
import { collectUserContext, getPublicIP } from './utils'

const appStore = useAppStore()
const userStore = useUserStore()
const router = useRouter()
const privacy = useTemplateRef<InstanceType<typeof PrivacyZHCN>>('privacy')
const invite = useTemplateRef<InstanceType<typeof InvitePrivacyZHCN>>('invite')
const hasReadEnd = ref<boolean>(false)
function handleNav(key: string) {
  if (key === 'privacy') {
    privacy.value?.$el.scrollIntoView({ behavior: 'smooth' })
  }
  if (key === 'invite') {
    invite.value?.$el.scrollIntoView({ behavior: 'smooth' })
  }
}

const ipInfo = ref<any>(null)
onMounted(async () => {
  ipInfo.value = await getPublicIP(12000)
})

const loading = ref<boolean>()
async function handleAgree() {
  if (loading.value) return
  loading.value = true
  const context = await collectUserContext()
  if (ipInfo.value) {
    context.ip = ipInfo.value
  }
  console.log('User agreed to terms with context:', context)
  const params = {
    agreementIds: userStore.userInfo?.noAgreeIds || [],
    deviceInfo: JSON.stringify(context)
  }
  try {
    const res = await api_updateUserAgreement(params)
    console.log('update res', res)
  } catch (error) {
    console.error('update error', error)
  } finally {
    loading.value = false
    userStore.getUserInfo()
    router.push('/pages/home/index')
  }
}
</script>

<template>
  <view class="prompt-detail">
    <scroll-view class="prompt-content mt-16rpx px-32rpx max-h-80vh" :scroll-y="true" @scrolltolower="hasReadEnd = true">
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
    </scroll-view>
    <view class="prompt-footer">
      <wd-button :disabled="!hasReadEnd" @click="handleAgree">
        {{ $t('notice.agree') }}
      </wd-button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.prompt-detail {
  .prompt-footer {
    width: 100%;
    padding: 32rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border-top: 1px solid var(--v-bg-200);
  }
}
</style>
