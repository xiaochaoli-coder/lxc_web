<script setup lang="ts">
import type { ValueClawCreditProduct } from '@valulu/api/order'
import { api_getValueClawCreditProducts } from '@valulu/api/order'
import { DurationType } from '@valulu/enums'
import OrderPopup from '@/components/Order/OrderPopup.vue'
import PayPopup from '@/components/Pay/PayPopup.vue'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import { showLoginDialog } from '@/utils/alova'
import { isValueClawDiyProduct } from '@/utils/valueClawDiyCredit'
import ApiCard from './components/ApiCard.vue'
import Banner from './components/Banner.vue'
import DiyApiCard from './components/DiyApiCard.vue'
import RulesPopup from './components/RulesPopup.vue'

definePage({
  layout: false
})

const userStore = useUserStore()

const products = ref<ValueClawCreditProduct[]>([])
const loading = ref(false)

const filteredProducts = computed(() => {
  const list = products.value.filter(product => product.durationType === DurationType.DAY)
  const diyList = list
    .filter(product => isValueClawDiyProduct(product))
    .sort((a, b) => a.creditCount - b.creditCount)
  const normalList = list
    .filter(product => !isValueClawDiyProduct(product))
    .sort((a, b) => a.creditCount - b.creditCount)
  return { diyList, normalList }
})

async function fetchProducts() {
  loading.value = true
  try {
    const res = await api_getValueClawCreditProducts()
    products.value = res.productList || []
  } catch (error) {
    console.error('获取 ValueClaw 额度商品失败:', error)
  } finally {
    loading.value = false
  }
}

const orderPopupVisible = ref(false)
const payPopupVisible = ref(false)
const orderCode = ref('')
const currentProductId = ref<string>('')
const currentCreditCount = ref<number>()

const currentProduct = computed(() =>
  products.value.find(product => String(product.id) === currentProductId.value)
)

const rulesPopupRef = useTemplateRef<InstanceType<typeof RulesPopup>>('rulesPopup')

function openRulesPopup() {
  rulesPopupRef.value?.open()
}

function ensureCanBuy() {
  if (!userStore.isLogin) {
    showLoginDialog()
    return false
  }
  return true
}

function openBuyDialog(id: number, creditCount?: number) {
  if (!ensureCanBuy()) return
  currentProductId.value = String(id)
  currentCreditCount.value = creditCount
  orderPopupVisible.value = true
}

function openDiyBuyDialog(payload: { id: number, creditCount: number }) {
  openBuyDialog(payload.id, payload.creditCount)
}

function handleOrderCreated(code: string) {
  orderPopupVisible.value = false
  orderCode.value = code
  nextTick(() => {
    payPopupVisible.value = true
  })
}

onMounted(() => {
  fetchProducts()
})
</script>

<template>
  <uni-layout name="default" :refresh="false">
    <template #title>
      {{ $t('valueClawCredit.buyTokenTitle') }}
    </template>
    <view class="value-claw-credit-page">
      <scroll-view class="value-claw-credit-page__scroll pb-96rpx" :scroll-y="true">
        <view class="value-claw-credit-page__content">
          <Banner />

          <view class="value-claw-credit-page__section">
            <view class="value-claw-credit-page__section-header">
              <view class="value-claw-credit-page__section-title-wrap">
                <text class="value-claw-credit-page__section-title text-body-3b color-text-950">
                  {{ $t('valueClawCredit.tokenPackagesTitle') }}
                </text>
                <view class="value-claw-credit-page__section-indicator" />
              </view>
            </view>
            <view v-if="loading" class="value-claw-credit-page__loading">
              <wd-loading />
            </view>
            <view v-else-if="filteredProducts.diyList.length || filteredProducts.normalList.length" class="value-claw-credit-page__cards">
              <DiyApiCard
                v-for="product in filteredProducts.diyList"
                :key="`diy-${product.id}`"
                :product="product"
                @buy="openDiyBuyDialog"
              />
              <ApiCard
                v-for="product in filteredProducts.normalList"
                :key="product.id"
                :product="product"
                @buy="openBuyDialog"
              />
            </view>
            <view v-else class="value-claw-credit-page__empty">
              <v-empty />
            </view>
          </view>
        </view>
      </scroll-view>

      <OrderPopup
        v-model="orderPopupVisible"
        order-type="valueClawCredit"
        :product-id="currentProductId"
        :credit-count="currentCreditCount"
        @order-created="handleOrderCreated"
      />
      <PayPopup
        v-model="payPopupVisible"
        :order-code="orderCode"
        :jump-check="true"
        order-type="valueClawCredit"
      />
      <RulesPopup ref="rulesPopup" />
    </view>
  </uni-layout>
</template>

<style scoped lang="less">
.value-claw-credit-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 100vh;
  background-color: var(--v-bg-000);

  &__scroll {
    flex: 1;
    min-height: 0;
    height: 0;
  }

  &__content {
    padding-bottom: 64rpx;
  }

  &__section {
    padding: 32rpx 32rpx 0;
  }

  &__section-header {
    position: relative;
    display: flex;
    margin-bottom: 32rpx;
    min-height: 48rpx;
    padding-bottom: 16rpx;
    border-bottom: 1rpx solid var(--v-border-50);
  }

  &__section-title-wrap {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8rpx;
  }

  &__section-title {
    line-height: 48rpx;
  }

  &__section-indicator {
    width: 64rpx;
    height: 4rpx;
    background-color: var(--v-bg-brand-1);
  }

  &__rules {
    position: absolute;
    right: 0;
    top: 0;
    line-height: 40rpx;
  }

  &__cards {
    display: flex;
    flex-direction: column;
    gap: 32rpx;
  }

  &__loading,
  &__empty {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 64rpx 0;
  }
}
</style>
