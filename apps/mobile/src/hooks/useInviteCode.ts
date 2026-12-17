import { api_update } from '@valulu/api/account'
import { api_updateInviteCodeStatus } from '@valulu/api/authority'
import { useWotDialog } from '@/hooks/useWotMessage'
import { router } from '@/plugins/router'
import { useUserStoreHook } from '@/stores/user'
import { $t } from '@/utils'

export function useInviteCode() {
  const userStore = useUserStoreHook()
  const message = useWotDialog()
  const inviteCode = ref('')

  function inputInviteCode() {
    message
      .prompt({
        title: $t('login.enterInviteCode'),
        inputPattern: /^[a-z0-9]+$/i,
        cancelButtonText: $t('common.skipApp')
      })
      .then(resp => {
        inviteCode.value = resp.value as string
        updateInviteCode()
      })
      .catch(() => {
        updateInviteCodeStatus()
      })
  }

  async function updateInviteCode() {
    api_update({ parentInviteCode: inviteCode.value })
      .then(async () => {
        await userStore.getUserInfo()
        router.push('/pages/home/index')
      })
      .catch(() => {
        if (userStore.userInfo?.type === 1) {
          userStore.clearLoginInfo()
        }
      })
  }

  async function updateInviteCodeStatus() {
    api_updateInviteCodeStatus()
      .then(async () => {
        await userStore.getUserInfo()
        router.push('/pages/home/index')
      })
      .catch(() => {
        if (userStore.userInfo?.type === 1) {
          userStore.clearLoginInfo()
        }
      })
  }

  return {
    inviteCode,
    updateInviteCode,
    inputInviteCode
  }
}
