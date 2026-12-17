import type { Dialog } from '@wot-ui/ui/components/wd-dialog/types'

const dialogInstanceList: Dialog[] = []

function removeInstance<T>(list: T[], instance: T) {
  const index = list.indexOf(instance)
  if (index >= 0)
    list.splice(index, 1)
}

export function useVipInitWotMessage(selector?: string) {
  const dialog = useDialog(selector)
  dialogInstanceList.push(dialog)

  onBeforeUnmount(() => {
    removeInstance(dialogInstanceList, dialog)
  })
}

export function useVipDialogHook(selector?: string) {
  return dialogInstanceList[dialogInstanceList.length - 1]
}

/** @deprecated use useVipDialogHook */
export const useVipMessageHook = useVipDialogHook
