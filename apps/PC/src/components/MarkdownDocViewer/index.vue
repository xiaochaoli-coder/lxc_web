<script setup lang="ts">
import type { Component } from 'vue'
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import Copy from '@/components/Copy'
import ScrollView from '@/components/ScrollView'
import { useAppStore } from '@/stores/app'

interface Props {
  /** Map of locale to markdown Vue component */
  modules: Record<string, Component>
}

const props = defineProps<Props>()

const { locale } = useI18n()
const appStore = useAppStore()

const mdContainerRef = useTemplateRef<HTMLDivElement>('mdContainer')

const docComponent = computed(() => {
  const key = locale.value as keyof typeof props.modules
  const comp = props.modules[key]
  return comp ?? props.modules['en-US'] ?? Object.values(props.modules)[0]
})

interface CodeBlock {
  el: HTMLPreElement
  text: string
}

const codeBlocks = ref<CodeBlock[]>([])

function collectCodeBlocks() {
  const container = mdContainerRef.value
  if (!container)
    return

  const blocks: CodeBlock[] = []

  container.querySelectorAll('pre').forEach(pre => {
    pre.style.position = 'relative'
    const text = pre.querySelector('code')?.textContent ?? ''
    blocks.push({ el: pre, text })
  })

  codeBlocks.value = blocks
}

onMounted(() => nextTick(collectCodeBlocks))
watch(docComponent, () => {
  codeBlocks.value = []
  nextTick(collectCodeBlocks)
})
</script>

<template>
  <ScrollView class="markdown-doc-viewer-page h-full">
    <div ref="mdContainer" class="markdown-doc-viewer-md markdown-body">
      <component :is="docComponent" />
    </div>
    <Teleport v-for="(block, idx) in codeBlocks" :key="idx" :to="block.el">
      <div class="md-copy-btn">
        <Copy :content="block.text" :color="appStore.semanticColor.icon['400']" />
      </div>
    </Teleport>
  </ScrollView>
</template>

<style scoped lang="less">
.markdown-doc-viewer-page {
  min-height: 100%;
}
</style>

<style lang="less">
@import './markdown-content.less';
</style>
