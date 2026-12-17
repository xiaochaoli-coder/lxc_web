<script setup lang="ts">
import type { CustomerConversationListItem } from '@/apis/customerChat'
import { DialogPlugin, MessagePlugin } from 'tdesign-vue-next'
import SvgIcon from '@/components/SvgIcon'
import { FadeTransition } from '@/components/Transition'
import { useChatStream } from '@/hooks/useChatStream.ts'
import {
  createDialogRootRef,
  FLOATING_DIALOG_LAYER_KEYS,
  getFloatingDialogDefaultAnchor,
  notifyFloatingDialogClosed,
  resolveFloatingOpenPosition,
  useFloatingDialogLayer,
  useFloatingDialogRootSync
} from '@/hooks/useFloatingDialogLayer'
import { useAppStore } from '@/stores/app'
import AIChatConversationSidebar from './AIChatConversationSidebar.vue'
import AIChatDialogResizeHandles from './AIChatDialogResizeHandles.vue'
import AIChatMessagePanel from './AIChatMessagePanel.vue'
import AIChatRenameDialog from './AIChatRenameDialog.vue'
import {
  AI_CHAT_CONVERSATION_TITLE_MAX,
  AI_CHAT_SIDEBAR_BREAKPOINT_WIDTH,
  AI_CHAT_USER_QUESTION_MAX_LENGTH
} from './config.ts'
import { useChatPanel } from './useChatPanel'
import { useCustomerChatSession } from './useCustomerChatSession'
import { useDialogLayout } from './useDialogLayout'

const emit = defineEmits<{ load: [] }>()

const appStore = useAppStore()
const { stream, stop, status: streamStatus } = useChatStream()

const {
  chatSessionId,
  sessionTokenCache,
  conversationList,
  activeConversationId,
  conversationToken,
  chatInitializing,
  chatReady,
  conversationListLoading,
  bootstrapChatSession,
  resumeChatSession,
  selectConversation,
  returnToLanding,
  createNewConversation,
  deleteConversation,
  updateConversationTitle,
  clearActiveConversationHistory
} = useCustomerChatSession({ stopStream: stop })

const {
  dialogStyle,
  pos,
  size,
  isDragging,
  isResizing,
  bindDialogRoot,
  applyRootZIndex,
  onHeaderMousedown,
  onResizeMousedown
} = useDialogLayout()

const floatingLayer = useFloatingDialogLayer(FLOATING_DIALOG_LAYER_KEYS.AI_CUSTOMER_CHAT)
const { activateFloatingLayer, syncRootZIndex } = useFloatingDialogRootSync(
  floatingLayer,
  applyRootZIndex
)
const onDialogRootRef = createDialogRootRef(bindDialogRoot, syncRootZIndex)
const floatingZIndex = floatingLayer.zIndex

/** 侧栏 t-dropdown 挂载在 body，须高于浮窗 stacking，否则会看似「点了没反应」 */
const sidebarMenuZIndex = computed(() => floatingZIndex.value + 100)

const visible = ref(false)
const minimized = ref(false)
/** 窄布局下是否展开会话抽屉；默认收起，宽布局下由 watch 强制展开 */
const sidebarExpanded = ref(false)

const showLanding = computed(() => !conversationToken.value)

/** 起始页大号输入：发送后先新建对话再发首条消息 */
const landingInputText = ref('')
const landingComposeBusy = ref(false)

const landingPresetQuestionList = computed(() =>
  [0, 1, 2].map(index => $t(`aiChatDialog.presetQuestion${index}`))
)

const landingInputDisabled = computed(
  () =>
    !chatSessionId.value
    || !sessionTokenCache.value
    || conversationListLoading.value
    || landingComposeBusy.value
    || streamStatus.value === 'streaming'
)

const landingSendDisabled = computed(
  () => landingInputDisabled.value || !landingInputText.value.trim()
)

const renameVisible = ref(false)
const renameTarget = ref<CustomerConversationListItem | null>(null)
const renameTitleInput = ref('')

/** 宽屏：文档流侧栏常显；窄屏为覆盖层抽屉 */
const isWideSidebarLayout = computed(
  () => size.width >= AI_CHAT_SIDEBAR_BREAKPOINT_WIDTH
)

/** 窄→宽且抽屉已展开：保留窄层叠在上方直至动画结束，再瞬时移除（与宽轨对齐无抖动） */
const n2wHandoffKeepNarrow = ref(false)

let n2wHandoffTimer: ReturnType<typeof setTimeout> | undefined

