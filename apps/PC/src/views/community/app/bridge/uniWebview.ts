declare global {
  interface UniPostMessage {
    postMessage: (payload: { data: Record<string, unknown> }) => void
  }

  const uni: UniPostMessage | undefined
}

const UNI_WEBVIEW_SDK = '/uni/js/uni-web-view.js'
const SDK_READY_TIMEOUT = 3000

let sdkReadyPromise: Promise<boolean> | null = null

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve()
      return
    }

    const script = document.createElement('script')
    script.src = src
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error(`Failed to load ${src}`))
    document.body.appendChild(script)
  })
}

function isUniPostMessageReady() {
  return typeof uni !== 'undefined' && typeof uni.postMessage === 'function'
}

/** 加载 uni.webview.js，供 App web-view 内 H5 调用 uni.postMessage */
export function ensureUniWebviewSdk() {
  if (sdkReadyPromise) return sdkReadyPromise

  sdkReadyPromise = new Promise<boolean>(resolve => {
    if (isUniPostMessageReady()) {
      resolve(true)
      return
    }

    let settled = false
    const finish = (available: boolean) => {
      if (settled) return
      settled = true
      document.removeEventListener('UniAppJSBridgeReady', onReady)
      resolve(available)
    }

    function onReady() {
      finish(isUniPostMessageReady())
    }

    document.addEventListener('UniAppJSBridgeReady', onReady)

    loadScript(UNI_WEBVIEW_SDK)
      .catch(() => finish(false))

    setTimeout(() => finish(isUniPostMessageReady()), SDK_READY_TIMEOUT)
  })

  return sdkReadyPromise
}
