import type { TradeTransferAccountType } from '@valulu/api/tradeTransfer'
import type { SelectOption, TradeMode } from './types'
import {
  api_getTradeTransferAccountTypes,
  api_getTradeTransferAvailable,
  api_submitTradeTransfer
} from '@valulu/api/tradeTransfer'
import { MessagePlugin } from 'tdesign-vue-next'
import { $t } from '@/utils'
import { TRADE_DIALOG_QUOTE_SYMBOL } from './config'
import { formatTradeNumber } from './tradeDialogHelpers'

export interface AccountTransferOpenOptions {
  credentialId: string
  tradeMode: TradeMode
  symbol?: string
  coin?: string
}

const DEFAULT_SPOT_TYPE = 'spot'
const DEFAULT_FUTURES_TYPE = 'usdt_futures'

interface UseAccountTransferOptions {
  getTradePasswordToken: () => Promise<string>
  getRequiresTradePassword: () => boolean
  onSuccess: () => void
}

export function useAccountTransfer(options: UseAccountTransferOptions) {
  const visible = ref(false)
  const accountTypes = ref<TradeTransferAccountType[]>([])
  const accountTypesLoading = ref(false)
  const availableLoading = ref(false)
  const submitLoading = ref(false)
  const credentialId = ref('')
  const fromType = ref('')
  const toType = ref('')
  const coin = ref(TRADE_DIALOG_QUOTE_SYMBOL)
  const transferSymbol = ref('')
  const amount = ref('')
  const availableRaw = ref('')

  function normalizeTransferAvailable(value?: string | number | null) {
    if (value === void 0 || value === null || value === '')
      return ''

    const valueBn = $b(value)
    if (valueBn.isNaN() || valueBn.lte(0))
      return ''

    return valueBn.decimalPlaces(2, 1).toFixed(2)
  }

  const coinOptions = computed<SelectOption[]>(() => {
    const coins = new Set<string>([TRADE_DIALOG_QUOTE_SYMBOL])
    if (coin.value)
      coins.add(coin.value)

    return [...coins].map(item => ({ label: item, value: item }))
  })

  const fromTypeOptions = computed<SelectOption[]>(() =>
    accountTypes.value.map(item => ({ label: item.name, value: item.code }))
  )

  const toTypeOptions = computed<SelectOption[]>(() =>
    accountTypes.value
      .filter(item => item.code !== fromType.value)
      .map(item => ({ label: item.name, value: item.code }))
  )

  const symbolRequired = computed(() => {
    const fromAccount = accountTypes.value.find(item => item.code === fromType.value)
    const toAccount = accountTypes.value.find(item => item.code === toType.value)
    return Boolean(fromAccount?.symbolRequired || toAccount?.symbolRequired)
  })

  const availableNormalized = computed(() => normalizeTransferAvailable(availableRaw.value))
  const availableDisplay = computed(() => formatTradeNumber(availableNormalized.value))

  const submitDisabled = computed(() => {
    if (submitLoading.value || availableLoading.value || accountTypesLoading.value)
      return true

    if (!fromType.value || !toType.value || fromType.value === toType.value)
      return true

    if (symbolRequired.value && !transferSymbol.value)
      return true

    if (!$b(amount.value).gt(0))
      return true

    if (!$b(availableNormalized.value || 0).gt(0))
      return true

    return false
  })

  function resetFormState() {
    amount.value = ''
    availableRaw.value = ''
    transferSymbol.value = ''
  }

  function resolveDefaultTypes(tradeMode: TradeMode) {
    if (tradeMode === 'contract') {
      fromType.value = DEFAULT_FUTURES_TYPE
      toType.value = DEFAULT_SPOT_TYPE
      return
    }

    fromType.value = DEFAULT_SPOT_TYPE
    toType.value = DEFAULT_FUTURES_TYPE
  }

  function ensureDistinctToType() {
    if (fromType.value === toType.value) {
      const fallback = accountTypes.value.find(item => item.code !== fromType.value)
      toType.value = fallback?.code ?? ''
    }
  }

  async function fetchAccountTypes() {
    accountTypesLoading.value = true
    try {
      accountTypes.value = await api_getTradeTransferAccountTypes()
    } finally {
      accountTypesLoading.value = false
    }
  }

  async function fetchAvailable() {
    if (!credentialId.value || !fromType.value || !coin.value)
      return

    if (symbolRequired.value && !transferSymbol.value) {
      availableRaw.value = ''
      return
    }

    availableLoading.value = true
    try {
      const response = await api_getTradeTransferAvailable({
        credentialId: Number(credentialId.value),
        fromType: fromType.value,
        coin: coin.value,
        symbol: symbolRequired.value ? transferSymbol.value : void 0
      })
      availableRaw.value = response.available ?? ''
    } catch {
      availableRaw.value = ''
    } finally {
      availableLoading.value = false
    }
  }

  function swapAccountTypes() {
    const previousFrom = fromType.value
    fromType.value = toType.value
    toType.value = previousFrom
    ensureDistinctToType()
  }

  function fillMaxAmount() {
    if (!$b(availableNormalized.value || 0).gt(0))
      return

    amount.value = availableNormalized.value
  }

  async function open(openOptions: AccountTransferOpenOptions) {
    resetFormState()
    credentialId.value = openOptions.credentialId
    coin.value = openOptions.coin || TRADE_DIALOG_QUOTE_SYMBOL
    transferSymbol.value = openOptions.symbol || ''
    visible.value = true

    await fetchAccountTypes()
    resolveDefaultTypes(openOptions.tradeMode)
    ensureDistinctToType()
    await fetchAvailable()
  }

  function close() {
    visible.value = false
    resetFormState()
  }

  async function submit() {
    if (submitDisabled.value)
      return

    if ($b(amount.value).gt(availableNormalized.value || 0)) {
      MessagePlugin.error($t('user.tradeDialogTransferAmountExceeded')).then()
      return
    }

    try {
      submitLoading.value = true
      const tradePasswordToken = await options.getTradePasswordToken()
      if (options.getRequiresTradePassword() && !tradePasswordToken)
        return

      await api_submitTradeTransfer({
        credentialId: Number(credentialId.value),
        fromType: fromType.value,
        toType: toType.value,
        coin: coin.value,
        amount: amount.value,
        symbol: symbolRequired.value ? transferSymbol.value : null,
        tradePasswordToken: tradePasswordToken || void 0
      })

      MessagePlugin.success($t('user.tradeDialogTransferSuccess')).then()
      close()
      options.onSuccess()
    } finally {
      submitLoading.value = false
    }
  }

  watch(fromType, () => {
    if (!visible.value)
      return

    ensureDistinctToType()
    void fetchAvailable()
  })

  watch([coin, transferSymbol], () => {
    if (!visible.value)
      return

    void fetchAvailable()
  })

  watch(toType, () => {
    if (!visible.value)
      return

    if (fromType.value === toType.value)
      ensureDistinctToType()
  })

  return {
    visible,
    accountTypesLoading,
    availableLoading,
    submitLoading,
    fromType,
    toType,
    coin,
    transferSymbol,
    amount,
    coinOptions,
    fromTypeOptions,
    toTypeOptions,
    symbolRequired,
    availableDisplay,
    availableRaw,
    submitDisabled,
    swapAccountTypes,
    fillMaxAmount,
    open,
    close,
    submit
  }
}
