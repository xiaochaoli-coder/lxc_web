<script setup lang="ts">
import type { Mode } from '../types'
import { NativeSvgIcon } from '@/components/SvgIcon'
import { getValueClawChatModeIconColor, getValueClawChatModeSvgIcon } from '../config'

interface Props {
  mode: Mode
  size?: number | string
}

withDefaults(defineProps<Props>(), {
  size: 24
})
</script>

<template>
  <NativeSvgIcon
    :icon="getValueClawChatModeSvgIcon(mode)"
    :color="getValueClawChatModeIconColor(mode)"
    :fixed-color="false"
    :size="size"
  />
</template>
