<script setup lang="ts">
import type { ValueClawChatOpenOptions } from '@/components/ValueClawChat'
import { FadeTransition } from '@/components/Transition'
import ValueClawChat, { VALUE_CLAW_CHAT_PAGE_PATH } from '@/components/ValueClawChat'
import AIChatDialogResizeHandles from '@/layouts/components/AIChatDialog/AIChatDialogResizeHandles.vue'
import { router } from '@/plugins/router'

import { useDialogShell } from './useDialogShell'

const emit = defineEmits<{ load: [] }>()

const valueClawChatRef = useTemplateRef<InstanceType<typeof ValueClawChat>>('valueClawChat')
const pendingOpenOptions = ref<ValueClawChatOpenOptions | undefined>()

const {
  visible,
  isDragging,
  isResizing,
  dialogStyle,
  onDialogRootRef,
  onHeaderMousedown,
  onResizeMousedown,
  activateFloatingLayer,
  open,
  close,
  toggleVisible,
  sidebarExpanded,
  n2wHandoffKeepNarrow,
  wideSidebarRailOpen,
  showNarrowOverlayShell,
  showHeaderToggle,
  headerExpanded,
  collapseSidebar,
  toggleSidebar
} = useDialogShell()

watch(visible, async value => {
  await nextTick()
  if (value) {
    const options = pendingOpenOptions.value
    pendingOpenOptions.value = undefined
    await valueClawChatRef.value?.onOpen(options)
  } else {
    valueClawChatRef.value?.onClose()
  }
})

async function openWithOptions(options?: ValueClawChatOpenOptions) {
  if (visible.value) {
    await valueClawChatRef.value?.onOpen(options)
    return
  }
  pendingOpenOptions.value = options
  await open()
}

function toggleVisibleWithOptions(options?: ValueClawChatOpenOptions) {
  if (visible.value) {
    close()
    return
  }
  void openWithOptions(options)
}

function openFullscreenPage() {
  const url = router.resolve(VALUE_CLAW_CHAT_PAGE_PATH).href
  window.open(url, '_blank', 'noopener,noreferrer')
}

onMounted(() => {
  emit('load')
})

defineExpose({ open: openWithOptions, close, toggleVisible: toggleVisibleWithOptions })
</script>

<template>
  <FadeTransition>
    <div
      v-if="visible"
      :ref="onDialogRootRef"
      class="ai-chat-dialog vc-value-claw-chat"
      :class="{ 'is-dragging': isDragging, 'is-resizing': isResizing }"
      :style="dialogStyle"
      @mousedown.capture="activateFloatingLayer"
    >
      <AIChatDialogResizeHandles @resize-mousedown="onResizeMousedown" />

      <ValueClawChat
        ref="valueClawChat"
        presentation="dialog"
        :show-header-toggle="showHeaderToggle"
        :header-expanded="headerExpanded"
        :wide-sidebar-rail-open="wideSidebarRailOpen"
        :show-narrow-overlay-shell="showNarrowOverlayShell"
        :sidebar-expanded="sidebarExpanded"
        :n2w-handoff-keep-narrow="n2wHandoffKeepNarrow"
        @header-mousedown="onHeaderMousedown"
        @toggle-sidebar="toggleSidebar"
        @open-fullscreen="openFullscreenPage"
        @close="close"
        @collapse-sidebar="collapseSidebar"
      />
    </div>
  </FadeTransition>
</template>

<style scoped lang="less">
@import '@/layouts/components/AIChatDialog/styles/chatDialogShell.shared.less';
</style>
