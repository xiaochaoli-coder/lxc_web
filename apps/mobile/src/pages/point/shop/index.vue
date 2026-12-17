<script setup lang="ts">
import type { MallExchangeResult, MallProductMemberType, MallProductVo } from '@valulu/api/mall'
import type { ShopExchangeDialogData, ShopProductCardData } from './shopUtils'
import {
  api_mallCustomConfig,
  api_mallModuleSwitch,
  api_mallProducts,
  MallProductMemberType as MemberType
} from '@valulu/api/mall'
import { api_pointAccountInfo } from '@valulu/api/point'
import { useRequest } from 'alova/client'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import ShopCustomEntryCard from './components/ShopCustomEntryCard.vue'
import ShopCustomExchangePopup from './components/ShopCustomExchangePopup.vue'
import ShopExchangeLimitPopup from './components/ShopExchangeLimitPopup.vue'
import ShopExchangePopup from './components/ShopExchangePopup.vue'
import ShopExchangeRecordPopup from './components/ShopExchangeRecordPopup.vue'
import ShopHeader from './components/ShopHeader.vue'
import ShopProductCard from './components/ShopProductCard.vue'
import ShopRulesPopup from './components/ShopRulesPopup.vue'
import {
  buildCustomExchangeDialogData,
  buildExchangeDialogData,
  getExchangePermissionBlock,
  isCustomExchangeReady,
  mapProductsByMemberType,
  normalizeMallProducts,
  normalizeMallShopConfig
} from './shopUtils'

definePage({
  layout: false
})

type MemberTabKey = 'vip' | 'svip'

const MEMBER_TAB_MAP: Record<MemberTabKey, MallProductMemberType> = {
  vip: MemberType.VIP,
  svip: MemberType.SVIP
}

const router = useRouter()
const userStore = useUserStore()

const exchangePopupRef = useTemplateRef<InstanceType<typeof ShopExchangePopup>>('exchangePopup')
const customExchangePopupRef = useTemplateRef<InstanceType<typeof ShopCustomExchangePopup>>('customExchangePopup')
const limitPopupRef = useTemplateRef<InstanceType<typeof ShopExchangeLimitPopup>>('limitPopup')
const recordPopupRef = useTemplateRef<InstanceType<typeof ShopExchangeRecordPopup>>('recordPopup')
const rulesPopupRef = useTemplateRef<InstanceType<typeof ShopRulesPopup>>('rulesPopup')

const activeTab = ref<MemberTabKey>('vip')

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

const balance = computed(() => Number(balanceData.value?.balance) || 0)
const shopConfig = computed(() => normalizeMallShopConfig(moduleSwitchData.value, customConfigData.value))
const productList = computed(() => normalizeMallProducts(productsResponse.value))

const activeMemberType = computed(() => MEMBER_TAB_MAP[activeTab.value])

const vipProducts = computed(() => mapProductsByMemberType(productList.value, MemberType.VIP))
const svipProducts = computed(() => mapProductsByMemberType(productList.value, MemberType.SVIP))

const currentProducts = computed(() =>
  activeTab.value === 'vip' ? vipProducts.value : svipProducts.value
)

const showCustomCard = computed(() =>
  isCustomExchangeReady(shopConfig.value, activeMemberType.value)
)

const listEmpty = computed(() =>
  !shopLoading.value && !currentProducts.value.length && !showCustomCard.value
)

onShow(() => {
  if (!userStore.isLogin) {
    router.push('/pages/login/login')
    return
  }
  void reload()
})

async function reloadShopData() {
  await Promise.all([
    reloadModuleSwitch(),
    reloadCustomConfig(),
    reloadProducts()
  ])
}

async function reload() {
  await Promise.all([reloadBalance(), reloadShopData()])
}

function tryOpenExchange(dialogData: ShopExchangeDialogData) {
  const blockReason = getExchangePermissionBlock(
    userStore.userInfo?.permissionType,
    dialogData.memberType
  )
  if (blockReason) {
    limitPopupRef.value?.open(blockReason)
    return
  }
  exchangePopupRef.value?.open(dialogData)
}

function handleProductAction(product: ShopProductCardData) {
  if (product.limitReached) return
  tryOpenExchange(buildExchangeDialogData(product))
}

function handleCustomEntryClick() {
  customExchangePopupRef.value?.open(activeMemberType.value)
}

function handleCustomExchange(payload: { memberType: MallProductMemberType, hours: number, points: number }) {
  if (!isCustomExchangeReady(shopConfig.value, payload.memberType)) return
  tryOpenExchange(buildCustomExchangeDialogData(payload.memberType, payload.hours, payload.points))
}

async function handleExchangeSuccess(result: MallExchangeResult) {
  if (balanceData.value) {
    balanceData.value.balance = result.remainingBalance
  }
  await Promise.all([reloadBalance(), reloadShopData()])
}

function handleEarnPoints() {
  router.push('/pages/point/index')
}
</script>

<template>
  <uni-layout name="default">
    <template #title>
      {{ $t('points.shopTitle') }}
    </template>
    <template #options>
      <view class="text-caption-1 color-text-brand-1" @click="recordPopupRef?.open()">
        {{ $t('points.shopExchangeRecord') }}
      </view>
    </template>

    <view class="point-shop">
      <ShopHeader
        :balance="balance"
        :loading="balanceLoading"
        @earn-points="handleEarnPoints"
        @open-rules="rulesPopupRef?.open()"
      />

      <view class="point-shop__content">
        <wd-tabs v-model="activeTab" slidable="always">
          <wd-tab name="vip" :title="$t('points.shopTabVipExchange')" />
          <wd-tab name="svip" :title="$t('points.shopTabSvipExchange')" />
        </wd-tabs>

        <view v-if="shopLoading" class="point-shop__loading">
          <wd-loading />
        </view>
        <view v-else-if="listEmpty" class="point-shop__empty text-body-3 color-text-600">
          {{ $t('points.shopEmptyProducts') }}
        </view>
        <view v-else class="point-shop__grid">
          <ShopCustomEntryCard
            v-if="showCustomCard"
            :member-type="activeMemberType"
            :config="shopConfig"
            @action="handleCustomEntryClick"
          />
          <ShopProductCard
            v-for="product in currentProducts"
            :key="product.id"
            :product="product"
            :balance="balance"
            @action="handleProductAction"
          />
        </view>
      </view>
    </view>

    <ShopExchangePopup
      ref="exchangePopup"
      :balance="balance"
      @success="handleExchangeSuccess"
    />
    <ShopCustomExchangePopup
      ref="customExchangePopup"
      :config="shopConfig"
      :balance="balance"
      @exchange="handleCustomExchange"
    />
    <ShopExchangeLimitPopup ref="limitPopup" />
    <ShopExchangeRecordPopup ref="recordPopup" />
    <ShopRulesPopup ref="rulesPopup" />
  </uni-layout>
</template>

<style scoped lang="less">
.point-shop {
  min-height: 100%;
  background: linear-gradient(180deg, var(--v-bg-brand-1-light) 10%, var(--v-bg-50) 50%);

  &__content {
    margin: 0 32rpx 32rpx;
    padding-bottom: 32rpx;
  }

  &__loading,
  &__empty {
    display: flex;
    justify-content: center;
    padding: 64rpx 0;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24rpx;
    margin-top: 16rpx;
  }
}
</style>
