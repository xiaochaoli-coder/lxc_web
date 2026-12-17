import type { GoogleButtonConfig, GoogleInitConfig } from './types'
import { ref } from 'vue'

const GOOGLE_CLIENT_ID = '823803066875-rgpnlngq7hdgrtkfq3tchhe3e6apd4u9.apps.googleusercontent.com'
let sdkLoadPromise: Promise<boolean> | null = null
let sdkInitialized = false
const loading = ref(true)
const available = ref(false)

export function useGoogleSDK() {
  async function loadSDK(locale: string = 'en'): Promise<boolean> {
    if (available.value && window.google) {
      return Promise.resolve(true)
    }

    if (sdkLoadPromise) {
      return sdkLoadPromise
    }

    sdkLoadPromise = new Promise<boolean>(resolve => {
      const script = document.createElement('script')
      script.src = `https://accounts.google.com/gsi/client?hl=${locale}`
      script.async = true
      script.defer = true

      script.onload = () => {
        loading.value = false
        available.value = true
        console.log('Google SDK 加载成功')
        resolve(true)
      }

      script.onerror = error => {
        loading.value = false
        available.value = false
        console.error('Google SDK 加载失败:', error)
        resolve(false)
      }

      document.head.appendChild(script)
    })

    return sdkLoadPromise
  }

  function initializeGoogleSDK(config: GoogleInitConfig): void {
    if (!available.value || !window.google) {
      console.warn('Google SDK 不可用，无法初始化')
      return
    }

    // console.log('google: ', window.google.accounts)

    try {
      window.google.accounts.id.initialize({
        ...config,
        client_id: config.client_id || GOOGLE_CLIENT_ID
      })
      sdkInitialized = true
    } catch (error) {
      console.error('Google SDK 初始化失败:', error)
    }
  }

  function renderGoogleButton(parent: HTMLElement, options: GoogleButtonConfig): void {
    if (!available.value || !window.google || !sdkInitialized) {
      console.warn('Google SDK 未就绪，无法渲染按钮')
      return
    }

    try {
      window.google.accounts.id.renderButton(parent, options)
      // console.log('Google 按钮渲染成功')
    } catch (error) {
      console.error('渲染 Google 按钮失败:', error)
    }
  }

  function promptGoogleLogin(): void {
    if (!available.value || !window.google || !sdkInitialized) {
      console.warn('Google SDK 未就绪，无法触发登录')
      return
    }

    try {
      window.google.accounts.id.prompt()
      // console.log('Google 登录触发成功')
    } catch (error) {
      console.error('触发 Google 登录失败:', error)
    }
  }

  function cancelGoogleLogin(): void {
    if (window.google?.accounts?.id) {
      window.google.accounts.id.cancel()
    }
  }

  return {
    loading,
    available,
    loadSDK,
    initializeGoogleSDK,
    renderGoogleButton,
    promptGoogleLogin,
    cancelGoogleLogin
  }
}
