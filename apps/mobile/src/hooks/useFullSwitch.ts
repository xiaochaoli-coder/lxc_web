import { isApp } from '@/utils/platform'

type ScreenOrientation = 'portrait-primary' | 'landscape-primary'

function lockScreenOrientation(orientation: ScreenOrientation) {
  if (!isApp) return

  // #ifdef APP-PLUS
  plus.screen.lockOrientation(orientation)
  // #endif
}

export function useFullSwitch() {
  const isFullscreen = ref(false)
  const safeAreaInsetsInfo = ref({ top: 0, bottom: 0 })

  function syncSafeAreaInsets() {
    const { safeAreaInsets } = uni.getWindowInfo()
    safeAreaInsetsInfo.value = safeAreaInsets
  }

  function syncLandscape(size?: { windowWidth: number, windowHeight: number }) {
    const { windowWidth, windowHeight } = size ?? uni.getSystemInfoSync()
    isFullscreen.value = windowWidth > windowHeight
    if (isFullscreen.value) {
      syncSafeAreaInsets()
    }
  }

  function onWindowResize(res: any) {
    syncLandscape(res.size)
  }

  function handleFullSwitch() {
    if (isFullscreen.value) {
      lockScreenOrientation('portrait-primary')
    } else {
      lockScreenOrientation('landscape-primary')
    }
  }

  watch(isFullscreen, value => {
    if (value) {
      syncSafeAreaInsets()
    }
  })

  const safeAreaTop = computed(() => {
    return isFullscreen.value ? safeAreaInsetsInfo.value.top : 0
  })

  onMounted(() => {
    syncLandscape()
    uni.onWindowResize(onWindowResize)
  })

  onUnmounted(() => {
    uni.offWindowResize(onWindowResize)
  })

  onBackPress(() => {
    lockScreenOrientation('portrait-primary')
    return false
  })

  onHide(() => {
    lockScreenOrientation('portrait-primary')
  })

  return {
    isFullscreen,
    handleFullSwitch,
    safeAreaTop
  }
}
