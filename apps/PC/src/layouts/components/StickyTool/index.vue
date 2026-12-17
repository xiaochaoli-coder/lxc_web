<script setup lang="ts">
import type { FloatingToolItem } from './config'
import type { OpenTradeOptions, OpenValueClawOptions } from './floatingToolService'
import { useTutorial } from '@/layouts/components/Tutorial'
import { checkLogin } from '@/utils'
import { analytics } from '@/utils/analytics'
import { useFloatingToolItems } from './config'
import ServiceDialogs from './ServiceDialogs.vue'
import ToolLauncher from './ToolLauncher.vue'

const router = useRouter()
const { openTutorial } = useTutorial()
const dialogHostRef = useTemplateRef<InstanceType<typeof ServiceDialogs>>('dialogHost')
const launcherRef = useTemplateRef<InstanceType<typeof ToolLauncher>>('launcher')
const items = useFloatingToolItems()

function track(item: FloatingToolItem) {
  analytics.track('help_click', { click_type: item.analyticsKey })
}

function handleSelect(item: FloatingToolItem) {
  track(item)
  if (item.id === 'valueClaw') {
    if (!checkLogin())
      return
    dialogHostRef.value?.openValueClaw()
  } else if (item.id === 'marketAnalysis') {
    if (!checkLogin())
      return
    dialogHostRef.value?.openMarketAnalysis()
  } else if (item.id === 'ai') {
    if (!checkLogin())
      return
    dialogHostRef.value?.openAiAssistant()
  } else if (item.id === 'points') {
    if (!checkLogin())
      return
    launcherRef.value?.openPointsQuickAccess()
  } else if (item.id === 'guide') {
    openTutorial()
  } else if (item.id === 'app') {
    router.push({ path: '/appDownload' })
  } else if (item.id === 'rebate') {
    if (!checkLogin())
      return
    router.push({ path: '/user/invite' })
  }
}

defineExpose({
  openAiAssistant: () => dialogHostRef.value?.openAiAssistant(),
  openValueClaw: (options?: OpenValueClawOptions) => dialogHostRef.value?.openValueClaw(options),
  openMarketAnalysis: () => dialogHostRef.value?.openMarketAnalysis(),
  openTrade: (options?: OpenTradeOptions) => dialogHostRef.value?.openTrade(options)
})
</script>

<template>
  <ServiceDialogs ref="dialogHost" />
  <ToolLauncher ref="launcher" :items="items" @select="handleSelect" />
</template>
