import type { App } from 'vue'
import { useAppStore } from '@/stores/app.ts'
import VIPMaskTip from './VIPMaskTip.vue'

export interface VIPMaskOption {
  position?: Partial<CSSStyleDeclaration> | null
  opacity?: 24 | 64
}

export function useVIPMask(selectors: string, option: Ref<VIPMaskOption>) {
  let maskDom: HTMLDivElement
  let app: App | null = null
  let containerDom: HTMLElement | null = null

  const router = useRouter()

  function resetVIPMask() {
    if (!containerDom) return
    app?.unmount()
    maskDom?.remove()
    if (!option.value.position) return
    maskDom = document.createElement('div')
    Object.assign(maskDom.style, {
      position: 'absolute',
      background: `var(--v-mask-${option.value.opacity || 24})`,
      backdropFilter: 'blur(10px)',
      zIndex: '40',
      ...option.value.position
    } as Partial<CSSStyleDeclaration>)
    app = createApp(VIPMaskTip, {
      onToLogin() {
        router.push({
          name: 'Login'
        })
      },
      onToVIP() {
        router.push({
          name: 'VIP'
        })
      }
    })
    app.mount(maskDom)
    containerDom.appendChild(maskDom)
  }

  const appStore = useAppStore()

  watch([option, () => appStore.isDark, () => appStore.locale], () => {
    resetVIPMask()
  }, { deep: true })

  const observer = new MutationObserver(entries => {
    for (const entity of entries) {
      for (const removedNode of entity.removedNodes) {
        if (removedNode === maskDom) {
          resetVIPMask()
          return
        }
      }
      if (entity.target === maskDom) {
        resetVIPMask()
      }
    }
  })

  onMounted(() => {
    containerDom = document.querySelector(selectors) as HTMLElement

    containerDom.style.position = 'relative'
    containerDom.style.transform = 'translateZ(0)' // IOS position: absolute; 定位异常

    resetVIPMask()

    observer.observe(containerDom, {
      childList: true,
      subtree: true,
      attributes: true
    })
  })

  onUnmounted(() => {
    observer.disconnect()
  })
}
