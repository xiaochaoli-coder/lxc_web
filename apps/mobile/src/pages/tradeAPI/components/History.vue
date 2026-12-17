<script setup lang="ts">
import type { TradeApiOverviewPageResult } from '@valulu/api/tradeApi'
import type { TradeOrderItem, TradeType } from '@valulu/api/tradeOrder'
import { api_getTradeApiList, api_verifyTradePassword } from '@valulu/api/tradeApi'
import { api_cancelTradeOrder, api_getTradeOrderActive, api_getTradeOrderHistory } from '@valulu/api/tradeOrder'
import DatetimePickerView from '@wot-ui/ui/components/wd-datetime-picker-view/wd-datetime-picker-view.vue'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import Pagination from '@/components/Pagination'
import Popup from '@/components/Popup/index.vue'
import SelectPopup from '@/components/SelectPopup'
import SvgIcon from '@/components/SvgIcon'
import TradePasswordPopup from '@/components/TradePopup/components/TradePasswordPopup.vue'
import {
  clearTradePasswordToken,
  hasValidTradePasswordToken,
  loadTradePasswordStatus,
  setTradePasswordToken,
  tradeState
} from '@/components/TradePopup/tradeState'
import { useWotDialog, useWotToast } from '@/hooks/useWotMessage'
import { useAppStore } from '@/stores/app'
import TradeOrderCard from './TradeOrderCard.vue'
import TradeOrderListSkeleton from './TradeOrderListSkeleton.vue'

type OrderTab = 'current' | 'history'

interface HistoryFilters {
  credentialId: string
  symbol: string
  tradeType: '' | TradeType
  beginTime: number
  endTime: number
}

const PAGE_SIZE = 10
const MAX_DATE = Date.now()
const paginationRef = useTemplateRef<InstanceType<typeof Pagination>>('pagination')
const toast = useWotToast()
const dialog = useWotDialog()
const appStore = useAppStore()
const activeTab = ref<OrderTab>('current')
const accounts = ref<TradeApiOverviewPageResult[]>([])
const filters = reactive<HistoryFilters>({
  credentialId: '',
  symbol: '',
  tradeType: '',
  beginTime: 0,
  endTime: 0
})
const symbolPopupVisible = ref(false)
const symbolDraft = ref('')
const datePopupVisible = ref(false)
const datePickerTarget = ref<'begin' | 'end'>('begin')
const beginTimeDraft = ref(Date.now())
const endTimeDraft = ref(Date.now())
const cancelingOrderId = ref<number | null>(null)
const pendingCancelOrder = ref<TradeOrderItem | null>(null)
const tradePasswordVisible = ref(false)

const currentAccount = computed(() => accounts.value.find(item => item.id === filters.credentialId))

const accountOptions = computed(() => accounts.value.map(account => ({
  label: account.label || 'Bitget',
  value: account.id
})))
const tradeTypeOptions = computed(() => [
  { label: $t('user.all'), value: '' },
  { label: $t('common.spot'), value: 1 },
  { label: $t('common.futures'), value: 2 }
])
const datePickerValue = computed({
  get: () => datePickerTarget.value === 'begin' ? beginTimeDraft.value : endTimeDraft.value,
  set: value => {
    if (datePickerTarget.value === 'begin')
      beginTimeDraft.value = Number(value)
    else
      endTimeDraft.value = Number(value)
  }
})
const dateLabel = computed(() => {
  if (!filters.beginTime || !filters.endTime)
    return $t('common.date')

  return `${dayjs(filters.beginTime).format('MM/DD')}-${dayjs(filters.endTime).format('MM/DD')}`
})

function buildQuery(page: number, pageSize: number) {
  const shared = {
    page,
    pageSize,
    credentialId: filters.credentialId || undefined,
    tradeType: filters.tradeType || undefined,
    symbol: filters.symbol.trim() || undefined
  }

  if (activeTab.value === 'current')
    return shared

  return {
    ...shared,
    beginTime: filters.beginTime ? dayjs(filters.beginTime).startOf('day').valueOf() : undefined,
    endTime: filters.endTime ? dayjs(filters.endTime).endOf('day').valueOf() : undefined
  }
}

