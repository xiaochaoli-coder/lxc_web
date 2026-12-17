<script setup lang="ts">
import type * as Types from '@valulu/api/order'
import { api_getValueClawCreditProducts } from '@valulu/api/order'
import { DurationType } from '@valulu/enums'
import { $vipSelectDialog } from '@/components/VipDialog/index'
import { isValueClawDiyProduct } from '@/utils/valueClawDiyCredit'
import ApiCard from './components/ApiCard.vue'
import Banner from './components/banner.vue'
import DiyApiCard from './components/DiyApiCard.vue'

const products = ref<Types.ValueClawCreditProduct[]>([])
const activeTab = ref<DurationType>(DurationType.DAY)

const filteredProducts = computed(() => {
  const list = products.value.filter(product => product.durationType === activeTab.value)
  const diyList = list
    .filter(product => isValueClawDiyProduct(product))
    .sort((a, b) => a.creditCount - b.creditCount)
  const normalList = list
    .filter(product => !isValueClawDiyProduct(product))
    .sort((a, b) => a.creditCount - b.creditCount)
  return { diyList, normalList }
})

async function fetchProducts() {
  try {
    const res = await api_getValueClawCreditProducts()
    products.value = res.productList || []
  } catch (error) {
    console.error('获取ValueClaw 额度商品失败:', error)
  }
}

function openValueClawCreditBuyDialog(id: number, creditCount?: number) {
  $vipSelectDialog({
    productId: id.toString(),
    type: 'valueClawCredit',
    creditCount
  })
}

function openDiyBuyDialog(payload: { id: number, creditCount: number }) {
  openValueClawCreditBuyDialog(payload.id, payload.creditCount)
}

onMounted(() => {
  fetchProducts()
})
</script>

<template>
  <div class="value-claw-credit-page">
    <section class="value-claw-credit-hero">
      <Banner />
    </section>
    <div class="open-api-page flex flex-col items-center justify-center gap-20px pt-32px pb-64px">
      <div class="open-api-products">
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
          @buy="openValueClawCreditBuyDialog"
        />
      </div>
    </div>
    <!-- <section class="value-claw-credit-rules">
      <Rules />
    </section> -->
  </div>
</template>

<style scoped lang="less">
.value-claw-credit-hero {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 0 16px;
  max-width: 1521px;
  margin: 0 auto;
}

.open-api-products {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 24px;
  @media (max-width: 1620px) {
    gap: 24px;
    grid-template-columns: repeat(4, 1fr);
  }
  @media (max-width: 1250px) {
    gap: 24px;
    grid-template-columns: repeat(3, 1fr);
  }
  @media (max-width: 950px) {
    gap: 24px;
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 1620px) {
  .value-claw-credit-hero {
    max-width: 1212px;
  }
}
@media (max-width: 1250px) {
  .value-claw-credit-hero {
    max-width: 903px;
  }
}
@media (max-width: 950px) {
  .value-claw-credit-hero {
    max-width: 594px;
  }
}
</style>
