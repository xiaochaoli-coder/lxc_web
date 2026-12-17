<script setup lang="ts">
import type { VipProduct } from '@valulu/api/order'
import { api_getVipProducts } from '@valulu/api/order'
import { DurationType } from '@valulu/enums'
import { computed, onMounted, ref } from 'vue'
import { $vipSelectDialog } from '@/components/VipDialog/index'
import BenefitBanner from './components/BenefitBanner.vue'
// import CommonBanner from './components/CommonBanner.vue'
import GroupVipCard from './components/GroupVipCard.vue'
import VipCard from './components/VipCard.vue'
import VipComparison from './components/VipComparison.vue'
import VipPurchaseTicker from './components/VipPurchaseTicker.vue'
import VipTips from './components/VipTips.vue'

const vipProducts = ref<VipProduct[]>([])
const loading = ref(false)

async function getchVipProducts() {
  loading.value = true
  try {
    const res = await api_getVipProducts()
    vipProducts.value = res.productList || []
  } catch (error) {
    console.error('获取会员产品失败:', error)
  } finally {
    loading.value = false
  }
}

const tabs = computed<{ label: string, value: DurationType }[]>(() => [
  { label: $t('vip.monthlyBilling'), value: DurationType.MONTH },
  { label: $t('vip.quarterlyBilling'), value: DurationType.QUARTER },
  { label: $t('vip.yearlyBilling'), value: DurationType.YEAR }
])

const activeTab = ref<DurationType>(DurationType.MONTH)

function handleTabChange(value: any) {
  activeTab.value = value
}

const freeProduct = computed(() => {
  return {
    id: '0',
    name: $t('vip.freeMember'),
    productType: 0,
    duration: 0,
    price: '0',
    promotionsId: '0',
    discountPrice: '0',
    discountType: 0,
    discountValue: '0',
    payPrice: '0',
    durationType: activeTab.value,
    permissionType: 0
  }
})

const vipCards = computed<VipProduct[]>(() => {
  const products = vipProducts.value.filter(product => product.durationType === activeTab.value)
  return [freeProduct.value, ...products]
})

function handleBuy(cardData: VipProduct) {
  $vipSelectDialog({
    productId: cardData.id
  })
}

onMounted(() => {
  getchVipProducts()
})
</script>

<template>
  <div class="vip-page">
    <section class="vip-hero">
      <BenefitBanner />
      <!-- <CommonBanner /> -->
    </section>
    <VipPurchaseTicker class="bg-bg-50" />

    <section id="vip-compare" class="vip-products">
      <div class="vip-category">
        <t-radio-group size="large" variant="default-filled" :default-value="tabs[0].value" @change="handleTabChange">
          <t-radio-button v-for="item in tabs" :key="item.value" :value="item.value">
            {{ item.label }}
          </t-radio-button>
        </t-radio-group>
      </div>
      <div class="vip-tips-wrapper">
        <VipTips />
      </div>
      <div class="vip-cards">
        <VipCard v-for="product in vipCards" :key="product.id" :data="product" @buy="handleBuy" />
        <GroupVipCard :duration-type="activeTab" />
      </div>
    </section>

    <section id="vip-features" class="vip-features">
      <VipComparison />
    </section>
  </div>
</template>

<style scoped lang="less">
.vip-page {
  .vip-hero {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 50px 0;
    background: var(--v-bg-brand-1-light);
  }

  .vip-products {
    background: var(--v-bg-50);
    padding: 64px 0;

    .vip-category {
      text-align: center;
    }

    .vip-tips-wrapper {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-top: 24px;
    }

    .vip-cards {
      display: grid;
      justify-content: center;
      gap: 32px;
      margin: 0 auto;
      margin-top: 64px;
      max-width: 1552px;
      padding: 0 16px;
      grid-template-columns: repeat(4, 1fr);
      @media (max-width: 1600px) {
        gap: 42px;
        max-width: 732px;
        grid-template-columns: repeat(2, 1fr);
      }
    }
  }

  .vip-features {
    padding: 64px 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--v-bg-000);
  }
}
</style>
