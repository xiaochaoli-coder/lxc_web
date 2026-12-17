<script setup lang="ts">
import type { GlobalConfigProvider } from 'tdesign-vue-next'
import { LocaleType } from '@valulu/enums'
import { useWindowSize } from '@vueuse/core'
import enUSMobileConfig from 'tdesign-mobile-vue/esm/locale/en_US'
import zhCNMobileConfig from 'tdesign-mobile-vue/esm/locale/zh_CN'
import zhTWMobileConfig from 'tdesign-mobile-vue/esm/locale/zh_TW'
import { MessagePlugin } from 'tdesign-vue-next'
import enUSConfig from 'tdesign-vue-next/esm/locale/en_US'
import zhCNConfig from 'tdesign-vue-next/esm/locale/zh_CN'
import zhTWConfig from 'tdesign-vue-next/esm/locale/zh_TW'
import { FadeTransition } from '@/components/Transition'
import { useAuthBroadcastChannel } from '@/hooks/useAuthBroadcastChannel'
import { useInitTheme } from '@/hooks/useInitTheme'
import { useLayout } from '@/hooks/useLayout.ts'
import { usePointStayTaskRunner } from '@/hooks/usePointStayTaskRunner'
import Download from '@/layouts/Download.vue'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'

const appStore = useAppStore()
const userStore = useUserStore()
const {
  data: authBroadcastData,
  close: closeAuthBroadcastChannel
} = useAuthBroadcastChannel()

/** 高于浮窗叠放层（8000+）与 ValueClaw 嵌套弹层（9000） */
const MESSAGE_Z_INDEX = 10001

function extendTDesignGlobalConfig(config: GlobalConfigProvider): GlobalConfigProvider {
  return {
    ...config,
    message: {
      ...config.message,
      zIndex: MESSAGE_Z_INDEX
    }
  }
}

function mergeMessageZIndex(params: string | Record<string, unknown>) {
  if (typeof params === 'string')
    return { content: params, zIndex: MESSAGE_Z_INDEX }
  return {
    ...params,
    zIndex: params.zIndex ?? MESSAGE_Z_INDEX
  }
}

let messagePluginZIndexPatched = false

/** TDesign 1.17 的 MessagePlugin 未合并 ConfigProvider.message.zIndex，此处与全局配置对齐 */
function setupMessagePluginZIndex() {
  if (messagePluginZIndexPatched)
    return
  messagePluginZIndexPatched = true

  const methodNames = ['success', 'error', 'warning', 'info', 'question', 'loading'] as const
  for (const methodName of methodNames) {
    const original = MessagePlugin[methodName].bind(MessagePlugin)
    MessagePlugin[methodName] = (params, duration?, context?) => {
      return original(mergeMessageZIndex(params as string | Record<string, unknown>), duration, context)
    }
  }
}

useInitTheme()
usePointStayTaskRunner()
setupMessagePluginZIndex()

onMounted(() => {
  appStore.fetchIpFeatures().then()
})

watch(
  () => userStore.isLogin,
  isLogin => {
    if (isLogin) {
      appStore.fetchIpFeatures().then()
      return
    }
    appStore.clearIpFeatures()
  }
)

async function refreshAfterAuthLoginBroadcast() {
  await userStore.getUserInfo()
}

function resetAfterAuthLogoutBroadcast() {
  userStore.clearLoginInfo()
}

watch(authBroadcastData, message => {
  if (message?.type === 'login_success') {
    void refreshAfterAuthLoginBroadcast()
    return
  }
  if (message?.type === 'logout_success')
    resetAfterAuthLogoutBroadcast()
})

const globalPCConfig = ref<GlobalConfigProvider>()
const globalMobileConfig = ref()

watchEffect(() => {
  switch (appStore.locale) {
    case LocaleType.ZH_CN:
      globalPCConfig.value = extendTDesignGlobalConfig(zhCNConfig as unknown as GlobalConfigProvider)
      globalMobileConfig.value = zhCNMobileConfig
      break
    case LocaleType.ZH_TW:
      globalPCConfig.value = extendTDesignGlobalConfig(zhTWConfig as unknown as GlobalConfigProvider)
      globalMobileConfig.value = zhTWMobileConfig
      break
    case LocaleType.EN_US:
      globalPCConfig.value = extendTDesignGlobalConfig(enUSConfig as unknown as GlobalConfigProvider)
      globalMobileConfig.value = enUSMobileConfig
      break
    default:
      globalPCConfig.value = extendTDesignGlobalConfig(enUSConfig as unknown as GlobalConfigProvider)
      globalMobileConfig.value = enUSMobileConfig
      break
  }
  // pnpm patch-commit "项目绝对路径\node_modules\.pnpm_patches\tdesign-mobile-vue@1.10.2"
  globalMobileConfig.value.classPrefix = 'tm'
})

const route = useRoute()

watch(
  () => route.path,
  () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  },
  { immediate: true }
)

function onError(e: ErrorEvent) {
  console.error('error', e)
}

function onUnhandledrejection(e: PromiseRejectionEvent) {
  console.error('unhandledrejection', e)
  if (typeof e?.reason?.message === 'string') {
    if (/Failed to fetch dynamically imported module/.test(e.reason.message)) {
      // script hash changed
      location.reload()
    }
  }
}

window.addEventListener('error', onError)
window.addEventListener('unhandledrejection', onUnhandledrejection)

onUnmounted(() => {
  window.removeEventListener('error', onError)
  window.removeEventListener('unhandledrejection', onUnhandledrejection)
  closeAuthBroadcastChannel()
})

const { width } = useWindowSize({
  includeScrollbar: false
})

const { injectionKey } = useLayout()

provide(injectionKey, width)

const isMobile = computed(() => width.value < 600)

const MINIMAL_ROUTE_PATHS = ['/appTvChart', '/valueClaw', '/appCommunity']

const isMinimalRoute = MINIMAL_ROUTE_PATHS.some(path => window.location.href.includes(path))
</script>

<template>
  <t-config-provider :global-config="globalPCConfig">
    <t-m-config-provider :global-config="globalMobileConfig">
      <router-view v-show="!isMobile || isMinimalRoute" :key="appStore.key" v-slot="{ Component }">
        <FadeTransition>
          <component :is="Component" />
        </FadeTransition>
      </router-view>
      <Download v-if="isMobile && !isMinimalRoute" />
    </t-m-config-provider>
  </t-config-provider>
</template>

<style lang="less" scoped></style>
