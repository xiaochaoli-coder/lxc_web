<script setup lang="ts">
import type { TradeApiOverviewPageResult } from '@valulu/api/tradeApi'
import { api_deleteTradeApi, api_getTradeApiList, api_setDefaultTradeApi } from '@valulu/api/tradeApi'
import { usePagination } from 'alova/client'
import Pagination from '@/components/Pagination'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import ApiCredentialCard from './ApiCredentialCard.vue'
import ApiCredentialListSkeleton from './ApiCredentialListSkeleton.vue'
import EditApiLabelPopup from './EditApiLabelPopup.vue'
import SecuritySettingPopup from './SecuritySettingPopup.vue'

const paginationRef = useTemplateRef<InstanceType<typeof Pagination>>('pagination')
const selectedCredential = ref<TradeApiOverviewPageResult | null>(null)
const editPopupVisible = ref(false)
const securitySettingVisible = ref(false)
const settingDefaultId = ref<string | null>(null)
const toast = useToast()
const dialog = useDialog()
const router = useRouter()
const appStore = useAppStore()

const { loading, data, page, pageSize, total, reload } = usePagination(
  (page, pageSize) => api_getTradeApiList({ page, pageSize }),
  {
    initialData: { total: 0, data: [] },
    immediate: false,
    data: response => response.list
  }
)

const showSkeleton = computed(() => loading.value && data.value.length === 0)

function reloadCredentials() {
  paginationRef.value?.reload()
}

async function handleSetDefault(credential: TradeApiOverviewPageResult) {
  if (Number(credential.isDefault) === 1 || Number(credential.status) !== 1) {
    return
  }

  settingDefaultId.value = credential.id
  try {
    await api_setDefaultTradeApi({ id: credential.id })
    toast.success($t('user.setDefaultSuccess'))
    reloadCredentials()
  } catch {
    toast.error($t('user.operationFailed'))
  } finally {
    settingDefaultId.value = null
  }
}

function handleEdit(credential: TradeApiOverviewPageResult) {
  selectedCredential.value = credential
  editPopupVisible.value = true
}

async function handleDelete(credential: TradeApiOverviewPageResult) {
  try {
    await dialog.confirm({
      title: $t('user.deleteApiConfirmTitle'),
      msg: $t('user.deleteApiConfirmMessage'),
      cancelButtonText: $t('common.cancel'),
      confirmButtonText: $t('common.delete')
    })
  } catch {
    return
  }

  try {
    await api_deleteTradeApi({ id: credential.id })
    toast.success($t('common.deleteSuccess'))
    reloadCredentials()
  } catch {
    toast.error($t('user.operationFailed'))
  }
}

function handleLabelUpdated() {
  reloadCredentials()
}

function handleBindApi() {
  router.push({ path: '/pages/tradeAPI/bind' })
}

function handleSettingsClick() {
  securitySettingVisible.value = true
}

onMounted(() => {
  reloadCredentials()
})

onShow(() => {
  reloadCredentials()
})
</script>

<template>
  <view class="trade-api-list">
    <view class="trade-api-list__title">
      <text class="text-body-3b color-text-950">
        {{ $t('user.tradeApiManagement') }}
      </text>
      <view class="trade-api-list__actions">
        <view class="trade-api-list__icon-button" @click="handleBindApi">
          <SvgIcon icon="Api" size="48" :color="appStore.semanticColor.icon['950']" :fixed-color="false" />
        </view>
        <view class="trade-api-list__icon-button" @click="handleSettingsClick">
          <SvgIcon icon="Setting" size="48" :fixed-color="false" />
        </view>
      </view>
    </view>
    <Pagination
      ref="pagination"
      v-model:page="page"
      v-model:page-size="pageSize"
      :total="total"
      :data="data"
      :loading="showSkeleton"
      data-key="id"
      class="trade-api-list__pagination"
      @reload="reload"
    >
      <template #loading>
        <ApiCredentialListSkeleton />
      </template>
      <template #default="{ data: credentialList }">
        <ApiCredentialCard
          v-for="credential in credentialList"
          :key="credential.id"
          :credential="credential"
          :setting-default="settingDefaultId === credential.id"
          @set-default="handleSetDefault(credential)"
          @edit="handleEdit(credential)"
          @delete="handleDelete(credential)"
        />
      </template>
    </Pagination>

    <EditApiLabelPopup
      v-model:visible="editPopupVisible"
      :credential="selectedCredential"
      @success="handleLabelUpdated"
    />
    <SecuritySettingPopup v-model:visible="securitySettingVisible" />
  </view>
</template>

<style scoped lang="less">
.trade-api-list {
  height: 100%;
  display: flex;
  flex-direction: column;

  &__title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16rpx;
    padding: 32rpx;
  }

  &__pagination {
    flex: 1;
    overflow: hidden;
  }

  &__actions,
  &__icon-button {
    display: flex;
    align-items: center;
  }

  &__actions {
    gap: 32rpx;
  }

  &__icon-button {
    justify-content: center;
    width: 56rpx;
    height: 56rpx;
  }
}
</style>
