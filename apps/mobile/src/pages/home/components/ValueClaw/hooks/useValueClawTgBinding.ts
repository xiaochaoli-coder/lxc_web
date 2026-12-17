import type { ValueClawTgBinding } from '@valulu/api/valueClaw'
import {
  api_valueClawTgAuthLink,
  api_valueClawTgBinding,
  api_valueClawTgUnbind
} from '@valulu/api/valueClaw'
import { useWotToast } from '@/hooks/useWotMessage'
import { $t, openUrl } from '@/utils'

export function useValueClawTgBinding() {
  const binding = ref<ValueClawTgBinding | null>(null)
  const bindingLoading = ref(false)
  const authLinkLoading = ref(false)
  const unbindLoading = ref(false)
  const toast = useWotToast()

  const tgBound = computed(() => binding.value?.bound === true)

  async function loadBinding() {
    bindingLoading.value = true
    try {
      binding.value = await api_valueClawTgBinding()
    } catch {
      toast.error({
        msg: $t('valueClaw.tgBindingLoadFailed'),
        duration: 2000,
        direction: 'vertical'
      })
      binding.value = null
    } finally {
      bindingLoading.value = false
    }
  }

  async function openTelegramBindLink(): Promise<boolean> {
    authLinkLoading.value = true
    try {
      const authUrl = (await api_valueClawTgAuthLink()).trim()
      if (!authUrl) {
        toast.warning({
          msg: $t('valueClaw.tgAuthLinkMissing'),
          duration: 2000,
          direction: 'vertical'
        })
        return false
      }
      openUrl(authUrl)
      return true
    } catch {
      return false
    } finally {
      authLinkLoading.value = false
    }
  }

  async function performUnbind(): Promise<boolean> {
    unbindLoading.value = true
    try {
      await api_valueClawTgUnbind()
      await loadBinding()
      toast.success({
        msg: $t('valueClaw.tgUnbindSuccess'),
        duration: 2000,
        direction: 'vertical'
      })
      return true
    } catch {
      toast.error({
        msg: $t('valueClaw.tgUnbindFailed'),
        duration: 2000,
        direction: 'vertical'
      })
      return false
    } finally {
      unbindLoading.value = false
    }
  }

  return {
    binding,
    bindingLoading,
    authLinkLoading,
    unbindLoading,
    tgBound,
    loadBinding,
    openTelegramBindLink,
    performUnbind
  }
}
