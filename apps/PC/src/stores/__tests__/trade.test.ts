// @vitest-environment jsdom
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { createContractFormState } from '@/views/user/tradeApi/components/TradeDialog/config'
import { useTradeStore } from '../trade'

describe('trade store contract preferences', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('uses value as the default contract amount unit', () => {
    expect(createContractFormState().amountUnit).toBe('value')
  })

  it('stores contract preferences by normalized symbol', () => {
    const tradeStore = useTradeStore()

    tradeStore.setContractAmountUnit(' btcusdt ', 'quantity')
    tradeStore.setContractMarginMode('btcusdt', 'isolated')
    tradeStore.setContractLeverage('BTCUSDT', '20')

    expect(tradeStore.getContractSymbolPreference('BTCUSDT')).toEqual({
      contractAmountUnit: 'quantity',
      marginMode: 'isolated',
      leverage: '20'
    })
  })

  it('keeps different symbol preferences isolated', () => {
    const tradeStore = useTradeStore()

    tradeStore.patchContractSymbolPreference('BTCUSDT', {
      contractAmountUnit: 'quantity',
      marginMode: 'isolated',
      leverage: '20'
    })
    tradeStore.patchContractSymbolPreference('ETHUSDT', {
      contractAmountUnit: 'cost',
      marginMode: 'cross',
      leverage: '5'
    })

    expect(tradeStore.getContractSymbolPreference('BTCUSDT')).toEqual({
      contractAmountUnit: 'quantity',
      marginMode: 'isolated',
      leverage: '20'
    })
    expect(tradeStore.getContractSymbolPreference('ETHUSDT')).toEqual({
      contractAmountUnit: 'cost',
      marginMode: 'cross',
      leverage: '5'
    })
  })

  it('ignores empty symbols and invalid preference values', () => {
    const tradeStore = useTradeStore()

    tradeStore.patchContractSymbolPreference('', {
      contractAmountUnit: 'quantity',
      marginMode: 'isolated',
      leverage: '20'
    })
    tradeStore.contractSymbolPreferences = {
      BTCUSDT: {
        contractAmountUnit: 'invalid' as any,
        marginMode: 'invalid' as any,
        leverage: 'abc'
      }
    }

    expect(tradeStore.getContractSymbolPreference('')).toBeNull()
    expect(tradeStore.getContractSymbolPreference('BTCUSDT')).toBeNull()
  })
})
