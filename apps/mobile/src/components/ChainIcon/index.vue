<script setup lang="ts">
import type { Icon } from '@valulu/svg-library'

defineProps<{
  chainName: string
  size?: string | number
}>()

const chainIconMap: Record<string, string> = {
  BTC: 'Btc',
  ETH: 'Eth',
  TRX: 'Tron',
  TRON: 'Tron',
  BSC: 'Bsc',
  KCC: 'Kcc',
  Polygon: 'Polygon',
  Dogecoin: 'Dogecoin',
  Litecoin: 'Litecoin',
  BitcoinCash: 'BitcoinCash',
  Dash: 'Dash',
  Arbitrum: 'Arbitrum',
  Optimism: 'Optimism',
  Base: 'Base',
  Avalanche: 'Avalanche',
  Blast: 'Blast',
  zkSync: 'ZkSync',
  Scroll: 'Scroll',
  Fantom: 'Fantom',
  Linea: 'Linea',
  Core: 'Core',
  Manta: 'Manta',
  SOL: 'Sol'
}
</script>

<template>
  <v-svg-icon :icon="`ChainIcons-${chainIconMap[chainName]}` as Icon" :size="size" />
</template>

<style scoped lang="scss"></style>
