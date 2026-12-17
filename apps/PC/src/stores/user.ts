import type { UserInfo } from '@valulu/api/account'
import type { LoginRequest } from '@valulu/api/authority'
import { api_getAccount } from '@valulu/api/account'
import { api_login } from '@valulu/api/authority'
import { PUBLIC_KEY } from '@valulu/config'
import { LoginTypeEnum, StorageKeyType, UserRole } from '@valulu/enums'
import JSEncrypt from 'jsencrypt'
import { defineStore } from 'pinia'
import { useAuthBroadcastChannel } from '@/hooks/useAuthBroadcastChannel'
import { useForcePrompt } from '@/hooks/useForcePrompt'
import { router } from '@/plugins/router'
import { analytics } from '@/utils/analytics'
import { VLocalStorage } from '@/utils/storage'
import { useTVStore } from './tv'

const crypt = new JSEncrypt()
crypt.setPublicKey(PUBLIC_KEY)

/** 随机 id：优先 getRandomValues（比 randomUUID 支持面更广） */
function randomIdHex(byteCount: number) {
  const cryptoObj = globalThis.crypto
  if (cryptoObj?.getRandomValues) {
    const bytes = new Uint8Array(byteCount)
    cryptoObj.getRandomValues(bytes)
    return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')
  }
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 11)}`
}

export const useUserStore = defineStore('user', () => {
  const userInfo = ref<UserInfo | undefined>()
  const { postLoginSuccess, postLogoutSuccess } = useAuthBroadcastChannel()

  const isLogin = computed(() => !!userInfo.value?.id)

  const userRole = computed(() => {
    if (isLogin.value) return userInfo.value!.userRole
    else return UserRole.ANONYMOUS
  })

  const { open: ForcePromptOpen } = useForcePrompt()

  function genUUid() {
    if (VLocalStorage.get(StorageKeyType.USER_UUID)) return
    const id = `user-${randomIdHex(16)}`
    VLocalStorage.set(StorageKeyType.USER_UUID, id)
  }

  const utmSource = ref<string>('')

  function setUtmSource(source: string) {
    utmSource.value = source
  }

  function clearUtmSource() {
    utmSource.value = ''
  }

  async function getUserInfo() {
    const accountInfo = await api_getAccount()
    if (!accountInfo.id) {
      userInfo.value = undefined
      // 生成一个uuid缓存
      genUUid()
    } else {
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
        login_type: userInfo.value.loginSession.accountType // 登录方式
      })
      // analytics.userSet({
      //   nickname: userInfo.value.username, // 昵称
      //   device_id: thinkingdata.getDeviceId(), // 设备ID
      //   // invite_members: 0, // 累计邀请人数
      //   is_bind_exchange_platform: false, // 是否绑定交易所
      //   bind_email_account: userInfo.value.email, // 绑定邮箱账号
      //   bind_address: userInfo.value.mateMaskAddress, // 绑定地址
      //   // is_vip: userInfo.value.memberVo?.type !== '58', // 是否vip
      //   is_alert_push_enabled: userInfo.value.userAccountConfig.warnPushSwitch, // 是否开启预警推送
      //   is_alert_popup_enabled: userInfo.value.userAccountConfig.warnWindowSwitch, // 是否开启预警弹窗
      //   is_alert_sound_granted: userInfo.value.userAccountConfig.warnVoiceSwitch, // 是否开启预警铃声
      //   permission_type: userInfo.value.permissionType, // 权限类型
      //   permission_expired: userInfo.value.permissionExpired, // 权限到期时间
      //   type: userInfo.value.type // 权益类型
      // })
      analytics.userSetOnce({
        // register_type: getRegisterType(), // 注册方式
        // invite_code: userInfo.value.inviteCode, // 邀请码
        // be_invite_code: userInfo.value.parentInviteCode, // 被邀请码
        first_login_time: Date.now(), // 首次登录时间
        utm_source: utmSource.value
      })
      // 处理邀请码弹窗
      // if (accountInfo.updateInviteCodeStatus) {
      //   $inviteCode()
      //   return
      // }
      // 用户协议
      if (accountInfo.noAgreeIds && accountInfo.noAgreeIds.length > 0) {
        ForcePromptOpen()
      }
    }
    // 用户权限变化，更新相关默认值
    const { updateUserRole } = useTVStore()
    updateUserRole()
  }

  async function localLogin({ account_token, refresh_token }: { account_token: string, refresh_token: string }) {
    VLocalStorage.set(StorageKeyType.ACCOUNT_TOKEN, account_token)
    VLocalStorage.set(StorageKeyType.REFRESH_TOKEN, refresh_token)
    await getUserInfo()
    postLoginSuccess()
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
    VLocalStorage.set(StorageKeyType.TICKET, null)
    VLocalStorage.set(StorageKeyType.ACCOUNT_TOKEN, null)
    VLocalStorage.set(StorageKeyType.REFRESH_TOKEN, null)
  }

  async function logout() {
    analytics.userSet({
      last_login_time: Date.now() // 末次登录时间
    })
    analytics.track('logout')
    clearLoginInfo()
    postLogoutSuccess()
    router.push('/')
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
    utmSource,
    setUtmSource,
    clearUtmSource,
    isLogin,
    userRole,
    genUUid,
    updateUserRole
  }
})
