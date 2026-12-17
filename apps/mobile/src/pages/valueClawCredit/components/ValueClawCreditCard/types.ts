import type { ValueClawCreditProduct } from '@valulu/api/order'

export interface ValueClawCreditCardProps {
  product: ValueClawCreditProduct
  active?: boolean
  popular?: boolean
}
