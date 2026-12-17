import type { ProviderDetail } from './types'
import { ref } from 'vue'

const providerDetails: ProviderDetail[] = []
let activeProvider: any = null
let currentAccounts: string[] = []

export function useWalletSDK() {
  const loading = ref(false)
  const available = ref(false)

  function addProviderDetail(newProviderDetail: ProviderDetail): void {
    if (existsProviderDetail(newProviderDetail)) {
      console.warn('Provider already exists')
      return
    }
    providerDetails.push(newProviderDetail)
  }

  function existsProviderDetail(newProviderDetail: ProviderDetail): boolean {
    const existingProvider = providerDetails.find(
      providerDetail => providerDetail.info && newProviderDetail.info && providerDetail.info.uuid === newProviderDetail.info.uuid
    )
    return !!existingProvider
  }

  function setActiveProviderDetail(providerDetail: ProviderDetail): any {
    if (!providerDetail || providerDetail.info.uuid === '') {
      return null
    }
    activeProvider = providerDetail.provider
    return activeProvider
  }

  function setActiveProviderDetailByName(name: string): any {
    const existingProvider = providerDetails.find(providerDetail => providerDetail.info.name === name)

    if (existingProvider) {
      return setActiveProviderDetail(existingProvider)
    }
    return null
  }

  // function setActiveProviderDetailWindowEthereum(): void {
  //   if (!window.ethereum) {
  //     console.warn('window.ethereum is not available')
  //     available.value = false
  //     return
  //   }

  //   const providerDetail: ProviderDetail = {
  //     info: {
  //       uuid: '',
  //       name: 'window.ethereum',
  //       icon: ''
  //     },
  //     provider: window.ethereum
  //   }

  //   setActiveProviderDetail(providerDetail)
  //   available.value = true
  // }

  function detectEip6963(): void {
    window.addEventListener('eip6963:announceProvider', event => {
      const customEvent = event as CustomEvent<ProviderDetail>
      if (customEvent.detail.info.uuid) {
        addProviderDetail(customEvent.detail)
      }
    })

    window.dispatchEvent(new Event('eip6963:requestProvider'))
  }

  async function requestAccounts(provider: any): Promise<string[]> {
    try {
      const newAccounts = await provider.request({
        method: 'eth_requestAccounts'
      })
      currentAccounts = newAccounts
      return newAccounts
    } catch (error: any) {
      console.error('Request accounts error:', error)
      throw error
    }
  }

  async function personalSign(message: string): Promise<string> {
    try {
      if (!activeProvider) {
        throw new Error('No active provider')
      }

      const from = currentAccounts[0]
      if (!from) {
        throw new Error('No account available')
      }

      const msg = `0x${Array.from(new TextEncoder().encode(message))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('')}`

      const sign = await activeProvider.request({
        method: 'personal_sign',
        params: [msg, from, 'Example password']
      })

      return sign
    } catch (error: any) {
      console.error('Personal sign error:', error)
      throw error
    }
  }

  async function connectWallet(providerName: string): Promise<string[]> {
    loading.value = true
    try {
      const provider = setActiveProviderDetailByName(providerName)

      if (!provider) {
        throw new Error(`${providerName} wallet not found`)
      }

      const accounts = await requestAccounts(provider)
      return accounts
    } catch (error) {
      console.error('Connect wallet error:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  function initialize(): void {
    // setActiveProviderDetailWindowEthereum()
    detectEip6963()
    // console.log('providerDetails', providerDetails)

    if (providerDetails.length > 0) {
      setActiveProviderDetail(providerDetails[0])
      available.value = true
    }
  }

  function getProvider(): any {
    return activeProvider
  }

  function getAccounts(): string[] {
    return currentAccounts
  }

  return {
    loading,
    available,
    initialize,
    connectWallet,
    requestAccounts,
    personalSign,
    getProvider,
    getAccounts
  }
}
