/**
 * 适配 iOS / 部分 Android（如三星）软键盘：布局视口（100vh）不随键盘缩小，footer 被挡住。
 *
 * 注意：不能把整页改成跟随 visualViewport 的 height/fixed——
 * App 栈底社区首页会收到 webview 键盘导致的 windowHeight 变化；
 * 再主动压缩 H5 视口会加重该问题，返回后 z-paging 滚动位置与滚动能力会坏掉。
 *
 * 这里只读键盘遮挡高度，用 padding-bottom 把 footer 顶到键盘上方，根节点仍保持 100vh。
 */
const KEYBOARD_THRESHOLD_PX = 100

export function useAppVisualViewportLayout() {
  const keyboardInsetPx = ref(0)

  function sync() {
    const visualViewport = window.visualViewport
    if (!visualViewport) {
      keyboardInsetPx.value = 0
      return
    }
    // 布局视口底部到可视视口底部的距离 = 键盘（等）遮挡高度
    const inset = Math.max(
      0,
      window.innerHeight - visualViewport.height - visualViewport.offsetTop
    )
    keyboardInsetPx.value = Math.round(inset)
  }

  onMounted(() => {
    sync()
    window.visualViewport?.addEventListener('resize', sync)
    window.visualViewport?.addEventListener('scroll', sync)
    window.addEventListener('resize', sync)
  })

  onUnmounted(() => {
    window.visualViewport?.removeEventListener('resize', sync)
    window.visualViewport?.removeEventListener('scroll', sync)
    window.removeEventListener('resize', sync)
  })

  const isKeyboardOpen = computed(() => keyboardInsetPx.value > KEYBOARD_THRESHOLD_PX)

  return {
    keyboardInsetPx,
    isKeyboardOpen
  }
}
