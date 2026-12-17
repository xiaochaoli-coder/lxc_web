<script setup lang="ts">
import type { TradeApiOverviewPageResult, TradeApiSecurityStatus } from '@valulu/api/tradeApi'
import type { TradeOrderStatusPush } from '@valulu/api/tradeOrder'
import type {
  ContractAccountInfoPanelData,
  SelectOption,
  SpotAccountInfoPanelData,
  TradeDialogFormExpose,
  TradeDialogSuccessPayload,
  TradeMode
} from './types'
import { api_getTradeApiList, api_getTradeApiSecurityStatus } from '@valulu/api/tradeApi'
import { IpFeatureCode, TradeOrderStatus } from '@valulu/enums'
import { MessagePlugin } from 'tdesign-vue-next'
import { useRouter } from 'vue-router'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { useTradeOrderWsStore } from '@/stores/tradeOrderWs'
import { useTradeDialogPreOrderRefreshBus } from '../../eventBus'
import AccountTransferDialog from './AccountTransferDialog.vue'
import { TRADE_DIALOG_EXCHANGE, tradeAccountSettingConfig } from './config'
import ContractAccountInfoPanel from './ContractAccountInfoPanel.vue'
import ContractOrderForm from './ContractOrderForm.vue'
import SpotAccountInfoPanel from './SpotAccountInfoPanel.vue'
import SpotOrderForm from './SpotOrderForm.vue'
import {
  enrichContractAccountInfoPanelData,
  enrichSpotAccountInfoPanelData,
  findTradeCredentialById,
  isTransferSupportedCredential,
  normalizeTradeCredentialOptions,
  resolveDefaultCredentialId
} from './tradeDialogHelpers'
import TradePasswordVerifyDialog from './TradePasswordVerifyDialog.vue'
import { createEmptyContractAccountInfoPanelData, createEmptySpotAccountInfoPanelData } from './types'
import { useTradeDialogAsset } from './useTradeDialogAsset'

const emit = defineEmits<{ load: [] }>()

const isDialogModel = ref(true)
const visible = ref(false)
/** 每次 open 递增，强制重建下单表单以应用新交易对并清空内部状态 */
const formInstanceKey = ref(0)
const mode = ref<TradeMode>(tradeAccountSettingConfig.defaultMode)
const spotSymbol = ref('')
const spotCredentialId = ref('')
const spotInitVsTokenId = ref<number | string>('')
const contractSymbol = ref('')
const contractCredentialId = ref('')
const contractInitVsTokenId = ref<number | string>('')
const apiOptions = ref<SelectOption[]>([])
const securityInfo = ref<TradeApiSecurityStatus>({
  set: false,
  status: null
})
const credentialList = ref<TradeApiOverviewPageResult[]>([])
const baseLoading = ref(false)
const trackedOrderId = ref<number | null>(null)
const spotAccountInfo = ref<SpotAccountInfoPanelData>(createEmptySpotAccountInfoPanelData())
const contractAccountInfo = ref<ContractAccountInfoPanelData>(createEmptyContractAccountInfoPanelData())
const childAccountInfoLoading = ref(false)

const modeTabOptions = computed<Array<{ label: string, value: TradeMode }>>(() => [
  { label: $t('common.spot'), value: 'spot' },
  { label: $t('common.futures'), value: 'contract' }
])

const id = useId()
const tradeDialogSkinClass = 'valulu-trade-account-setting-dialog'
const router = useRouter()
const appStore = useAppStore()

const spotOrderFormRef = useTemplateRef<TradeDialogFormExpose>('spotOrderForm')
const contractOrderFormRef = useTemplateRef<TradeDialogFormExpose>('contractOrderForm')
const tradePasswordVerifyDialogRef = useTemplateRef<InstanceType<typeof TradePasswordVerifyDialog>>('tradePasswordVerifyDialog')
const accountTransferDialogRef = useTemplateRef<InstanceType<typeof AccountTransferDialog>>('accountTransferDialog')

const tradeOrderWsStore = useTradeOrderWsStore()
const {
  onTradeDialogPreOrderRefresh,
  offTradeDialogPreOrderRefresh
} = useTradeDialogPreOrderRefreshBus()

const spotAsset = useTradeDialogAsset({
  getCredentialId: () => spotCredentialId.value,
  getIsActive: () => visible.value
})
const contractAsset = useTradeDialogAsset({
  getCredentialId: () => contractCredentialId.value,
  getIsActive: () => visible.value
})

const spotActive = computed(() => visible.value && mode.value === 'spot')
const contractActive = computed(() => visible.value && mode.value === 'contract')
const accountInfoLoading = computed(() =>
  baseLoading.value || childAccountInfoLoading.value
)

