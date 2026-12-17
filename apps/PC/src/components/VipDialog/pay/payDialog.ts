import { createDialog } from '../createDialog'
import PayDialog from './PayDialog.vue'

interface PayOptions {
  orderCode: string
  payType?: string
  jumpCheck?: boolean
  onOpen?: () => void
  onClose?: () => void
}

export function $payDialog(options: PayOptions) {
  createDialog(PayDialog, { orderCode: options.orderCode, payType: options.payType, jumpCheck: options.jumpCheck }, {
    onOpen: options.onOpen,
    onClose: options.onClose
  })
}

export default $payDialog
