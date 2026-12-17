import { createDialog } from '../createDialog'
import VipSelectDialog from './VipSelectDialog.vue'

interface VipSelectOptions {
  productId?: string
  type?: 'vip' | 'openApi' | 'valueClawCredit'
  /** DIY ValueClaw 商品：每件额度 */
  creditCount?: number
  onOpen?: () => void
  onClose?: () => void
}

export function $vipSelectDialog(options: VipSelectOptions = {}) {
  createDialog(VipSelectDialog, {
    productId: options.productId,
    type: options.type || 'vip',
    creditCount: options.creditCount
  }, {
    onOpen: options.onOpen,
    onClose: options.onClose
  })
}

export default $vipSelectDialog
