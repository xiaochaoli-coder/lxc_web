<script setup lang="ts">
import type { CommunityWebViewHost } from '@/pages/community/hooks/useCommunityWebBridge'
import CommunityWebViewShell from '@/pages/community/components/CommunityWebViewShell.vue'
import { useCommunityWebBridge } from '@/pages/community/hooks/useCommunityWebBridge'
import { buildCommunityWebUrl } from '@/pages/community/utils/buildCommunityWebUrl'
import { readRouteQuery } from '@/pages/community/utils/readRouteQuery'

definePage({
  layout: false
})

const route = useRoute()
const shellRef = useTemplateRef<CommunityWebViewHost>('shell')

const src = computed(() => {
  const query: Record<string, string | undefined> = {}
  const mode = readRouteQuery(route, 'mode')
  const postCode = readRouteQuery(route, 'postCode')
  if (mode && postCode) {
    query.data = `${mode}-${postCode}`
  } else {
    const data = readRouteQuery(route, 'data')
    if (data) {
      query.data = data
    }
  }
  return buildCommunityWebUrl('/appCommunity/postTextImgEdit', query)
})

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
