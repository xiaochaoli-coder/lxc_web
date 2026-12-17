<script setup lang="ts">
import type { CommunityWebViewHost } from '@/pages/community/hooks/useCommunityWebBridge'
import CommunityWebViewShell from '@/pages/community/components/CommunityWebViewShell.vue'
import { useCommunityWebBridge } from '@/pages/community/hooks/useCommunityWebBridge'
import { buildCommunityWebUrl } from '@/pages/community/utils/buildCommunityWebUrl'

definePage({
  layout: false
})

const shellRef = useTemplateRef<CommunityWebViewHost>('shell')
const src = computed(() => buildCommunityWebUrl('/appCommunity/postFeedback'))
const { onWebViewLoad, onWebViewMessage } = useCommunityWebBridge(src, () => shellRef.value)
</script>

<template>
  <CommunityWebViewShell
    ref="shell"
    :src="src"
    @load="onWebViewLoad"
    @message="onWebViewMessage"
  />
</template>
