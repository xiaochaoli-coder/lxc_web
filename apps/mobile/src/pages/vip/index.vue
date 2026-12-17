<script setup lang="ts">
import type { VipProduct } from '@valulu/api/order'
import { api_getVipProducts } from '@valulu/api/order'
import { LocaleType, PermissionType } from '@valulu/enums'
import OrderPopup from '@/components/Order/OrderPopup.vue'
import PayPopup from '@/components/Pay/PayPopup.vue'
import { usePointStayRouteRegister } from '@/hooks/usePointStayRouteRegister'
import { useAppStore } from '@/stores/app'
import { open } from '@/utils/mobile'
import Profile from '../../components/Profile/index.vue'
import BenefitPrompt from './components/benefitPrompt.vue'
import VipCard from './components/VipCard.vue'
import VipComparison from './components/VipComparison.vue'
import VipTabs from './components/VipTabs.vue'
import VipTips from './components/VipTips.vue'

definePage({
  layout: false
})

usePointStayRouteRegister('vip')

const vipProducts = ref<VipProduct[]>([])
const loading = ref(false)
const appStore = useAppStore()

async function getchVipProducts() {
  loading.value = true
  try {
    const res = await api_getVipProducts()
    vipProducts.value = res.productList || []
  } catch (error) {
    console.error($t('vip.getVipProductsFailed'), error)
  } finally {
    loading.value = false
  }
}

const tabs = computed<{ label: string, value: PermissionType }[]>(() => [
  { label: $t('vip.basicMember'), value: PermissionType.BASIC },
  { label: $t('vip.proMember'), value: PermissionType.PRO },
  { label: $t('vip.customMember'), value: PermissionType.CUSTOM }
])

const tab = ref(PermissionType.PRO)

const vipCards = computed<VipProduct[]>(() => {
  const products = vipProducts.value.filter(product => product.permissionType === tab.value)
  return products
})

const activeCard = ref<VipProduct | null>(null)

watch(vipCards, newVal => {
  if (newVal.length > 0) {
    activeCard.value = newVal[newVal.length - 1]
  }
})

function handleCardClick(product: VipProduct) {
  activeCard.value = product
}

const currentProduct = computed(() => {
  return vipCards.value.find(product => product.id === activeCard.value?.id)
})

const orderPopupVisible = ref(false)

function handleBuy() {
  if (tab.value === PermissionType.CUSTOM) {
    open('https://t.me/valuescanCN')
    return
  }
  orderPopupVisible.value = true
}

const payPopupVisible = ref(false)
const orderCode = ref<string>('')

function handleOrderCreated(code: string) {
  payPopupVisible.value = false
  orderCode.value = code
  nextTick(() => {
    payPopupVisible.value = true
  })
}

onMounted(() => {
  getchVipProducts()
})
const vipTips = useTemplateRef('vipTips')

function openVipTips() {
  vipTips.value?.open()
}
</script>

<template>
  <uni-layout name="default" :refresh="false">
    <template #title>
      {{ $t('vip.member') }}
    </template>

    <view class="vip-page">
      <Profile />
      <BenefitPrompt />
      <view class="vip-products">
        <VipTabs v-model="tab" :tabs="tabs" class="mt-44rpx" />
        <view v-show="tab !== PermissionType.CUSTOM" class="vip-products-tips flex mt-42rpx align-items-center justify-between">
          <view class="text-caption-1 color-text-950">
            {{ $t('vip.subscribeTips') }}
          </view>
          <view class="text-caption-2 color-text-brand-1" @click="openVipTips">
            {{ $t('vip.subscribeDesc') }}
          </view>
        </view>
        <view class="vip-cards">
          <VipCard v-for="product in vipCards" :key="product.id" :data="product" :active="activeCard?.id === product.id" @click="handleCardClick(product)" />
        </view>
        <view v-show="tab === PermissionType.CUSTOM" class="vip-custom-wrapper p-32rpx flex flex-justify-between flex-items-center">
          <view class="mr-15px max-w-62%">
            <view class="text-body-3b color-text-950 mb-8rpx">
              {{ $t('vip.privateCustomization') }}
            </view>
            <view class="text-caption-2 color-text-500">
              {{ $t('vipComparison.customizableFeaturesAndRealTimeData') }}
            </view>
          </view>
          <view v-if="[LocaleType.ZH_CN, LocaleType.ZH_TW].includes(appStore.locale)" class="text-body-2b">
            2999 U/月 起
          </view>
          <view v-if="LocaleType.EN_US === appStore.locale">
            <view>Starting from</view>
            <view>2999 U/month</view>
          </view>
          <view v-if="LocaleType.VI_VN === appStore.locale">
            <view>Từ</view>
            <view>2999 U/tháng trở lên</view>
          </view>
        </view>
        <wd-button class="mt-64rpx" size="large" block @click="handleBuy">
          {{ tab === PermissionType.CUSTOM ? $t('common.contactUs') : $t('vip.openVip') }}
        </wd-button>
      </view>

      <VipComparison class="mt-64rpx" :permission-type="tab" />

      <OrderPopup v-if="currentProduct?.id" v-model="orderPopupVisible" :product-id="currentProduct.id" @order-created="handleOrderCreated" />
      <PayPopup v-model="payPopupVisible" :order-code="orderCode" :jump-check="true" :pay-type="currentProduct?.permissionType === PermissionType.PRO ? 'SVIP' : 'VIP'" />
      <VipTips ref="vipTips" />
    </view>
  </uni-layout>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.vip-page {
  min-height: 100vh;
  background-color: var(--v-bg-000, #ffffff);

  .vip-products {
    padding: 0 32rpx;
    .vip-cards {
      margin-top: 32rpx;
      display: flex;
      gap: 16rpx;
    }
    .vip-custom-wrapper {
      border: 1px solid var(--v-border-200);
    }
  }
}
</style>