/** 宽轨占位（文档流挤压主区）：仅由是否宽布局决定，全程不透明、仅宽度 + 内层 translate */
const wideSidebarRailOpen = computed(() => isWideSidebarLayout.value)

/** 窄屏或 handoff 期间挂载窄层（绝对定位覆盖主区） */
const showNarrowOverlayShell = computed(
  () => !isWideSidebarLayout.value || n2wHandoffKeepNarrow.value
)

/** header 会话按钮：仅窄布局或 handoff 中显示；宽布局恒隐藏 */
const showHeaderNarrowSidebarToggle = computed(
  () => !isWideSidebarLayout.value || n2wHandoffKeepNarrow.value
)

/** header 图标/aria：宽布局视为列表常显；窄布局跟抽屉 */
const sidebarHeaderListExpanded = computed(() =>
  isWideSidebarLayout.value ? true : sidebarExpanded.value
)

function collapseConversationSidebar() {
  if (isWideSidebarLayout.value && !n2wHandoffKeepNarrow.value)
    return
  if (n2wHandoffKeepNarrow.value)
    return
  sidebarExpanded.value = false
}

function toggleNarrowSidebar() {
  if (isWideSidebarLayout.value && !n2wHandoffKeepNarrow.value)
    return
  sidebarExpanded.value = !sidebarExpanded.value
}

