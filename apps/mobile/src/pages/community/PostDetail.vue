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

const postCode = computed(() => readRouteQuery(route, 'postCode'))

const src = computed(() => {
  if (!postCode.value) return ''
  const type = readRouteQuery(route, 'type') || 'post'
  const query: Record<string, string | undefined> = { type }
  if (readRouteQuery(route, 'scrollToComment') === 'true') {
    query.scrollToComment = 'true'
  }
  return buildCommunityWebUrl(
    `/appCommunity/postDetail/${encodeURIComponent(postCode.value)}`,
    query
  )
})

const { onWebViewLoad, onWebViewMessage } = useCommunityWebBridge(src, () => shellRef.value)
</script>

<template>
  <CommunityWebViewShell
    v-if="src"
    ref="shell"
    :src="src"
    @load="onWebViewLoad"
    @message="onWebViewMessage"
  />
</template>