const activeCredentialId = computed(() =>
  mode.value === 'spot' ? spotCredentialId.value : contractCredentialId.value
)

const activeSymbol = computed(() =>
  mode.value === 'spot' ? spotSymbol.value : contractSymbol.value
)

const activeCredential = computed(() =>
  findTradeCredentialById(credentialList.value, activeCredentialId.value)
)

const canTransfer = computed(() => {
  if (!activeCredentialId.value)
    return false

  return isTransferSupportedCredential(activeCredential.value)
})

const tradeSubmitDisabled = computed(() => appStore.isIpFeatureForbidden(IpFeatureCode.API_TRADE))

function resolveActiveFormRef() {
  return mode.value === 'spot' ? spotOrderFormRef.value : contractOrderFormRef.value
}

function resetSelections() {
  spotSymbol.value = ''
  spotCredentialId.value = ''
  spotInitVsTokenId.value = ''
  contractSymbol.value = ''
  contractCredentialId.value = ''
  contractInitVsTokenId.value = ''
  trackedOrderId.value = null
}

function clearChildForms() {
  spotOrderFormRef.value?.clear()
  contractOrderFormRef.value?.clear()
  syncAccountInfoPanels()
}

async function clearChildFormsAndRefreshQuotes() {
  clearChildForms()
  await nextTick()
  if (mode.value === 'contract')
    await contractOrderFormRef.value?.refreshContractMarginMode?.()
  await refreshTradeDialogPreOrders()
  syncAccountInfoPanels()
}

function applyDefaultCredentialSelections() {
  const defaultCredentialId = resolveDefaultCredentialId(credentialList.value)
  if (!spotCredentialId.value) {
    spotCredentialId.value = defaultCredentialId
  }
  if (!contractCredentialId.value) {
    contractCredentialId.value = defaultCredentialId
  }
}

async function fetchDialogBaseData() {
  baseLoading.value = true
  try {
    const [credentialResponse, securityResponse] = await Promise.all([
      api_getTradeApiList({ exchange: TRADE_DIALOG_EXCHANGE }),
      api_getTradeApiSecurityStatus()
    ])
    credentialList.value = credentialResponse.list ?? []
    apiOptions.value = normalizeTradeCredentialOptions(credentialList.value)
    securityInfo.value = securityResponse
    applyDefaultCredentialSelections()
  } finally {
    baseLoading.value = false
    syncAccountInfoPanels()
  }
}

async function getTradePasswordToken() {
  if (!securityInfo.value.set)
    return ''
  return await tradePasswordVerifyDialogRef.value?.open() ?? ''
}

function handleAccountInfoChange() {
  syncAccountInfoPanels()
}

function syncAccountInfoPanels() {
  const spotBase = spotOrderFormRef.value?.getSpotAccountInfo() ?? createEmptySpotAccountInfoPanelData()
  const contractBase = contractOrderFormRef.value?.getContractAccountInfo() ?? createEmptyContractAccountInfoPanelData()
  const contractAssetContext = contractOrderFormRef.value?.getContractAccountAssetContext?.() ?? {
    activeTradeSide: 'long' as const,
    maintenanceMarginRate: null,
    positions: []
  }

  spotAccountInfo.value = enrichSpotAccountInfoPanelData(spotBase, spotAsset.overview.value)
  contractAccountInfo.value = enrichContractAccountInfoPanelData(
    contractBase,
    contractAsset.overview.value,
    contractAsset.holdings.value,
    contractSymbol.value,
    contractAssetContext
  )

  const formLoading = resolveActiveFormRef()?.getAccountInfoLoading() ?? false
  const activeAssetLoading = mode.value === 'spot' ? spotAsset.loading.value : contractAsset.loading.value
  childAccountInfoLoading.value = formLoading || activeAssetLoading
}

function handleTradeOrderStatus(payload: TradeOrderStatusPush) {
  if (trackedOrderId.value !== payload.tradeOrderId)
    return

  if (payload.status === TradeOrderStatus.UNKNOWN_NEED_CONFIRM) {
    MessagePlugin.warning($t('user.tradeOrderUnknownNeedConfirm')).then()
    return
  }

  if (payload.status === TradeOrderStatus.FILLED) {
    MessagePlugin.success($t('user.tradeOrderFilledSuccess')).then()
    trackedOrderId.value = null
    return
  }

  if (payload.status === TradeOrderStatus.CANCELLED) {
    MessagePlugin.info($t('user.tradeOrderCancelledInfo')).then()
    trackedOrderId.value = null
    return
  }

  if (payload.status === TradeOrderStatus.REJECTED) {
    MessagePlugin.error($t('user.tradeOrderRejected')).then()
    trackedOrderId.value = null
  }
}