function prefersReducedMotion() {
  return typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

const N2W_HANDOFF_MS = 300

watch(isWideSidebarLayout, (wide, wasWide) => {
  if (n2wHandoffTimer !== undefined) {
    clearTimeout(n2wHandoffTimer)
    n2wHandoffTimer = undefined
  }

  if (wide && wasWide !== true) {
    if (sidebarExpanded.value) {
      n2wHandoffKeepNarrow.value = true
      const ms = prefersReducedMotion() ? 0 : N2W_HANDOFF_MS
      n2wHandoffTimer = setTimeout(() => {
        n2wHandoffTimer = undefined
        n2wHandoffKeepNarrow.value = false
        sidebarExpanded.value = false
      }, ms)
    } else {
      n2wHandoffKeepNarrow.value = false
      sidebarExpanded.value = false
    }
    return
  }

  if (!wide && wasWide === true) {
    n2wHandoffKeepNarrow.value = false
    sidebarExpanded.value = false
  }
}, { immediate: true })

onUnmounted(() => {
  if (n2wHandoffTimer !== undefined)
    clearTimeout(n2wHandoffTimer)
})
/** 由 `AIChatMessagePanel` 在 post flush 上报，保证与服务端回填历史的 DOM 时机一致 */
const messagesAreaScrollRoot = shallowRef<HTMLDivElement | null>(null)

function onBindMessagesArea(el: HTMLDivElement | null) {
  messagesAreaScrollRoot.value = el
}

const {
  inputText,
  messages,
  recommendedQuestions,
  recommendLoading,
  showStandaloneApiRecommendations,
  showRecommendRow,
  chatInputDisabled,
  sendRecommendQuestion,
  sendMessage,
  handleSend,
  scrollToBottom,
  scrollMessagesAreaToBottomReliable,
  applySessionResult,
  resetMessagesEmpty
} = useChatPanel({
  messagesContainerRef: messagesAreaScrollRoot,
  conversationToken,
  chatReady,
  chatInitializing,
  stream,
  streamStatus
})

watch(landingInputText, value => {
  if (value.length > AI_CHAT_USER_QUESTION_MAX_LENGTH)
    landingInputText.value = value.slice(0, AI_CHAT_USER_QUESTION_MAX_LENGTH)
})

watch(visible, value => {
  if (value)
    activateFloatingLayer()
})

async function open() {
  visible.value = true
  minimized.value = false
  await nextTick()
  const nextPos = resolveFloatingOpenPosition(FLOATING_DIALOG_LAYER_KEYS.AI_CUSTOMER_CHAT, {
    width: size.width,
    height: size.height,
    getCenter: () => getFloatingDialogDefaultAnchor(size.width, size.height)
  })
  pos.x = nextPos.x
  pos.y = nextPos.y
  landingInputText.value = ''

  if (conversationToken.value) {
    await resumeChatSession()
    await scrollMessagesAreaToBottomReliable()
    return
  }

  resetMessagesEmpty()
  await bootstrapChatSession()
  await scrollMessagesAreaToBottomReliable()
}

async function handleLandingSend() {
  if (landingSendDisabled.value)
    return
  const text = landingInputText.value.trim()
  if (!text)
    return
  landingComposeBusy.value = true
  try {
    const result = await createNewConversation(text)
    if (!result)
      return
    applySessionResult(result)
    landingInputText.value = ''
    collapseConversationSidebar()
    await nextTick()
    await sendMessage(text)
  } finally {
    landingComposeBusy.value = false
  }
}

async function handleLandingPresetSelect(question: string) {
  const text = question.trim()
  if (!text || landingInputDisabled.value)
    return
  landingComposeBusy.value = true
  try {
    const result = await createNewConversation(text)
    if (!result)
      return
    applySessionResult(result)
    landingInputText.value = ''
    collapseConversationSidebar()
    await nextTick()
    await sendMessage(text)
  } finally {
    landingComposeBusy.value = false
  }
}

async function onSidebarSelect(conversationId: string) {
  collapseConversationSidebar()
  const result = await selectConversation(conversationId)
  applySessionResult(result)
}

function onSidebarCreate() {
  collapseConversationSidebar()
  returnToLanding()
  resetMessagesEmpty()
  landingInputText.value = ''
}

function onSidebarRename(item: CustomerConversationListItem) {
  renameTarget.value = item
  renameTitleInput.value = item.title ?? ''
  renameVisible.value = true
}

function closeRenameDialog() {
  renameVisible.value = false
  renameTarget.value = null
  renameTitleInput.value = ''
}

async function handleRenameConfirm() {
  const item = renameTarget.value
  if (!item)
    return
  const title = renameTitleInput.value.trim()
  if (title.length < 1 || title.length > AI_CHAT_CONVERSATION_TITLE_MAX) {
    MessagePlugin.warning({
      content: $t('aiChatDialog.titleLengthInvalid', { max: AI_CHAT_CONVERSATION_TITLE_MAX })
    }).then()
    return
  }
  const ok = await updateConversationTitle(item.conversation_id, title)
  if (ok)
    closeRenameDialog()
}

function onSidebarDelete(item: CustomerConversationListItem) {
  const wasActive = item.conversation_id === activeConversationId.value
  const dialog = DialogPlugin.confirm({
    header: $t('aiChatDialog.dialogTip'),
    body: $t('aiChatDialog.dialogDeleteBody'),
    confirmBtn: $t('aiChatDialog.confirm'),
    cancelBtn: $t('aiChatDialog.cancel'),
    onConfirm: async () => {
      const ok = await deleteConversation(item.conversation_id)
      dialog.destroy()
      if (ok && wasActive) {
        resetMessagesEmpty()
        collapseConversationSidebar()
      }
    }
  })
}

function confirmClearHistory() {
  const dialog = DialogPlugin.confirm({
    header: $t('aiChatDialog.dialogTip'),
    body: $t('aiChatDialog.dialogClearBody'),
    confirmBtn: $t('aiChatDialog.confirm'),
    cancelBtn: $t('aiChatDialog.cancel'),
    onConfirm: async () => {
      const ok = await clearActiveConversationHistory()
      dialog.destroy()
      if (!ok)
        return
      applySessionResult({ kind: 'empty' })
    }
  })
}

function close() {
  if (n2wHandoffTimer !== undefined) {
    clearTimeout(n2wHandoffTimer)
    n2wHandoffTimer = undefined
  }
  n2wHandoffKeepNarrow.value = false
  stop()
  collapseConversationSidebar()
  visible.value = false
  notifyFloatingDialogClosed(FLOATING_DIALOG_LAYER_KEYS.AI_CUSTOMER_CHAT)
}

/** 与侧栏「AI」入口配合：打开时必须走 open() 才会拉取 /api/customer/v1 建连，不能仅用 useToggle 切 visible */
function toggleVisible() {
  if (visible.value) {
    close()
  } else {
    void open()
  }
}

onMounted(() => {
  emit('load')
})

defineExpose({ open, close, toggleVisible })
</script>

<template>
  <FadeTransition>
    <div
      v-if="visible"
      :ref="onDialogRootRef"
      class="ai-chat-dialog"
      :class="{ 'is-dragging': isDragging, 'is-resizing': isResizing }"
      :style="dialogStyle"
      @mousedown.capture="activateFloatingLayer"
    >
      <AIChatDialogResizeHandles @resize-mousedown="onResizeMousedown" />

      <div class="dialog-header" @mousedown="onHeaderMousedown">
        <div class="header-left">
          <div
            class="sidebar-toggle-slot"
            :class="showHeaderNarrowSidebarToggle && 'sidebar-toggle-slot--open'"
          >
            <button
              type="button"
              class="action-btn sidebar-toggle-btn"
              :tabindex="showHeaderNarrowSidebarToggle ? 0 : -1"
              :aria-hidden="!showHeaderNarrowSidebarToggle"
              :aria-expanded="showHeaderNarrowSidebarToggle ? sidebarHeaderListExpanded : undefined"
              :aria-label="sidebarHeaderListExpanded ? $t('aiChatDialog.ariaCollapseSidebar') : $t('aiChatDialog.ariaExpandSidebar')"
              @click="toggleNarrowSidebar"
            >
              <SvgIcon
                icon="TableStack2"
                size="32"
                :color="appStore.semanticColor.icon['brand-1']"
              />
            </button>
          </div>
          <div class="header-info">
            <div class="header-title">
              {{ $t('aiChatDialog.headerTitle') }}
            </div>
            <div class="header-subtitle">
              <template v-if="conversationListLoading">
                {{ $t('aiChatDialog.loadingConversationList') }}
              </template>
              <template v-else-if="chatInitializing">
                {{ $t('aiChatDialog.loadingChat') }}
              </template>
              <template v-else>
                {{ $t('aiChatDialog.tagline') }}
              </template>
            </div>
          </div>
        </div>
        <div class="header-actions">
          <div class="action-btn" @click="close">
            <SvgIcon icon="Delete1" size="24" :color="appStore.semanticColor.icon['950']" />
          </div>
        </div>
      </div>

      <FadeTransition>
        <div v-show="!minimized" class="dialog-body">
          <div class="dialog-body-inner">
            <div
              class="wide-sidebar-rail"
              :class="wideSidebarRailOpen && 'wide-sidebar-rail--open'"
            >
              <div class="wide-sidebar-rail-inner">
                <AIChatConversationSidebar
                  :conversations="conversationList"
                  :active-conversation-id="activeConversationId"
                  :expanded="true"
                  :list-loading="conversationListLoading"
                  :menu-z-index="sidebarMenuZIndex"
                  presentation="inline"
                  @select="onSidebarSelect"
                  @create="onSidebarCreate"
                  @rename="onSidebarRename"
                  @delete="onSidebarDelete"
                />
              </div>
            </div>

            <AIChatMessagePanel
              v-model:landing-input-text="landingInputText"
              v-model:input-text="inputText"
              :show-landing="showLanding"
              :landing-input-disabled="landingInputDisabled"
              :landing-send-disabled="landingSendDisabled"
              :landing-preset-questions="landingPresetQuestionList"
              :messages="messages"
              :recommend-loading="recommendLoading"
              :recommended-questions="recommendedQuestions"
              :show-standalone-api-recommendations="showStandaloneApiRecommendations"
              :show-recommend-row="showRecommendRow"
              :chat-input-disabled="chatInputDisabled"
              @landing-send="handleLandingSend"
              @landing-preset-select="handleLandingPresetSelect"
              @send="handleSend"
              @select-recommend="sendRecommendQuestion"
              @bind-messages-area="onBindMessagesArea"
            />

            <div
              v-if="showNarrowOverlayShell"
              key="narrow-drawer-layer"
              class="narrow-drawer-layer"
            >
              <Transition name="sidebar-drawer-backdrop">
                <div
                  v-if="sidebarExpanded || n2wHandoffKeepNarrow"
                  class="sidebar-drawer-backdrop"
                  :class="n2wHandoffKeepNarrow && 'sidebar-drawer-backdrop--fade-out'"
                  aria-hidden="true"
                  @click="collapseConversationSidebar"
                />
              </Transition>
              <AIChatConversationSidebar
                :conversations="conversationList"
                :active-conversation-id="activeConversationId"
                :expanded="sidebarExpanded"
                :list-loading="conversationListLoading"
                :menu-z-index="sidebarMenuZIndex"
                presentation="drawer"
                @select="onSidebarSelect"
                @create="onSidebarCreate"
                @rename="onSidebarRename"
                @delete="onSidebarDelete"
              />
            </div>
          </div>
        </div>
      </FadeTransition>
    </div>
  </FadeTransition>

  <AIChatRenameDialog
    v-model:visible="renameVisible"
    v-model:title="renameTitleInput"
    @confirm="handleRenameConfirm"
    @close="closeRenameDialog"
  />
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';
@import '@/styles/mixin';

.ai-chat-dialog {
  position: fixed;
  background: var(--v-bg-dialog-000);
  border: 1px solid var(--v-border-200);
  box-shadow: var(--td-shadow-1);
  display: flex;
  flex-direction: column;
  overflow: visible;

  &.is-dragging {
    user-select: none;
    * {
      pointer-events: none;
    }
  }

  &.is-resizing {
    user-select: none;
    * {
      pointer-events: none;
    }
  }
}

.dialog-header {
  background: var(--v-bg-brand-1-light);
  border-bottom: 1px solid var(--v-border-brand-1-light);
  padding: 8px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  cursor: grab;

  &:active {
    cursor: grabbing;
  }

  .header-left {
    display: flex;
    align-items: center;
    min-width: 0;
    pointer-events: none;
  }

  /** 宽窄切换时侧栏按钮：左移收起并释放占位，避免 v-if 硬切 */
  .sidebar-toggle-slot {
    display: flex;
    align-items: center;
    flex-shrink: 0;
    max-width: 0;
    min-width: 0;
    margin-right: 0;
    opacity: 0;
    overflow: hidden;
    transform: translateX(-12px);
    pointer-events: none;
    transition:
      max-width 0.28s ease,
      opacity 0.22s ease,
      transform 0.28s ease,
      margin-right 0.28s ease;

    &--open {
      max-width: 48px;
      margin-right: 16px;
      opacity: 1;
      transform: translateX(0);
      pointer-events: auto;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .sidebar-toggle-slot {
      transition-duration: 0.01ms !important;
    }
  }

  .sidebar-toggle-btn {
    flex-shrink: 0;
    pointer-events: inherit;
  }

  .header-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .header-title {
    .text-body-3b();
    color: var(--v-text-brand-1);
  }

  .header-subtitle {
    .text-caption-2();
    color: var(--v-text-600);
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 4px;
    pointer-events: auto;
  }

  .action-btn {
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    border: none;
    padding: 0;
    background: transparent;
    font: inherit;
    color: inherit;
  }
}

.dialog-body {
  display: flex;
  flex-direction: column;
  height: var(--body-height);
  overflow: hidden;
}

.dialog-body-inner {
  position: relative;
  display: flex;
  flex: 1;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.narrow-drawer-layer {
  position: absolute;
  inset: 0;
  z-index: 40;
  pointer-events: none;

  > * {
    pointer-events: auto;
  }
}

@sidebar-backdrop-ms: 0.3s;
@sidebar-backdrop-ease: ease;

.sidebar-drawer-backdrop {
  position: absolute;
  inset: 0;
  z-index: 24;
  background: var(--td-mask-active, rgba(0, 0, 0, 0.45));
  opacity: 1;
  transition: opacity @sidebar-backdrop-ms @sidebar-backdrop-ease;

  &--fade-out {
    opacity: 0;
    pointer-events: none;
  }
}

.sidebar-drawer-backdrop-enter-active,
.sidebar-drawer-backdrop-leave-active {
  transition: opacity @sidebar-backdrop-ms @sidebar-backdrop-ease;
}

.sidebar-drawer-backdrop-enter-from,
.sidebar-drawer-backdrop-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .sidebar-drawer-backdrop {
    transition-duration: 0.01ms !important;
  }

  .sidebar-drawer-backdrop-enter-active,
  .sidebar-drawer-backdrop-leave-active {
    transition-duration: 0.01ms !important;
  }
}

.wide-sidebar-rail {
  flex-shrink: 0;
  box-sizing: border-box;
  width: 0;
  min-width: 0;
  max-width: 0;
  overflow: hidden;
  align-self: stretch;
  display: flex;
  flex-direction: column;
  transition:
    width 0.3s ease,
    min-width 0.3s ease,
    max-width 0.3s ease;
  pointer-events: none;

  &--open {
    width: 200px;
    min-width: 200px;
    max-width: 200px;
    pointer-events: auto;
  }
}

.wide-sidebar-rail-inner {
  box-sizing: border-box;
  width: 200px;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  transform: translateX(-100%);
  transition: transform 0.3s ease;
  border-right: 1px solid var(--v-border-200);
}

.wide-sidebar-rail--open .wide-sidebar-rail-inner {
  transform: translateX(0);
}

@media (prefers-reduced-motion: reduce) {
  .wide-sidebar-rail {
    transition-duration: 0.01ms !important;
  }

  .wide-sidebar-rail-inner {
    transition-duration: 0.01ms !important;
  }
}
</style>