const { loading, data, page, pageSize, total, reload } = usePagination(
  (currentPage, currentPageSize) => {
    const query = buildQuery(currentPage, currentPageSize)
    return activeTab.value === 'current'
      ? api_getTradeOrderActive({ ...query, credentialId: query.credentialId ? Number(query.credentialId) : undefined })
      : api_getTradeOrderHistory(query)
  },
  {
    immediate: false,
    initialData: { total: 0, list: [] as TradeOrderItem[] },
    initialPageSize: PAGE_SIZE,
    data: response => response.list
  }
)

const showSkeleton = computed(() => loading.value && data.value.length === 0)

function clearOrders() {
  data.value = []
  total.value = 0
  paginationRef.value?.clear()
}

function reloadOrders() {
  if (!filters.credentialId) {
    clearOrders()
    return
  }

  page.value = 1
  return reload()
}

function requestReload() {
  paginationRef.value?.reload()
}

async function loadAccounts() {
  try {
    const result = await api_getTradeApiList({ exchange: 'BITGET' })
    accounts.value = result.list ?? []
    if (!accounts.value.length) {
      filters.credentialId = ''
      clearOrders()
      return
    }

    const selected = accounts.value.find(item => item.id === filters.credentialId)
    if (!selected) {
      filters.credentialId = accounts.value.find(item => Number(item.isDefault) === 1)?.id || accounts.value[0].id
    }
    requestReload()
  } catch {
    clearOrders()
    toast?.error($t('user.operationFailed'))
  }
}

function changeTab(tab: OrderTab) {
  if (activeTab.value === tab)
    return

  activeTab.value = tab
  requestReload()
}

function handleSelectChanged() {
  requestReload()
}

function openSymbolPopup() {
  symbolDraft.value = filters.symbol
  symbolPopupVisible.value = true
}

function confirmSymbol() {
  filters.symbol = symbolDraft.value.trim()
  symbolPopupVisible.value = false
  requestReload()
}

function openDatePopup() {
  beginTimeDraft.value = filters.beginTime || Date.now()
  endTimeDraft.value = filters.endTime || Date.now()
  datePickerTarget.value = 'begin'
  datePopupVisible.value = true
}

function confirmDateRange() {
  const beginTime = dayjs(beginTimeDraft.value).startOf('day').valueOf()
  const endTime = dayjs(endTimeDraft.value).endOf('day').valueOf()
  filters.beginTime = Math.min(beginTime, endTime)
  filters.endTime = Math.max(beginTime, endTime)
  datePopupVisible.value = false
  requestReload()
}

async function submitCancelOrder(order: TradeOrderItem, tradePasswordToken?: string) {
  cancelingOrderId.value = order.id
  try {
    await api_cancelTradeOrder({ tradeOrderId: order.id, tradePasswordToken })
    tradePasswordVisible.value = false
    pendingCancelOrder.value = null
    toast?.success($t('user.tradeApiCancelOrderSuccess'))
    requestReload()
  } finally {
    cancelingOrderId.value = null
  }
}

async function handleCancel(order: TradeOrderItem) {
  if (!dialog || cancelingOrderId.value !== null)
    return

  try {
    await dialog.confirm({
      title: $t('user.tradeApiCancelOrderConfirmTitle'),
      msg: $t('user.tradeApiCancelOrderConfirmContent', { symbol: order.symbol }),
      cancelButtonText: $t('common.cancel'),
      confirmButtonText: $t('common.confirm')
    })
  } catch {
    return
  }

  const passwordStatus = await loadTradePasswordStatus()
  if (!passwordStatus)
    return

  if (!tradeState.tradePasswordSet) {
    await submitCancelOrder(order)
    return
  }

  if (tradeState.tradePasswordStatus === 0) {
    toast?.warning($t('user.tradePasswordDisabled'))
    return
  }

  if (hasValidTradePasswordToken()) {
    await submitCancelOrder(order, tradeState.tradePasswordToken || undefined)
    return
  }

  clearTradePasswordToken()
  pendingCancelOrder.value = order
  tradePasswordVisible.value = true
}

