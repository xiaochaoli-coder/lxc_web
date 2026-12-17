import type { ExchangeCoinInfo } from '@valulu/api/track'

export const coinInfo = Symbol('coinInfo') as InjectionKey<Ref<ExchangeCoinInfo>>
