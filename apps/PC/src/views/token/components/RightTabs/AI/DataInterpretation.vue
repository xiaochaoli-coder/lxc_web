<script setup lang="ts">
import type { StorageValueType } from '@valulu/enums'
import { ValueClawAnalyseType } from '@valulu/api/valueClaw'
import { StorageKeyType } from '@valulu/enums'
import { useLocalStorage } from '@vueuse/core'
import * as InjectionKeys from '../../../injectionKeys'
import InterpretationChatPanel from './InterpretationChatPanel.vue'

const coinInfo = inject(InjectionKeys.coinInfo)
const vsTokenId = computed(() => coinInfo?.value?.keyword)

const resolution = useLocalStorage<StorageValueType[StorageKeyType.TV_RESOLUTION]>(
  StorageKeyType.TV_RESOLUTION,
  '1'
)

const resolutionMap = {
  '1S': '1s',
  '30S': '30s',
  '1': '1m',
  '3': '3m',
  '5': '5m',
  '15': '15m',
  '30': '30m',
  '60': '1h',
  '120': '2h',
  '240': '4h',
  '480': '8h',
  '720': '12h',
  '1D': '1d',
  '3D': '3d',
  '1W': '1w',
  '1M': '1_m'
} as const

const klineBucket = computed(
  () => resolutionMap[resolution.value as keyof typeof resolutionMap] ?? '1h'
)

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
    :analyse-type="ValueClawAnalyseType.TOKEN_ANALYSIS"
    :vs-token-id="vsTokenId"
    :kline-bucket="klineBucket"
  />
</template>