async function handleTradePasswordConfirm(password: string) {
  const order = pendingCancelOrder.value
  if (!order)
    return

  cancelingOrderId.value = order.id
  try {
    const result = await api_verifyTradePassword({ password })
    const token = typeof result === 'string' ? result : result.tradePasswordToken || result.token
    if (!token)
      return

    const expireSeconds = typeof result === 'string'
      ? 300
      : result.expireSeconds || result.expireInSeconds || 300
    setTradePasswordToken(token, expireSeconds)
    await submitCancelOrder(order, token)
  } catch {
    clearTradePasswordToken()
  } finally {
    cancelingOrderId.value = null
  }
}

function handleTradePasswordCancel() {
  if (cancelingOrderId.value !== null)
    return
  pendingCancelOrder.value = null
  tradePasswordVisible.value = false
}

onMounted(loadAccounts)
onShow(loadAccounts)
</script>

<template>
  <view class="trade-api-history">
    <view class="trade-api-history__tabs">
      <text
        class="trade-api-history__tab text-caption-1"
        :class="activeTab === 'current' ? 'is-active' : 'color-text-500'"
        @click="changeTab('current')"
      >
        {{ $t('user.tradeApiCurrentOrders') }}
      </text>
      <text
        class="trade-api-history__tab text-caption-1"
        :class="activeTab === 'history' ? 'is-active' : 'color-text-500'"
        @click="changeTab('history')"
      >
        {{ $t('user.tradeApiHistoryOrders') }}
      </text>
    </view>

    <view class="trade-api-history__filters">
      <Popup v-if="activeTab === 'history'" v-model="datePopupVisible" :title="$t('common.date')">
        <template #activator="{ props: popupProps }">
          <view class="trade-api-history__filter-badge" v-bind="popupProps" @click="openDatePopup">
            <text class="trade-api-history__filter-text text-caption-2 color-text-500">
              {{ dateLabel }}
            </text>
            <SvgIcon icon="TaillessLineArrowDown1" size="24" :color="appStore.semanticColor.icon['500']" />
          </view>
        </template>
        <view class="trade-api-history__date-popup">
          <view class="trade-api-history__date-tabs">
            <text class="text-caption-1" :class="datePickerTarget === 'begin' ? 'color-text-brand-1' : 'color-text-500'" @click="datePickerTarget = 'begin'">
              {{ dayjs(beginTimeDraft).format('YYYY/MM/DD') }}
            </text>
            <text class="text-caption-1 color-text-500">
              -
            </text>
            <text class="text-caption-1" :class="datePickerTarget === 'end' ? 'color-text-brand-1' : 'color-text-500'" @click="datePickerTarget = 'end'">
              {{ dayjs(endTimeDraft).format('YYYY/MM/DD') }}
            </text>
          </view>
          <DatetimePickerView v-model="datePickerValue" type="date" :max-date="MAX_DATE" />
          <wd-button block @click="confirmDateRange">
            {{ $t('common.confirm') }}
          </wd-button>
        </view>
      </Popup>

      <Popup v-model="symbolPopupVisible" :title="$t('user.tradeApiSearchPair')">
        <template #activator="{ props: popupProps }">
          <view class="trade-api-history__filter-badge" v-bind="popupProps" @click="openSymbolPopup">
            <text class="trade-api-history__filter-text text-caption-2 color-text-500">
              {{ filters.symbol || $t('user.tradeApiSearchPair') }}
            </text>
            <SvgIcon icon="TaillessLineArrowDown1" size="24" :color="appStore.semanticColor.icon['500']" />
          </view>
        </template>
        <view class="trade-api-history__symbol-popup">
          <wd-input v-model="symbolDraft" :placeholder="$t('user.tradeDialogSymbolPlaceholder')" clearable />
          <wd-button block @click="confirmSymbol">
            {{ $t('common.confirm') }}
          </wd-button>
        </view>
      </Popup>

      <SelectPopup v-model="filters.credentialId" :title="$t('user.tradeApiApiPlaceholder')" :options="accountOptions" @change="handleSelectChanged">
        <template #activator="{ props: popupProps }">
          <view class="trade-api-history__filter-badge" v-bind="popupProps">
            <text class="trade-api-history__filter-text text-caption-2 color-text-500">
              {{ currentAccount?.label || 'Bitget' }}
            </text>
            <SvgIcon icon="TaillessLineArrowDown1" size="24" :color="appStore.semanticColor.icon['500']" />
          </view>
        </template>
      </SelectPopup>

      <SelectPopup v-model="filters.tradeType" :title="$t('common.type')" :options="tradeTypeOptions" @change="handleSelectChanged">
        <template #activator="{ props: popupProps }">
          <view class="trade-api-history__filter-badge" v-bind="popupProps">
            <text class="trade-api-history__filter-text text-caption-2 color-text-500">
              {{ filters.tradeType === 1 ? $t('common.spot') : filters.tradeType === 2 ? $t('common.futures') : $t('common.type') }}
            </text>
            <SvgIcon icon="TaillessLineArrowDown1" size="24" :color="appStore.semanticColor.icon['500']" />
          </view>
        </template>
      </SelectPopup>
    </view>

    <Pagination
      ref="pagination"
      v-model:page="page"
      v-model:page-size="pageSize"
      :total="total"
      :data="data"
      :loading="showSkeleton"
      data-key="id"
      class="trade-api-history__pagination"
      @reload="reloadOrders"
    >
      <template #loading>
        <TradeOrderListSkeleton />
      </template>
      <template #default="{ data: orderList }">
        <TradeOrderCard
          v-for="order in orderList"
          :key="order.id"
          :order="order"
          :current="activeTab === 'current'"
          :canceling="cancelingOrderId === order.id"
          @cancel="handleCancel"
        />
      </template>
    </Pagination>

    <v-root-portal>
      <TradePasswordPopup
        v-model="tradePasswordVisible"
        :loading="cancelingOrderId !== null"
        @confirm="handleTradePasswordConfirm"
        @cancel="handleTradePasswordCancel"
      />
    </v-root-portal>
  </view>
