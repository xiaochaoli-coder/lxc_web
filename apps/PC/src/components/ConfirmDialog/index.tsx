import type { Icon } from '@valulu/svg-library'
import type { AppContext, DialogInstance } from 'tdesign-vue-next'
import type { ConfirmDialogOptions, ConfirmDialogType } from './types'
import { DialogPlugin } from 'tdesign-vue-next'
import SvgIcon from '@/components/SvgIcon'
import { useAppStoreHook } from '@/stores/app'
import { $t } from '@/utils'

const appStore = useAppStoreHook()

const iconMap: Record<ConfirmDialogType, { icon: Icon, iconColor: string, bgColor: string }> = {
  info: {
    icon: 'InformationCircle',
    iconColor: appStore.semanticColor.icon['brand-1'],
    bgColor: 'var(--v-bg-brand-1-light)'
  },
  warning: {
    icon: 'WarningTriangle',
    iconColor: appStore.semanticColor.state.warning['500'],
    bgColor: 'var(--v-state-warning-50)'
  },
  error: {
    icon: 'WarningCircle',
    iconColor: appStore.semanticColor.state.error['500'],
    bgColor: 'var(--v-state-error-50)'
  },
  success: {
    icon: 'CheckCircle',
    iconColor: appStore.semanticColor.state.success['500'],
    bgColor: 'var(--v-state-success-50)'
  }
}

function DialogBody({ type, title, tipImg, content }: { type: ConfirmDialogType, title?: string, tipImg?: string, content?: string }) {
  return (
    <div class="flex flex-col gap-12px items-center">
      {tipImg && <div><img src={tipImg} alt="" draggable="false" style={{ width: '200px', height: '160px' }} /></div>}
      {!tipImg && <div class="w-40px h-40px flex justify-center items-center" style={{ backgroundColor: iconMap[type].bgColor }}><SvgIcon icon={iconMap[type].icon} fixed-color={false} color={iconMap[type].iconColor} size="24" /></div>}
      <div class="flex flex-col gap-4px items-center">
        {title && <div class="text-body-3b color-text-950">{title}</div>}
        {content && <div class="text-caption-1 color-text-600">{content}</div>}
      </div>
    </div>
  )
}

function ConfirmDialog(options: ConfirmDialogOptions, context?: AppContext): DialogInstance {
  options.confirmBtn = options.confirmBtn === undefined ? $t('common.confirm') : options.confirmBtn
  options.cancelBtn = options.cancelBtn === undefined ? $t('common.cancel') : options.cancelBtn

  if (typeof options.confirmBtn === 'string') {
    options.confirmBtn = {
      content: options.confirmBtn,
      variant: 'base'
    }
  }

  if (typeof options.cancelBtn === 'string') {
    options.cancelBtn = {
      content: options.cancelBtn,
      variant: 'outline'
    }
  }

  return DialogPlugin.confirm({
    header: false,
    closeBtn: false,
    ...options,
    dialogStyle: {
      width: '420px'
    },
    body: () => DialogBody({ type: options.type, title: options.title, tipImg: options.tipImg, content: options.content })
  })
}

export { ConfirmDialog }