function handleSubmitSuccess(payload: TradeDialogSuccessPayload) {
  trackedOrderId.value = payload.orderId
  const successMessage = payload.status === TradeOrderStatus.UNKNOWN_NEED_CONFIRM
    ? $t('user.tradeOrderUnknownNeedConfirm')
    : $t('user.tradeOrderPlaceSuccess')
  MessagePlugin.success(successMessage).then()
  tradeOrderWsStore.notifyOrderListRefresh()
  if (isDialogModel.value) {
    if (payload.mode === 'contract')
      void contractOrderFormRef.value?.refreshContractMarginMode?.()
    close()
    return
  }
  // 嵌入态：保持面板可见，仅清空表单便于继续下单
  void clearChildFormsAndRefreshQuotes()
}

async function open(options: {
  defaultMode?: TradeMode
  symbol?: string
  vsTokenId?: number | string
  isDialog?: boolean
} = {}) {
  const {
    defaultMode = tradeAccountSettingConfig.defaultMode,
    symbol = '',
    vsTokenId = '',
    isDialog = true
  } = options

  isDialogModel.value = isDialog

  if (tradeAccountSettingConfig.resetOnOpen) {
    resetSelections()
    clearChildForms()
  }

  mode.value = defaultMode
  if (vsTokenId) {
    if (defaultMode === 'spot') {
      spotInitVsTokenId.value = vsTokenId
    } else {
      contractInitVsTokenId.value = vsTokenId
    }
  } else if (symbol) {
    if (defaultMode === 'spot') {
      spotSymbol.value = symbol
    } else {
      contractSymbol.value = symbol
    }
  }

  // 已打开时仅改 initVsTokenId，子表单不会因 active 不变而重拉交易对；强制重建
  formInstanceKey.value += 1
  visible.value = true
  await nextTick()
  await fetchDialogBaseData()
}

function close() {
  visible.value = false
}

function handleBindApi() {
  if (isDialogModel.value)
    close()
  router.push('/user/tradeApi/api').then()
}

function handlePnlAnalysisClick() {
  if (isDialogModel.value)
    close()
  router.push('/user/tradeApi/overview').then()
}

function handleTransferOpen(payload: { coin: string }) {
  if (tradeSubmitDisabled.value)
    return

  if (!activeCredentialId.value) {
    MessagePlugin.warning($t('user.tradeDialogSelectApiKeyFirst')).then()
    return
  }

  if (!canTransfer.value) {
    MessagePlugin.warning($t('user.tradeDialogTransferNotSupported')).then()
    return
  }

  accountTransferDialogRef.value?.open({
    credentialId: activeCredentialId.value,
    tradeMode: mode.value,
    symbol: activeSymbol.value,
    coin: payload.coin
  })
}

async function refreshTradeDialogPreOrders() {
  await Promise.all([
    spotOrderFormRef.value?.refreshPreOrder(),
    contractOrderFormRef.value?.refreshPreOrder()
  ])
}

let refreshingActivePreOrder = false
let hasPendingActivePreOrderRefresh = false

async function handleTradeDialogPreOrderRefresh() {
  if (!visible.value)
    return

  if (refreshingActivePreOrder) {
    hasPendingActivePreOrderRefresh = true
    return
  }

  refreshingActivePreOrder = true
  try {
    do {
      hasPendingActivePreOrderRefresh = false
      if (mode.value === 'contract')
        await contractOrderFormRef.value?.refreshContractMarginMode?.()
      await resolveActiveFormRef()?.refreshPreOrder()
      syncAccountInfoPanels()
    } while (visible.value && hasPendingActivePreOrderRefresh)
  } catch (error) {
    console.error(error)
  } finally {
    refreshingActivePreOrder = false
  }
}

async function handleTransferSuccess() {
  await Promise.all([
    refreshTradeDialogPreOrders(),
    spotAsset.refreshAsset(),
    contractAsset.refreshAsset()
  ])
  syncAccountInfoPanels()
}

function handlePanelTransfer() {
  handleTransferOpen({ coin: 'USDT' })
}

let unsubscribeOrderStatus: (() => void) | undefined

onMounted(() => {
  unsubscribeOrderStatus = tradeOrderWsStore.subscribeOrderStatus(handleTradeOrderStatus)
  onTradeDialogPreOrderRefresh(handleTradeDialogPreOrderRefresh)
  emit('load')
})

