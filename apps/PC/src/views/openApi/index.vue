<script setup lang="ts">
import type * as Types from '@valulu/api/openApi'
import { api_getOpenApiProducts } from '@valulu/api/openApi'
import { DurationType } from '@valulu/enums'
import { $vipSelectDialog } from '@/components/VipDialog/index'
import { useAppStore } from '@/stores/app'
import { openOpenApiDocUrl } from '@/utils'
import ApiCard from './components/ApiCard.vue'

const appStore = useAppStore()
const router = useRouter()
const products = ref<Types.OpenApiProduct[]>([])
const tabs = computed<{ label: string, value: DurationType }[]>(() => [
  { label: $t('openApi.monthlyBilling'), value: DurationType.MONTH },
  { label: $t('openApi.quarterlyBilling'), value: DurationType.QUARTER },
  { label: $t('openApi.yearlyBilling'), value: DurationType.YEAR }
])
const activeTab = ref<DurationType>(DurationType.DAY)

const filteredProducts = computed<Types.OpenApiProduct[]>(() => {
  const filtered = products.value
    .filter(product => product.durationType === activeTab.value)
    .sort((a, b) => a.creditCount - b.creditCount)
  return [...filtered]
})

async function fetchProducts() {
  try {
    const res = await api_getOpenApiProducts()
    products.value = res.productList || []
  } catch (error) {
    console.error('获取Open API产品失败:', error)
  }
}

function handleTabChange(value: any) {
  activeTab.value = value
}

function openApiBuyDialog(id: number) {
  $vipSelectDialog({
    productId: id.toString(),
    type: 'openApi'
  })
}

function goToConsole() {
  router.push('/agentHub/dev-portal/home')
}

onMounted(() => {
  fetchProducts()
})
</script>

<template>
  <div class="open-api-page flex flex-col items-center justify-center gap-20px pt-32px pb-64px">
    <div class="w-full open-api-header flex flex-col items-center justify-center gap-20px mb-64px">
      <div class="open-api-header__breadcrumb text-caption-1 color-text-500">
        <span class="cursor-pointer hover:color-text-brand-1" @click="goToConsole">
          {{ $t('valueClawCredit.console') }}
        </span>
        <v-svg-icon icon="TaillessLineArrowRight1" size="16" :color="appStore.semanticColor.icon['500']" />
        <span class="cursor-pointer color-text-950 text-caption-1b hover:color-text-brand-1">{{ $t('openApi.title') }}</span>
      </div>
      <div class="title text-headline-1 color-text-950">
        {{ $t('openApi.title') }}
      </div>
      <div class="description text-body-1 color-text-950">
        {{ $t('openApi.description') }}
      </div>
      <t-button
        variant="outline"
        size="large"
        @click="() => openOpenApiDocUrl()"
      >
        <span class="text-body-2 color-text-brand-1">
          {{ $t('openApi.viewApiDoc') }}
        </span>
      </t-button>
    </div>
    <!-- <div class="open-api-category mb-64px">
      <t-radio-group size="large" variant="default-filled" :default-value="tabs[2].value" @change="handleTabChange">
        <t-radio-button v-for="item in tabs" :key="item.value" :value="item.value">
          {{ item.label }}
        </t-radio-button>
      </t-radio-group>
    </div> -->
    <div class="open-api-products">
      <ApiCard v-for="product in filteredProducts" :key="product.id" :product="product" @buy="openApiBuyDialog" />
    </div>
  </div>
</template>

<style scoped lang="less">
.open-api-products {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 32px;
  @media (max-width: 1620px) {
    gap: 32px;
    grid-template-columns: repeat(3, 1fr);
  }
  @media (max-width: 1039px) {
    gap: 32px;
    grid-template-columns: repeat(2, 1fr);
  }
}
.go-back-btn {
  align-self: start;
}
.open-api-header {
  &__breadcrumb {
    width: 1400px;
    margin-bottom: 16px;
    display: flex;
    align-items: center;
  }
  @media (max-width: 1620px) {
    &__breadcrumb {
      width: 1020px;
    }
  }
  @media (max-width: 1039px) {
    &__breadcrumb {
      width: 660px;
    }
  }
}
</style>
