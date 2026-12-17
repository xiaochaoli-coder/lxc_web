<script setup lang="ts">
import type { ValueClawFlashSaleItem, ValueClawFlashSaleMyRecord } from '@valulu/api/valueClaw'
import { api_valueClawFlashSaleList, api_valueClawFlashSaleMyRecords } from '@valulu/api/valueClaw'
import dayjs from 'dayjs'
import { useUserStore } from '@/stores/user'
import ActivateActivityDetail from './components/ActivateActivityDetail.vue'
import ActivateClaimRecords from './components/ActivateClaimRecords.vue'
import ActivateCodeClaim from './components/ActivateCodeClaim.vue'
import ActivateHero from './components/ActivateHero.vue'

const userStore = useUserStore()

const flashSales = ref<ValueClawFlashSaleItem[]>([])
/** 已登录时首屏为 true，避免空列表误判为「活动已结束」 */
const flashListLoading = ref(userStore.isLogin)
const claimRecords = ref<ValueClawFlashSaleMyRecord[]>([])
const claimRecordsLoading = ref(false)

function sortFlashSales(list: ValueClawFlashSaleItem[]) {
  const rank = (sale: ValueClawFlashSaleItem) => {
    if (sale.displayStatus === 2) return 0
    if (sale.displayStatus === 1) return 1
    return 2
  }
  return [...list].sort((a, b) => {
    const order = rank(a) - rank(b)
    if (order !== 0) return order
    return dayjs(b.endTime).valueOf() - dayjs(a.endTime).valueOf()
  })
}

/** 接口需登录态；未登录不请求 */
async function loadFlashList(options?: { silent?: boolean }) {
  if (!userStore.isLogin) {
    flashSales.value = []
    flashListLoading.value = false
    return
  }
  if (!options?.silent) {
    flashListLoading.value = true
    flashSales.value = []
  }
  try {
    const list = await api_valueClawFlashSaleList()
    flashSales.value = sortFlashSales(Array.isArray(list) ? list : [])
  } catch {
    flashSales.value = []
  } finally {
    if (!options?.silent) flashListLoading.value = false
  }
}

async function loadClaimRecords() {
  if (!userStore.isLogin) {
    claimRecords.value = []
    claimRecordsLoading.value = false
    return
  }
  claimRecordsLoading.value = true
  try {
    const list = await api_valueClawFlashSaleMyRecords()
    claimRecords.value = Array.isArray(list) ? list : []
  } catch {
    claimRecords.value = []
  } finally {
    claimRecordsLoading.value = false
  }
}

async function onRefresh() {
  if (!userStore.isLogin) return
  await Promise.all([
    loadFlashList({ silent: true }),
    loadClaimRecords()
  ])
}

watch(
  () => userStore.isLogin,
  isLogin => {
    if (isLogin) {
      void loadFlashList()
      void loadClaimRecords()
    } else {
      flashSales.value = []
      flashListLoading.value = false
      claimRecords.value = []
      claimRecordsLoading.value = false
    }
  }
)

onMounted(() => {
  if (userStore.isLogin) {
    void loadFlashList()
    void loadClaimRecords()
  }
})
</script>

<template>
  <div class="activate-page activate-page--square bg-[var(--v-bg-000)]">
    <ActivateHero
      :flash-sales="flashSales"
      :is-login="userStore.isLogin"
      :flash-list-loading="flashListLoading"
    />
    <template v-if="userStore.isLogin">
      <ActivateCodeClaim
        :sales="flashSales"
        :flash-list-loading="flashListLoading"
        :claim-records="claimRecords"
        :claim-records-loading="claimRecordsLoading"
        @refresh="onRefresh"
      />
      <ActivateClaimRecords :records="claimRecords" :loading="claimRecordsLoading" />
    </template>
    <ActivateActivityDetail />
  </div>
</template>

<style scoped lang="less">
/* 激活页直角：覆盖 TDesign 默认圆角 */
.activate-page--square {
  :deep(.t-button) {
    border-radius: 0;
  }

  :deep(.t-input .t-input__wrap) {
    border-radius: 0;
  }

  :deep(.t-textarea__inner) {
    border-radius: 0;
  }
}
</style>