onUnmounted(() => {
  unsubscribeOrderStatus?.()
  offTradeDialogPreOrderRefresh(handleTradeDialogPreOrderRefresh)
})

watch(mode, (newMode, oldMode) => {
  if (!visible.value)
    return

  if (oldMode === 'spot' && newMode === 'contract' && spotSymbol.value) {
    contractSymbol.value = spotSymbol.value
  }

  if (oldMode === 'contract' && newMode === 'spot' && contractSymbol.value) {
    spotSymbol.value = contractSymbol.value
  }

  syncAccountInfoPanels()
}, { flush: 'pre' })

watch(
  [
    () => spotAsset.overview.value,
    () => spotAsset.holdings.value,
    () => contractAsset.overview.value,
    () => contractAsset.holdings.value,
    () => spotAsset.loading.value,
    () => contractAsset.loading.value
  ],
  () => {
    if (visible.value)
      syncAccountInfoPanels()
  }
)

defineExpose({
  open,
  close
})
</script>

<template>
  <t-dialog
    v-if="isDialogModel"
    v-model:visible="visible"
    width="724px"
    placement="center"
    :dialog-class-name="`${tradeDialogSkinClass} trade-dialog-${id}`"
    :footer="false"
    :header="false"
    :close-btn="false"
    @close="close"
  >
    <div class="trade-dialog-layout flex items-stretch">
      <div class="trade-dialog-layout__form w-464px flex flex-col">
        <div class="trade-dialog-mode-tabs flex items-center gap-16px pt-20px px-20px">
          <!-- <t-link
            v-for="item in modeTabOptions"
            :key="item.value"
            hover="color"
            :underline="false"
            class="trade-dialog-mode-tab"
            :class="mode === item.value && 'is-active'"
            @click="mode = item.value"
          >
            {{ item.label }}
          </t-link> -->
          <t-tabs v-model="mode" class="trade-dialog-mode-tab">
            <t-tab-panel value="spot" :label="$t('common.spot')" />
            <t-tab-panel value="contract" :label="$t('common.futures')" />
          </t-tabs>
        </div>

        <div class="flex flex-1 flex-col p-20px">
          <SpotOrderForm
            v-show="mode === 'spot'"
            :key="`spot-${formInstanceKey}`"
            ref="spotOrderForm"
            v-model:symbol="spotSymbol"
            v-model:credential-id="spotCredentialId"
            v-model:init-vs-token-id="spotInitVsTokenId"
            :active="spotActive"
            :api-options="apiOptions"
            :get-trade-password-token="getTradePasswordToken"
            :requires-trade-password="securityInfo.set"
            :selectors-loading="baseLoading"
            :submit-disabled="tradeSubmitDisabled"
            @account-info-change="handleAccountInfoChange"
            @success="handleSubmitSuccess"
            @transfer="handleTransferOpen"
            @bind-api="handleBindApi"
          />

          <ContractOrderForm
            v-show="mode === 'contract'"
            :key="`contract-${formInstanceKey}`"
            ref="contractOrderForm"
            v-model:symbol="contractSymbol"
            v-model:credential-id="contractCredentialId"
            v-model:init-vs-token-id="contractInitVsTokenId"
            :active="contractActive"
            :api-options="apiOptions"
            :get-trade-password-token="getTradePasswordToken"
            :requires-trade-password="securityInfo.set"
            :selectors-loading="baseLoading"
            :submit-disabled="tradeSubmitDisabled"
            @account-info-change="handleAccountInfoChange"
            @success="handleSubmitSuccess"
            @transfer="handleTransferOpen"
            @bind-api="handleBindApi"
          />
        </div>
      </div>

      <div class="trade-dialog-layout__info w-260px shrink-0">
        <div class="flex flex-row-reverse px-20px pt-20px">
          <SvgIcon class="cursor-pointer" icon="Delete1" size="24" :color="appStore.semanticColor.icon['950']" @click="close" />
        </div>

        <div class="px-20px pb-20px pt-8px">
          <SpotAccountInfoPanel
            v-show="mode === 'spot'"
            :data="spotAccountInfo"
            :loading="accountInfoLoading"
            :transfer-disabled="tradeSubmitDisabled"
            @pnl-analysis="handlePnlAnalysisClick"
            @transfer="handlePanelTransfer"
          />

          <ContractAccountInfoPanel
            v-show="mode === 'contract'"
            :data="contractAccountInfo"
            :loading="accountInfoLoading"
            :transfer-disabled="tradeSubmitDisabled"
            @pnl-analysis="handlePnlAnalysisClick"
            @transfer="handlePanelTransfer"
          />
        </div>
      </div>
    </div>
  </t-dialog>
  <template v-else>
    <div class="trade-dialog-layout flex flex-col">
      <div class="trade-dialog-layout__form trade-dialog-layout__page-form flex flex-col">
        <div class="trade-dialog-mode-tabs flex items-center gap-16px px-20px">
          <!-- <t-link
            v-for="item in modeTabOptions"
            :key="item.value"
            hover="color"
            :underline="false"
            class="trade-dialog-mode-tab"
            :class="mode === item.value && 'is-active'"
            @click="mode = item.value"
          >
            {{ item.label }}
          </t-link> -->
          <t-tabs v-model="mode" class="trade-dialog-mode-tab">
            <t-tab-panel value="spot" :label="$t('common.spot')" />
            <t-tab-panel value="contract" :label="$t('common.futures')" />
          </t-tabs>
        </div>

        <div class="flex flex-1 flex-col p-20px">
          <SpotOrderForm
            v-show="mode === 'spot'"
            :key="`spot-${formInstanceKey}`"
            ref="spotOrderForm"
            v-model:symbol="spotSymbol"
            v-model:credential-id="spotCredentialId"
            v-model:init-vs-token-id="spotInitVsTokenId"
            :active="spotActive"
            :api-options="apiOptions"
            :get-trade-password-token="getTradePasswordToken"
            :requires-trade-password="securityInfo.set"
            :selectors-loading="baseLoading"
            :submit-disabled="tradeSubmitDisabled"
            @account-info-change="handleAccountInfoChange"
            @success="handleSubmitSuccess"
            @transfer="handleTransferOpen"
            @bind-api="handleBindApi"
          />

          <ContractOrderForm
            v-show="mode === 'contract'"
            :key="`contract-${formInstanceKey}`"
            ref="contractOrderForm"
            v-model:symbol="contractSymbol"
            v-model:credential-id="contractCredentialId"
            v-model:init-vs-token-id="contractInitVsTokenId"
            :active="contractActive"
            :api-options="apiOptions"
            :get-trade-password-token="getTradePasswordToken"
            :requires-trade-password="securityInfo.set"
            :selectors-loading="baseLoading"
            :submit-disabled="tradeSubmitDisabled"
            @account-info-change="handleAccountInfoChange"
            @success="handleSubmitSuccess"
            @transfer="handleTransferOpen"
            @bind-api="handleBindApi"
          />
        </div>
      </div>

      <div class="trade-dialog-layout__info shrink-0">
        <div v-if="isDialogModel" class="flex flex-row-reverse px-20px pt-20px">
          <SvgIcon class="cursor-pointer" icon="Delete1" size="24" :color="appStore.semanticColor.icon['950']" @click="close" />
        </div>

        <div class="px-20px pb-20px" :class="isDialogModel ? 'pt-8px' : 'pt-20px'">
          <SpotAccountInfoPanel
            v-show="mode === 'spot'"
            :data="spotAccountInfo"
            :loading="accountInfoLoading"
            :transfer-disabled="tradeSubmitDisabled"
            @pnl-analysis="handlePnlAnalysisClick"
            @transfer="handlePanelTransfer"
          />

          <ContractAccountInfoPanel
            v-show="mode === 'contract'"
            :data="contractAccountInfo"
            :loading="accountInfoLoading"
            :transfer-disabled="tradeSubmitDisabled"
            @pnl-analysis="handlePnlAnalysisClick"
            @transfer="handlePanelTransfer"
          />
        </div>
      </div>
    </div>
  </template>

  <TradePasswordVerifyDialog ref="tradePasswordVerifyDialog" />
  <AccountTransferDialog
    ref="accountTransferDialog"
    :get-trade-password-token="getTradePasswordToken"
    :requires-trade-password="securityInfo.set"
    @success="handleTransferSuccess"
  />
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.trade-dialog-layout__info {
  border-left: 1px solid var(--v-border-200);
}

.trade-dialog-layout__page-form {
  border-bottom: 2px solid var(--v-border-200);
}

.trade-dialog-mode-tab {
  background-color: transparent !important;
  .text-caption-1();
  color: var(--v-text-500);

  &.is-active {
    .text-caption-1b();
    color: var(--v-text-950);
  }
  :deep(.t-tabs__nav-item-wrapper) {
    padding: 0 !important;
  }
  :deep(.t-tabs__nav-container::after) {
    display: none !important;
  }
}
</style>

<style lang="less">
.valulu-trade-account-setting-dialog {
  .t-dialog__body {
    padding: 0 !important;
  }
}
</style>
