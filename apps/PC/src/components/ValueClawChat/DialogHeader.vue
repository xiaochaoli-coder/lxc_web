<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'

interface Props {
  variant?: 'dialog' | 'page'
  showToggle: boolean
  expanded: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'dialog'
})

const emit = defineEmits<{
  headerMousedown: [event: MouseEvent]
  toggleSidebar: []
  openFullscreen: []
  close: []
}>()

const appStore = useAppStore()

function onHeaderMousedown(event: MouseEvent) {
  if (props.variant !== 'dialog')
    return
  emit('headerMousedown', event)
}
</script>

<template>
  <div
    class="dialog-header"
    :class="variant === 'page' && 'dialog-header--page'"
    @mousedown="onHeaderMousedown"
  >
    <div class="header-left">
      <div
        class="sidebar-toggle-slot"
        :class="showToggle && 'sidebar-toggle-slot--open'"
      >
        <button
          type="button"
          class="action-btn sidebar-toggle-btn"
          :tabindex="showToggle ? 0 : -1"
          :aria-hidden="!showToggle"
          :aria-expanded="showToggle ? expanded : undefined"
          :aria-label="expanded ? $t('valueClaw.ariaCollapseSidebar') : $t('valueClaw.ariaExpandSidebar')"
          @mousedown.stop
          @click.stop="emit('toggleSidebar')"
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
          {{ $t('valueClaw.title') }}
        </div>
        <div class="header-subtitle">
          {{ $t('valueClaw.dialogHeaderTitle') }}
        </div>
      </div>
    </div>
    <div v-if="variant === 'dialog'" class="header-actions">
      <div class="action-btn" @click.stop="emit('openFullscreen')">
        <SvgIcon icon="ZoomIn1" size="24" :color="appStore.semanticColor.icon['950']" />
      </div>
      <div class="action-btn" @click.stop="emit('close')">
        <SvgIcon icon="Delete1" size="24" :color="appStore.semanticColor.icon['950']" />
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@/layouts/components/AIChatDialog/styles/chatDialogShell.shared.less';

.dialog-header {
  flex-shrink: 0;

  .header-left {
    flex: 1;
  }

  .sidebar-toggle-btn {
    width: 32px;
    height: 32px;
  }

  .header-info {
    flex: 1;
    min-width: 0;
  }

  .header-subtitle {
    display: block;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--v-text-500);
  }

  .header-actions {
    gap: 8px;
  }

  &--page {
    cursor: default;

    &:active {
      cursor: default;
    }
  }
}
</style>
