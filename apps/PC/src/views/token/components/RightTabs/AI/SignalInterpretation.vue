<script setup lang="ts">
import { ValueClawAnalyseType } from '@valulu/api/valueClaw'
import * as InjectionKeys from '../../../injectionKeys'
import InterpretationChatPanel from './InterpretationChatPanel.vue'

const coinInfo = inject(InjectionKeys.coinInfo)
const vsTokenId = computed(() => coinInfo?.value?.keyword)

const panelRef = useTemplateRef<{
  refreshIfStale: (options?: { notifyIfFresh?: boolean }) => boolean
  ensureLoaded: () => boolean
}>('panel')

defineExpose({
  refreshIfStale: (options?: { notifyIfFresh?: boolean }) =>
    panelRef.value?.refreshIfStale(options) ?? false,
  ensureLoaded: () => panelRef.value?.ensureLoaded() ?? false
})
</script>

<template>
  <InterpretationChatPanel
    ref="panel"
    :analyse-type="ValueClawAnalyseType.INTERPRETATION"
    :vs-token-id="vsTokenId"
  />
</template>