</template>

<style scoped lang="less">
.trade-api-history {
  display: flex;
  flex-direction: column;
  height: 100%;

  &__tabs,
  &__filters {
    display: flex;
    align-items: center;
    padding: 0 32rpx;
  }

  &__tabs {
    gap: 32rpx;
    height: 56rpx;
  }

  &__tab {
    position: relative;
    padding: 8rpx 0;

    &.is-active {
      color: var(--v-text-950);
      font-weight: 600;

      &::after {
        position: absolute;
        right: 50%;
        bottom: 0;
        width: 20rpx;
        height: 4rpx;
        background: var(--v-brand-500);
        content: '';
        transform: translateX(50%);
      }
    }
  }

  &__filters {
    gap: 16rpx;
    flex-wrap: wrap;
    min-height: 56rpx;
    padding-top: 8rpx;
    padding-bottom: 8rpx;
  }

  &__filter-badge {
    display: flex;
    flex: none;
    align-items: center;
    gap: 4rpx;
    max-width: 220rpx;
    height: 40rpx;
    padding: 0 16rpx;
    overflow: hidden;
    background: var(--v-bg-100);
  }

  &__filter-text {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__date-popup,
  &__symbol-popup {
    display: flex;
    flex-direction: column;
    gap: 32rpx;
    padding: 0 32rpx 32rpx;
  }

  &__date-tabs {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16rpx;
  }

  &__pagination {
    flex: 1;
    overflow: hidden;
  }
}
</style>
