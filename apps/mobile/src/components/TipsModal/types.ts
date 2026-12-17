export interface TipsModalProps {
  title?: string
  content?: string
  confirmText?: string
  width?: string
  maxHeight?: string
  zIndex?: number
  closeOnClickOverlay?: boolean
}

export interface TipsModalEmits {
  (e: 'confirm'): void
  (e: 'close'): void
}
