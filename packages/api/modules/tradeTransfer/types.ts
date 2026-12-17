export interface TradeTransferAccountType {
  code: string
  name: string
  symbolRequired: boolean
}

export interface TradeTransferAvailableResult {
  available: string
}

export interface TradeTransferAvailableParams {
  credentialId: number
  fromType: string
  coin: string
  symbol?: string
}

export interface TradeTransferSubmitParams {
  credentialId: number
  fromType: string
  toType: string
  coin: string
  amount: string
  symbol?: string | null
  tradePasswordToken?: string
}

export interface TradeTransferSubmitResult {
  transferId: string
  clientOid: string
}
