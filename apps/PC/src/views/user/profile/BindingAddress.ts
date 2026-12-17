import { api_bindMateMask } from '@valulu/api/account'
import { api_walletNonce } from '@valulu/api/authority'
import { MessagePlugin } from 'tdesign-vue-next'
import { useWalletSDK } from '@/components/WalletSignIn/useWalletSDK'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'

const { loading: sdkLoading, available: isAvailable, initialize, connectWallet, personalSign } = useWalletSDK()

export async function bindingWalletAddress(walletName: string = 'MetaMask') {
  initialize()

  try {
    const accounts = await connectWallet(walletName)
    const account = accounts[0]
    const res = await api_walletNonce(account)
    const sign = await personalSign(res)

    await api_bindMateMask({ signature: sign, address: account })

    const userStore = useUserStore()
    await userStore.getUserInfo()
  } catch (error: any) {
    console.error(error)
    if (error.code === -32002) {
      MessagePlugin.info($t('login.metaMaskInstalledText'))
    } else if (error.code !== 4001) { // 4001 用户手动关闭
      MessagePlugin.error(error.message)
    }
  }
}
