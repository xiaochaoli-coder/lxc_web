<script setup lang="ts">
import type { DropdownOption, TdPopupProps } from 'tdesign-vue-next'
import type { CustomerConversationListItem } from '@/apis/customerChat'
import ScrollView from '@/components/ScrollView'
import { SkeletonParagraph } from '@/components/Skeleton'
import { useAppStore } from '@/stores/app'

interface Props {
  conversations: CustomerConversationListItem[]
  activeConversationId: string
  expanded: boolean
  listLoading: boolean
  /** 宽弹窗：侧栏参与 flex 排布；窄弹窗：侧栏绝对定位叠在主区上（抽屉） */
  presentation: 'inline' | 'drawer'
  /**
   * 会话行「⋯」下拉的 z-index，须高于 {@link useFloatingDialogLayer} 根节点，否则菜单在窗体背后无法点击
   */
  menuZIndex: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  select: [conversationId: string]
  create: []
  rename: [item: CustomerConversationListItem]
  delete: [item: CustomerConversationListItem]
}>()

const appStore = useAppStore()

const dropdownOpenConversationId = ref('')

const conversationRowMenuOptions = computed<DropdownOption[]>(() => [
  { content: $t('aiChatDialog.sidebarMenuRename'), value: 'rename' },
  { content: $t('aiChatDialog.sidebarMenuDelete'), value: 'delete' }
])

function getRowPopupProps(conversationId: string): TdPopupProps {
  return {
    zIndex: props.menuZIndex,
    onVisibleChange: (visible: boolean) => {
      if (visible) {
        dropdownOpenConversationId.value = conversationId
        return
      }
      if (dropdownOpenConversationId.value === conversationId)
        dropdownOpenConversationId.value = ''
    }
  }
}

function formatUpdatedAt(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime()))
    return ''
  return date.toLocaleString(String(appStore.locale), { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}

function handleSelect(id: string) {
  emit('select', id)
}

function handleCreate() {
  emit('create')
}

function onConversationMenuClick(data: DropdownOption, item: CustomerConversationListItem) {
  if (data.value === 'rename') {
    emit('rename', item)
    return
  }
  if (data.value === 'delete')
    emit('delete', item)
}
</script>

<template>
  <div
    class="ai-chat-sidebar"
    :class="{
      'ai-chat-sidebar--drawer': presentation === 'drawer',
      'is-collapsed': !expanded,
    }"
    role="region"
    :aria-label="$t('aiChatDialog.ariaConversationList')"
    :aria-hidden="!expanded"
    :inert="!expanded"
  >
    <div class="sidebar-panel">
      <div class="sidebar-toolbar">
        <span class="sidebar-title">{{ $t('aiChatDialog.sidebarTitle') }}</span>
      </div>
      <div class="sidebar-actions">
        <t-button size="small" theme="primary" variant="outline" block @click="handleCreate">
          {{ $t('aiChatDialog.newChat') }}
        </t-button>
      </div>
      <div class="sidebar-list-wrap">
        <ScrollView class="sidebar-list-scroll">
          <div v-if="listLoading" class="sidebar-skeleton">
            <SkeletonParagraph class="gap-8px" font="text-caption-1" row="4" />
          </div>
          <div v-else-if="!conversations.length" class="sidebar-empty">
            {{ $t('aiChatDialog.emptySessions') }}
          </div>
          <ul v-else class="sidebar-list">
            <li
              v-for="item in conversations"
              :key="item.conversation_id"
              class="sidebar-item"
              :class="{
                'is-active': item.conversation_id === activeConversationId,
                'is-menu-open': dropdownOpenConversationId === item.conversation_id,
              }"
              @click="handleSelect(item.conversation_id)"
            >
              <div class="item-title">
                {{ item.title || $t('aiChatDialog.unnamedConversation') }}
              </div>
              <div class="item-meta-row">
                <span class="item-time">
                  {{ formatUpdatedAt(item.updated_at) }}
                </span>
                <div class="item-actions" @click.stop>
                  <t-dropdown
                    trigger="click"
                    :options="conversationRowMenuOptions"
                    :popup-props="getRowPopupProps(item.conversation_id)"
                    @click="data => onConversationMenuClick(data, item)"
                  >
                    <t-button size="small" theme="default" variant="text" class="item-more-btn" :aria-label="$t('aiChatDialog.ariaMore')">
                      ⋯
                    </t-button>
                  </t-dropdown>
                </div>
              </div>
            </li>
          </ul>
        </ScrollView>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';
