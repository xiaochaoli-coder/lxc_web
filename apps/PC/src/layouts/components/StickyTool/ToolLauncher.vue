<script setup lang="ts">
import type { FloatingToolItem } from './config'
import { useElementHover, useEventListener, useFocusWithin } from '@vueuse/core'
import stickyToolImage from '@/assets/images/common/stickyTool.png'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import PointsQuickAccessPopup from '@/views/user/points/quickAccess/PointsQuickAccessPopup.vue'
import { floatingToolLayoutConfig } from './config'
import { getColumnOrderedItems, getHiddenFloatingToolItems, getMoreMenuPlacement } from './moreMenuLayout'
import RadialAction from './RadialAction.vue'
import SocialLinksPopup from './SocialLinksPopup.vue'
import { useFloatingDock } from './useFloatingDock'
import { getFloatingToolVisibleCount, useRadialMenuLayout } from './useRadialMenuLayout'

interface Props {
  items: FloatingToolItem[]
}

const props = defineProps<Props>()
const emit = defineEmits<{
  select: [item: FloatingToolItem]
}>()

const appStore = useAppStore()
const dockRef = useTemplateRef<HTMLElement>('dock')
const { x, y, isDragging, wasDragged, viewportWidth, viewportHeight } = useFloatingDock(dockRef)
const allItemsRef = computed(() => props.items)
const allLayout = useRadialMenuLayout(dockRef, allItemsRef)
const hovered = useElementHover(dockRef, { delayLeave: 280 })
const { focused } = useFocusWithin(dockRef)
const pointsPopupRef = useTemplateRef<InstanceType<typeof PointsQuickAccessPopup>>('pointsPopup')
const actionHovered = ref(false)
const popupPanelType = ref<'more' | 'social' | null>(null)
const popupActionHovered = ref(false)
const popupPanelHovered = ref(false)
let popupCloseTimer: ReturnType<typeof setTimeout> | undefined

const moreItem = computed<FloatingToolItem>(() => ({
  id: 'more',
  title: $t('layout.floatingToolMore'),
  analyticsKey: 0,
  icon: 'Add1'
}))

const expanded = computed(() => (
  (hovered.value || focused.value || actionHovered.value || Boolean(popupPanelType.value))
  && !isDragging.value
))
const visibleCount = computed(() => getFloatingToolVisibleCount(allLayout.mode.value, props.items.length))
const visibleItems = computed(() => props.items.slice(0, visibleCount.value))
const hiddenItems = computed(() => getHiddenFloatingToolItems(props.items, visibleCount.value))
const moreMenuItems = computed(() => getColumnOrderedItems(hiddenItems.value))
const needsMore = computed(() => hiddenItems.value.length > 0)
const displayItems = computed(() => {
  if (!needsMore.value)
    return visibleItems.value

  return [
    ...visibleItems.value,
    moreItem.value
  ]
})
const displayItemsRef = computed(() => displayItems.value)
const { positions } = useRadialMenuLayout(dockRef, displayItemsRef)
const positionById = computed(() => new Map(positions.value.map(position => [position.id, position])))
const moreActionPosition = computed(() => positionById.value.get('more'))
const popupActionPosition = computed(() => {
  if (popupPanelType.value === 'social')
    return positionById.value.get('social') || moreActionPosition.value

  return moreActionPosition.value
})
const moreMenuRows = computed(() => Math.ceil(hiddenItems.value.length / 2))
const popupPanelSize = computed(() => {
  if (popupPanelType.value === 'social') {
    return {
      width: 144,
      maxHeight: 184
    }
  }

  return {
    width: 248,
    maxHeight: 32 + moreMenuRows.value * 20 + Math.max(0, moreMenuRows.value - 1) * 10
  }
})

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}
const popupPanelStyle = computed(() => {
  if (popupPanelType.value && popupActionPosition.value) {
    const panelPosition = getMoreMenuPlacement({
      anchor: {
        x: popupActionPosition.value.x,
        y: popupActionPosition.value.y,
        width: floatingToolLayoutConfig.itemSize,
        height: floatingToolLayoutConfig.labelHeight
      },
      protectedRects: [
        {
          x: x.value,
          y: y.value,
          width: floatingToolLayoutConfig.launcherSize,
          height: floatingToolLayoutConfig.launcherSize
        },
        ...visibleItems.value.flatMap(item => {
          const position = positionById.value.get(item.id)
          if (!position)
            return []

          return [{
            x: position.x,
            y: position.y,
            width: floatingToolLayoutConfig.itemSize,
            height: floatingToolLayoutConfig.labelHeight
          }]
        })
      ],
      panelSize: {
        width: popupPanelSize.value.width,
        height: popupPanelSize.value.maxHeight
      },
      viewport: {
        width: viewportWidth.value,
        height: viewportHeight.value
      },
      viewportPadding: floatingToolLayoutConfig.viewportPadding,
      gap: 8
    })

    return {
      left: `${panelPosition.x}px`,
      top: `${panelPosition.y}px`
    }
  }

  return {
    left: `${clamp(
      x.value - popupPanelSize.value.width / 2 + floatingToolLayoutConfig.launcherSize / 2,
      floatingToolLayoutConfig.viewportPadding,
      viewportWidth.value - popupPanelSize.value.width - floatingToolLayoutConfig.viewportPadding
    )}px`,
    top: `${clamp(
      y.value - popupPanelSize.value.maxHeight / 2 + floatingToolLayoutConfig.launcherSize / 2,
      floatingToolLayoutConfig.viewportPadding,
      viewportHeight.value - popupPanelSize.value.maxHeight - floatingToolLayoutConfig.viewportPadding
    )}px`
  }
})

