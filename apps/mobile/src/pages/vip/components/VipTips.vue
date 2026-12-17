<script setup lang="tsx">
import { LocaleType } from '@valulu/enums'
import ConfigProvider from '@/layouts/components/ConfigProvider.vue'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const appStore = useAppStore()
const visible = ref(false)

function Title({ title }: { title?: string }, { slots }: { slots: Slots }) {
  return <div class="text-caption-1b color-text-950 mb-16rpx">{slots.default?.() ?? title}</div>
}
function BoldText({ text }: { text?: string }, { slots }: { slots: Slots }) {
  return <span class="text-caption-1b color-text-700">{slots.default?.() ?? text}</span>
}

function planDescription() {
  switch (appStore.locale) {
    case LocaleType.ZH_CN:
      return (
        <span>
          本产品提供
          <BoldText> VIP </BoldText>
          和
          <BoldText> SVIP </BoldText>
          两种套餐，不同套餐对应不同功能与权益，请根据需求选择。
        </span>
      )
    case LocaleType.ZH_TW:
      return (
        <span>
          本產品提供
          <BoldText> VIP </BoldText>
          和
          <BoldText> SVIP </BoldText>
          兩種套餐，不同套餐對應不同功能與權益，請根據需求選擇。
        </span>
      )
    case LocaleType.EN_US:
      return (
        <span>
          This product offers two subscription plans:
          <BoldText> VIP </BoldText>
          and
          <BoldText> SVIP </BoldText>
          . Each plan provides different features and benefits. Please choose according to your needs.
        </span>
      )
    case LocaleType.VI_VN:
      return (
        <span>
          Sản phẩm này cung cấp hai gói đăng ký:
          <BoldText> VIP </BoldText>
          và
          <BoldText> SVIP </BoldText>
          . Mỗi gói mang lại các tính năng và quyền lợi khác nhau. Vui lòng lựa chọn theo nhu cầu.
        </span>
      )
  }
}
function planUpgradeConversion1() {
  switch (appStore.locale) {
    case LocaleType.ZH_CN:
      return (
        <span>
          在已订阅 VIP 的情况下购买 SVIP，
          <BoldText>剩余的 VIP 时长将按固定比例折算为 SVIP 时长。</BoldText>
        </span>
      )
    case LocaleType.ZH_TW:
      return (
        <span>
          在已訂閱 VIP 的情況下購買 SVIP，
          <BoldText>剩餘的 VIP 時長將按固定比例折算為 SVIP 時長。</BoldText>
        </span>
      )
    case LocaleType.EN_US:
      return (
        <span>
          If you purchase the SVIP plan while already subscribed to the VIP plan,
          <BoldText> the remaining VIP plan duration will be converted into SVIP plan duration at a fixed ratio.</BoldText>
        </span>
      )
    case LocaleType.VI_VN:
      return (
        <span>
          Nếu bạn mua SVIP khi đang đăng ký VIP,
          <BoldText> thời hạn còn lại của VIP sẽ được chuyển đổi thành thời hạn SVIP theo tỷ lệ cố định.</BoldText>
        </span>
      )
  }
}
function planUpgradeConversion2() {
  switch (appStore.locale) {
    case LocaleType.ZH_CN:
      return (
        <span>
          折算完成后，需用户
          <BoldText>手动领取，领取后立即生效。</BoldText>
        </span>
      )
    case LocaleType.ZH_TW:
      return (
        <span>
          折算完成後，需用戶
          <BoldText>手動領取，領取後立即生效。</BoldText>
        </span>
      )
    case LocaleType.EN_US:
      return (
        <span>
          After conversion, you need to
          <BoldText> manually claim the converted duration. It will take effect immediately upon claiming.</BoldText>
        </span>
      )
    case LocaleType.VI_VN:
      return (
        <span>
          Sau khi chuyển đổi, bạn cần
          <BoldText> tự nhận thời hạn đã chuyển đổi. Thời hạn này sẽ có hiệu lực ngay sau khi nhận.</BoldText>
        </span>
      )
  }
}
const router = useRouter()
function handleAgreement() {
  router.push('/pages/about/terms/vipAgreement')
}
function open() {
  visible.value = true
}
defineExpose({
  open
})
</script>

<template>
  <wd-root-portal>
    <ConfigProvider>
      <wd-overlay :z-index="100" :show="visible" @click="visible = false">
        <view class="guide-modal">
          <view class="mt-32rpx mx-32rpx color-text-950 text-body-3b text-align-center">
            {{ $t('vip.subscribeDesc') }}
          </view>
          <scroll-view class="mt-16rpx px-32rpx max-h-600rpx color-text-600 text-caption-1" :scroll-y="true">
            <view class="flex flex-col gap-32px text-caption-1 color-text-500 text-left">
              <view>
                <Title>{{ $t('vip.planDescription') }}</Title>
                <view class="mb-8px">
                  <view class="mb-8px">
                    <planDescription />
                  </view>
                  <view class="mb-8px">
                    {{ $t('vip.planDescriptionDesc') }}
                  </view>
                </view>
              </view>
              <view>
                <Title>{{ $t('vip.planUpgradeConversion') }}</Title>
                <view class="mb-8px">
                  <planUpgradeConversion1 />
                </view>
                <view class="mb-8px">
                  <planUpgradeConversion2 />
                </view>
              </view>
              <view>
                {{ $t('vip.moreInfo') }}
                <view class="text-caption-1 color-text-brand-1 cursor-pointer whitespace-nowrap" @click.stop="handleAgreement">
                  {{ $t('vip.agreement') }}
                </view>
              </view>
            </view>
          </scroll-view>
          <wd-button class=" mt-32rpx w-full" type="info" size="large" variant="plain">
            {{ $t('welcome.iKnow') }}
          </wd-button>
        </view>
      </wd-overlay>
    </ConfigProvider>
  </wd-root-portal>
</template>

<style scoped lang="scss">
.wd-overlay {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.guide-modal {
  width: 600rpx;
  background-color: var(--v-bg-dialog-000);

  strong {
    color: var(--v-text-brand-1);
    font-weight: 600;
  }

  :deep(.wd-button.is-plain.is-info) {
    color: var(--v-text-brand-1);
    border: none;
    border-top: 2rpx solid var(--wot-button-info-plain-border);
    background-color: transparent !important;
  }
}
</style>