@import '@/styles/mixin';

@sidebar-expanded: 200px;

.ai-chat-sidebar {
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.ai-chat-sidebar--drawer {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  z-index: 30;
  width: @sidebar-expanded;
  min-width: @sidebar-expanded;
  flex-shrink: 0;
  background: var(--v-bg-dialog-000);
  border-right: 1px solid var(--v-border-200);
  box-shadow: 4px 0 16px rgba(0, 0, 0, 0.08);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease,
    border-color 0.3s ease;
  transform: translateX(0);

  &.is-collapsed {
    transform: translateX(-100%);
    pointer-events: none;
    box-shadow: none;
    border-right-color: transparent;
  }
}

.ai-chat-sidebar:not(.ai-chat-sidebar--drawer) {
  flex-shrink: 0;
  min-width: 0;
  width: @sidebar-expanded;
  transition:
    width 0.3s ease,
    border-color 0.3s ease;

  &.is-collapsed {
    width: 0;
    border-right-color: transparent;
    border-right-width: 0;
    pointer-events: none;
  }
}

.sidebar-panel {
  box-sizing: border-box;
  width: @sidebar-expanded;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: @sidebar-expanded;
}

.ai-chat-sidebar:not(.ai-chat-sidebar--drawer).is-collapsed .sidebar-panel {
  min-width: 0;
  overflow: hidden;
}

@media (prefers-reduced-motion: reduce) {
  .ai-chat-sidebar--drawer {
    transition-duration: 0.01ms !important;
  }

  .ai-chat-sidebar:not(.ai-chat-sidebar--drawer) {
    transition-duration: 0.01ms !important;
  }
}

.sidebar-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  flex-shrink: 0;
  border-bottom: 1px solid var(--v-border-200);
}

.sidebar-title {
  .text-caption-1b();
  color: var(--v-text-800);
}

.sidebar-actions {
  padding: 8px 12px;
  flex-shrink: 0;
}

.sidebar-list-wrap {
  flex: 1;
  min-height: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: 0 8px 12px;
}

.sidebar-list-scroll {
  flex: 1;
  min-height: 0;
  min-width: 0;
}

.sidebar-skeleton {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px 4px;
}

.sidebar-empty {
  padding: 16px 8px;
  .text-caption-2();
  color: var(--v-text-400);
  text-align: center;
}

.sidebar-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  //gap: 4px;
}

.sidebar-item {
  padding: 8px 12px;
  cursor: pointer;
  border: 1px solid transparent;

  &:hover {
    background: var(--v-bg-100);
  }

  &.is-active {
    background: var(--v-bg-brand-1-light);
    border-color: var(--v-border-brand-1-light);
  }
}

.item-title {
  .text-caption-1();
  color: var(--v-text-800);
  .text-overflow-ellipsis();
}

.item-meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  margin-top: 0;
  max-height: 0;
  opacity: 0;
  overflow: hidden;
  transition:
    max-height 0.22s ease,
    opacity 0.22s ease,
    margin-top 0.22s ease;
}

.item-time {
  flex: 1;
  min-width: 0;
  .text-caption-2();
  color: var(--v-text-400);
  .text-overflow-ellipsis();
}

.item-actions {
  flex-shrink: 0;
  opacity: 0;
  max-height: 0;
  overflow: hidden;
  transition:
    max-height 0.22s ease,
    opacity 0.22s ease;
}

.item-more-btn {
  padding: 0 4px;
  min-width: 24px;
  height: 24px;
  line-height: 1;
  .text-caption-1();
}

.sidebar-item:hover .item-meta-row,
.sidebar-item.is-active .item-meta-row,
.sidebar-item.is-menu-open .item-meta-row {
  margin-top: 4px;
  max-height: 40px;
  opacity: 1;
}

.sidebar-item:hover .item-actions,
.sidebar-item.is-active .item-actions,
.sidebar-item.is-menu-open .item-actions {
  max-height: 40px;
  opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .item-meta-row,
  .item-actions {
    transition-duration: 0.01ms !important;
  }
}
</style>