function closePopupPanel() {
  popupPanelType.value = null
  popupPanelHovered.value = false
}

function clearPopupCloseTimer() {
  if (popupCloseTimer) {
    clearTimeout(popupCloseTimer)
    popupCloseTimer = undefined
  }
}

function showPopupPanel(type: 'more' | 'social') {
  clearPopupCloseTimer()
  if (type !== 'more' || needsMore.value)
    popupPanelType.value = type
}

function schedulePopupPanelClose() {
  clearPopupCloseTimer()
  popupCloseTimer = setTimeout(() => {
    if (!popupActionHovered.value && !popupPanelHovered.value)
      closePopupPanel()
  }, 160)
}

function handleActionHover(item: FloatingToolItem, hovered: boolean) {
  actionHovered.value = hovered
  if (item.id !== 'more' && item.id !== 'social')
    return

  popupActionHovered.value = hovered
  if (hovered)
    showPopupPanel(item.id)
  else
    schedulePopupPanelClose()
}

function handlePopupPanelHover(hovered: boolean) {
  popupPanelHovered.value = hovered
  if (hovered)
    clearPopupCloseTimer()
  else
    schedulePopupPanelClose()
}

useEventListener(document, 'pointerdown', event => {
  if (!popupPanelType.value || !dockRef.value || !(event.target instanceof Node))
    return

  if (!dockRef.value.contains(event.target))
    closePopupPanel()
}, { capture: true })

onBeforeUnmount(clearPopupCloseTimer)

function handleSelect(item: FloatingToolItem) {
  if (wasDragged.value)
    return
  if (item.id === 'more' || item.id === 'social')
    return
  closePopupPanel()
  emit('select', item)
}

function handleMoreMenuSelect(item: FloatingToolItem) {
  if (item.id === 'social') {
    showPopupPanel('social')
    return
  }

  handleSelect(item)
}

function openPointsQuickAccess() {
  pointsPopupRef.value?.open()
}

defineExpose({ openPointsQuickAccess })
</script>

