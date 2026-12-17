<script setup lang="ts">
import type { MallExchangeResult, MallProductMemberType, MallProductVo } from '@valulu/api/mall'
import type { ShopExchangeDialogData, ShopProductCardData } from './shopUtils'
import {
  api_mallCustomConfig,
  api_mallModuleSwitch,
  api_mallProducts
} from '@valulu/api/mall'
import { api_pointAccountInfo } from '@valulu/api/point'
import { useRequest } from 'alova/client'
import { SkeletonText } from '@/components/Skeleton'
import { useUserStore } from '@/stores/user'
import ShopContent from './ShopContent.vue'
import ShopExchangeDialog from './ShopExchangeDialog.vue'
import ShopExchangeLimitDialog from './ShopExchangeLimitDialog.vue'
import ShopHeader from './ShopHeader.vue'
import {
  buildCustomExchangeDialogData,
  buildExchangeDialogData,
  createShopSections,
  getExchangePermissionBlock,
  isCustomExchangeReady,
  normalizeMallProducts,
  normalizeMallShopConfig
} from './shopUtils'

const ShopExchangeRecordDialog = defineAsyncComponent(() => import('./ShopExchangeRecordDialog.vue'))

const userStore = useUserStore()
const exchangeDialogRef = useTemplateRef<InstanceType<typeof ShopExchangeDialog>>('exchangeDialog')
const limitDialogRef = useTemplateRef<InstanceType<typeof ShopExchangeLimitDialog>>('limitDialog')
const recordDialogRef = useTemplateRef<InstanceType<typeof ShopExchangeRecordDialog>>('recordDialog')

const { loading: balanceLoading, data: balanceData, send: reloadBalance } = useRequest(api_pointAccountInfo, {
  initialData: () => null
})

const { loading: moduleSwitchLoading, data: moduleSwitchData, send: reloadModuleSwitch } = useRequest(api_mallModuleSwitch, {
  initialData: () => null
})

const { loading: customConfigLoading, data: customConfigData, send: reloadCustomConfig } = useRequest(api_mallCustomConfig, {
  initialData: () => null
})

const { loading: productsLoading, data: productsResponse, send: reloadProducts } = useRequest(api_mallProducts, {
  initialData: () => [] as MallProductVo[]
})

const shopLoading = computed(() =>
  moduleSwitchLoading.value || customConfigLoading.value || productsLoading.value
)

const shopDataReady = computed(() => !shopLoading.value)

const balance = computed(() => Number(balanceData.value?.balance) || 0)
const shopConfig = computed(() => normalizeMallShopConfig(moduleSwitchData.value, customConfigData.value))
const productList = computed(() => normalizeMallProducts(productsResponse.value))
const sections = computed(() => createShopSections(productList.value, shopConfig.value))

/** 三接口就绪且至少有一个可展示分区（限时折扣需有有效折扣商品） */
const hasShopContent = computed(() => Boolean(
  shopDataReady.value && (
    sections.value.discount.enabled
    || sections.value.fixed.enabled
  )
))

const hasProducts = computed(() => Boolean(
  sections.value.discount.enabled
  || sections.value.fixed.products.length
  || sections.value.fixed.showCustomCard
))

function tryOpenExchange(dialogData: ShopExchangeDialogData) {
  const blockReason = getExchangePermissionBlock(
    userStore.userInfo?.permissionType,
    dialogData.memberType
  )
  if (blockReason) {
    limitDialogRef.value?.open(blockReason)
    return
  }
  exchangeDialogRef.value?.open(dialogData)
}

function handleProductAction(product: ShopProductCardData) {
  tryOpenExchange(buildExchangeDialogData(product))
}

function handleCustomExchange(payload: { memberType: MallProductMemberType, hours: number, points: number }) {
  if (!isCustomExchangeReady(shopConfig.value, payload.memberType)) return
  tryOpenExchange(buildCustomExchangeDialogData(payload.memberType, payload.hours, payload.points))
}

async function reloadShopData() {
  await Promise.all([
    reloadModuleSwitch(),
    reloadCustomConfig(),
    reloadProducts()
  ])
}

async function handleExchangeSuccess(result: MallExchangeResult) {
  if (balanceData.value) {
    balanceData.value.balance = result.remainingBalance
  }
  await Promise.all([reloadBalance(), reloadShopData()])
}

function handleRecord() {
  recordDialogRef.value?.open()
}

async function reload() {
  await Promise.all([reloadBalance(), reloadShopData()])
}

defineExpose({
  reload
})
</script>

<template>
  <div class="shop-page">
    <ShopHeader :balance :loading="balanceLoading" />

    <div v-if="!shopDataReady && !hasShopContent" class="shop-loading mt-16px">
      <div class="shop-loading__toolbar">
        <SkeletonText class="w-200px" font="text-body-1b" />
        <SkeletonText class="w-72px" font="text-body-3" />
      </div>
      <SkeletonText class="mt-16px w-180px" font="text-body-3b" />
      <div class="shop-loading__grid shop-loading__grid--discount mt-16px">
        <div v-for="index in 3" :key="index" class="shop-loading-card">
          <SkeletonText class="w-full" font="text-body-1b" />
          <SkeletonText class="mt-16px w-full" font="text-caption-1" />
          <SkeletonText class="mt-8px w-120px" font="text-headline-4" />
        </div>
      </div>
    </div>

    <ShopContent
      v-else-if="hasShopContent"
      :key="`${sections.discount.enabled}-${sections.fixed.enabled}`"
      class="mt-16px"
      :sections
      :shop-config
      :balance
      @action="handleProductAction"
      @custom-exchange="handleCustomExchange"
      @record="handleRecord"
    />

    <t-empty v-else-if="shopDataReady" class="shop-empty mt-16px py-48px" :description="$t('points.shopEmptyProducts')" />

    <ShopExchangeDialog
      ref="exchangeDialog"
      :balance
      @success="handleExchangeSuccess"
    />

    <ShopExchangeLimitDialog ref="limitDialog" />

    <ShopExchangeRecordDialog ref="recordDialog" />
  </div>
</template>

<style scoped lang="less">
.shop-page {
  width: 100%;
  min-width: 0;
}

.shop-loading {
  padding: 16px;
  border: 1px solid var(--v-border-200);
  background: var(--v-bg-000);

  &__toolbar {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
  }

  &__grid {
    display: grid;
    gap: 16px;

    &--discount {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
}

.shop-loading-card {
  min-height: 200px;
  padding: 16px;
  border: 2px solid var(--v-border-200);
  background: var(--v-bg-brand-1-light);
}

.shop-empty {
  border: 1px solid var(--v-border-200);
  background: var(--v-bg-000);
}
</style>
