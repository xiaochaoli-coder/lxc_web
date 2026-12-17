import type { DialogOptions } from 'tdesign-vue-next'

export type ConfirmDialogType = 'info' | 'error' | 'warning' | 'success'

export interface ConfirmDialogOptions extends DialogOptions {
  type: ConfirmDialogType
  title?: string
  content?: string
  tipImg?: string
}