<template>
  <div ref="dock" class="tool-launcher" :style="{ left: `${x}px`, top: `${y}px` }">
    <button
      type="button"
      class="tool-launcher__button"
      :class="expanded && 'tool-launcher__button--expanded'"
      :aria-expanded="expanded"
      aria-label="Open quick tools"
    >
      <span class="tool-launcher__pulse" />
      <img class="tool-launcher__image" :src="stickyToolImage" alt="">
    </button>

    <template v-for="item in displayItems" :key="item.id">
      <RadialAction
        v-if="positionById.get(item.id)"
        :item="item"
        :x="positionById.get(item.id)!.x"
        :y="positionById.get(item.id)!.y"
        :delay-ms="positionById.get(item.id)!.delayMs"
        :visible="expanded"
        @hover="handleActionHover(item, $event)"
        @select="handleSelect"
      />
    </template>

    <div
      v-show="popupPanelType"
      class="tool-launcher__popup-panel"
      :class="popupPanelType === 'social' ? 'tool-launcher__social-panel' : 'tool-launcher__full-list'"
      :style="popupPanelStyle"
      @pointerenter="handlePopupPanelHover(true)"
      @pointerleave="handlePopupPanelHover(false)"
    >
      <template v-if="popupPanelType === 'more'">
        <button
          v-for="item in moreMenuItems"
          :key="item.id"
          type="button"
          class="tool-launcher__full-item"
          @click.stop="handleMoreMenuSelect(item)"
        >
          <span class="tool-launcher__full-icon">
            <SvgIcon
              v-if="item.icon"
              :icon="item.icon"
              size="20"
              :color="appStore.semanticColor.icon['brand-1']"
              :fixed-color="false"
            />
            <img v-else-if="item.image" class="tool-launcher__full-image" :src="item.image" alt="">
          </span>
          <span class="tool-launcher__full-title">{{ item.title }}</span>
        </button>
      </template>
      <SocialLinksPopup v-else-if="popupPanelType === 'social'" @close="closePopupPanel" />
    </div>

    <PointsQuickAccessPopup ref="pointsPopup">
      <span class="tool-launcher__hidden-trigger" />
    </PointsQuickAccessPopup>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.tool-launcher {
  --sticky-tool-surface-shadow: 0 4px 5px rgba(33, 46, 82, 0.2);

  position: fixed;
  z-index: 1200;
  width: 52px;
  height: 52px;
  pointer-events: auto;
  touch-action: none;
  user-select: none;
}

.tool-launcher__button {
  position: relative;
  width: 52px;
  height: 52px;
  margin: 0;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;
  box-shadow: none;
  cursor: grab;
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    transform 0.2s ease,
    opacity 0.2s ease;

  &:active {
    cursor: grabbing;
  }

  &--expanded {
    transform: scale(1.02);
  }
}

.tool-launcher__pulse {
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  background: transparent;
  opacity: 0;
  transform: scale(0.84);
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.tool-launcher__button--expanded .tool-launcher__pulse {
  opacity: 1;
  transform: scale(1);
}

.tool-launcher__image {
  position: relative;
  z-index: 1;
  flex-shrink: 0;
  width: 64px;
  object-fit: contain;
  pointer-events: none;
}

.tool-launcher__hidden-trigger {
  position: fixed;
  left: -9999px;
  top: -9999px;
  width: 1px;
  height: 1px;
}

.tool-launcher__popup-panel {
  position: fixed;
  z-index: 1202;
  width: 248px;
  max-height: 320px;
  box-sizing: border-box;
  padding: 12px;
  background: var(--v-bg-dialog-000);
  border: 1px solid var(--v-border-200);
  border-radius: 4px;
  box-shadow: var(--sticky-tool-surface-shadow);
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  overflow-y: auto;
}

.tool-launcher__full-list {
  display: grid;
  grid-auto-columns: minmax(0, 1fr);
  grid-auto-flow: column;
  grid-template-rows: repeat(v-bind(moreMenuRows), 20px);
  column-gap: 16px;
  row-gap: 10px;
  padding: 16px;
}

.tool-launcher__social-panel {
  width: 144px;
  overflow: visible;
}

.tool-launcher__full-item {
  min-width: 0;
  min-height: 20px;
  margin: 0;
  padding: 0;
  border: none;
  border-radius: 0;
  background: transparent;
  color: var(--v-text-700);
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8px;
  justify-content: flex-start;
  cursor: pointer;

  &:hover {
    color: var(--v-text-brand-1);
  }
}

.tool-launcher__full-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--v-icon-brand-1);
}

.tool-launcher__full-image {
  width: 20px;
  height: 20px;
  object-fit: contain;
}

.tool-launcher__full-title {
  min-width: 0;
  color: var(--v-text-600);
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  .text-caption-2b();
}

@media (prefers-reduced-motion: reduce) {
  .tool-launcher__button,
  .tool-launcher__pulse {
    transition-duration: 0.01ms !important;
  }
}
</style>

<style lang="less">
html[v-theme='dark'] .tool-launcher {
  --sticky-tool-surface-shadow: 0 4px 5px rgba(0, 0, 0, 0.5);
}
</style>
