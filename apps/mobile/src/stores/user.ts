import type { UserInfo } from '@valulu/api/account'
import type { LoginRequest } from '@valulu/api/authority'
import { api_getAccount } from '@valulu/api/account'
import { api_login } from '@valulu/api/authority'
import { PUBLIC_KEY } from '@valulu/config'
import { LoginTypeEnum, StorageKeyType, UserRole } from '@valulu/enums'
import { defineStore } from 'pinia'
import UNIEncrypt from 'uni-encrypt'
import { useInviteCode } from '@/hooks/useInviteCode'
import { store } from '@/plugins/pinia'
import { analytics } from '@/utils/analytics'
import { VUniStorage } from '@/utils/storage'

const crypt = new UNIEncrypt()
crypt.setPublicKey(PUBLIC_KEY)

export const useUserStore = defineStore('user', () => {
  const userInfo = ref<UserInfo | undefined>()

  const isLogin = computed(() => !!userInfo.value?.id)

  const userRole = computed(() => {
    if (isLogin.value) return userInfo.value!.userRole
    else return UserRole.ANONYMOUS
  })

  const getAccountLoading = ref(false)

  /** @returns 会话是否仍有效（接口失败或账号失效时为 false，下线提示由请求层统一处理） */
  async function getUserInfo(): Promise<boolean> {
    getAccountLoading.value = true
    try {
      const accountInfo = await api_getAccount()

      if (!accountInfo.id) {
        userInfo.value = undefined
        return false
      }

      userInfo.value = accountInfo
      if (!userInfo.value.userAccountConfig) {
        userInfo.value.userAccountConfig = {
          warnPushSwitch: true,
          warnWindowSwitch: true,
          warnVoiceSwitch: true,
          warnVoiceType: 1,
          warnVoiceSize: 50
        }
      }
      analytics.track('login', {
        login_type: accountInfo.loginSession.accountType // 登录方式
      })
      analytics.userSetOnce({
        invite_code: userInfo.value.inviteCode, // 邀请码
        first_login_time: Date.now() // 首次登录时间
      })
      // 处理邀请码弹窗
      if (accountInfo.updateInviteCodeStatus) {
        const { inputInviteCode } = useInviteCode()
        inputInviteCode()
      }
      return true
    } catch (err) {
      console.error(err)
      return false
    } finally {
      getAccountLoading.value = false
    }
  }

  async function localLogin({ account_token, refresh_token }: { account_token: string, refresh_token: string }) {
    VUniStorage.set(StorageKeyType.ACCOUNT_TOKEN, account_token)
    VUniStorage.set(StorageKeyType.REFRESH_TOKEN, refresh_token)
    await getUserInfo()
  }

  async function login(data: LoginRequest) {
    const res = await api_login({
      ...data,
      code: data.loginTypeEnum === LoginTypeEnum.PASSWORD ? `$$##==${crypt.encrypt(data.code)}` : data.code
    })
    await localLogin(res)
  }

  function clearLoginInfo() {
    userInfo.value = undefined
    VUniStorage.set(StorageKeyType.TICKET, null)
    VUniStorage.set(StorageKeyType.ACCOUNT_TOKEN, null)
    VUniStorage.set(StorageKeyType.REFRESH_TOKEN, null)
  }

  async function logout() {
    clearLoginInfo()
    // router.push('/pages/index/index')
  }

  const inviteCode = ref<string>('')

  function setInviteCode(code: string) {
    inviteCode.value = code
  }

  function updateUserRole(role: UserRole) {
    if (!isLogin.value) return UserRole.ANONYMOUS
    userInfo.value!.userRole = role
    return role
  }

  return {
    userInfo: userInfo as unknown as typeof userInfo.value,
    getUserInfo,
    login,
    logout,
    localLogin,
    clearLoginInfo,
    inviteCode,
    setInviteCode,
    isLogin,
    userRole,
    getAccountLoading,
    updateUserRole
  }
})

export function useUserStoreHook() {
  return useUserStore(store)
}
