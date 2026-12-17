<script setup lang="ts">
import type { Mode } from '../types'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { getValueClawChatModeSvgIcon } from '../chatConfig'

interface Props {
  mode: Mode
  size?: number
}

const props = withDefaults(defineProps<Props>(), {
  size: 56
})

const appStore = useAppStore()

const iconColor = computed(() => {
  if (props.mode === 'strategy')
    return appStore.semanticColor.state.warning['500']
  if (props.mode === 'job')
    return appStore.semanticColor.state['brand-3']['500']
  return appStore.semanticColor.state.success['500']
})
</script>

<template>
  <SvgIcon
    :icon="getValueClawChatModeSvgIcon(props.mode)"
    :size="props.size"
    :color="iconColor"
    :fixed-color="false"
  />
</template>
